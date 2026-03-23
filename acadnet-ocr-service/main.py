import re
import io
import base64
import numpy as np
import cv2
import pytesseract
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fuzzywuzzy import fuzz
import uvicorn

app = FastAPI(title="AcadNet OCR Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Haar cascade for face detection (bundled with OpenCV — no extra download needed)
FACE_CASCADE = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")


# ───────────────────────── helpers ─────────────────────────

def decode_image(image_bytes: bytes) -> np.ndarray | None:
    np_arr = np.frombuffer(image_bytes, np.uint8)
    return cv2.imdecode(np_arr, cv2.IMREAD_COLOR)


def laplacian_score(gray: np.ndarray) -> float:
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())


def detect_faces(img: np.ndarray) -> list:
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    faces = FACE_CASCADE.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(40, 40))
    return faces.tolist() if len(faces) > 0 else []


def preprocess_ocr(img: np.ndarray) -> np.ndarray:
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    denoised = cv2.fastNlMeansDenoising(gray, h=10)
    return cv2.adaptiveThreshold(denoised, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2)


def run_ocr(img: np.ndarray) -> str:
    processed = preprocess_ocr(img)
    return pytesseract.image_to_string(processed, config="--oem 3 --psm 6 -l eng").strip()


def tokenize(text: str) -> set:
    return set(re.findall(r'\b[A-Za-z]{3,}\b', text.upper()))


def match_name_strict(ocr_text: str, user_name: str) -> dict:
    name_parts = [w for w in user_name.upper().split() if len(w) >= 3]
    if not name_parts:
        return {"found": False, "score": 0}
    ocr_tokens = tokenize(ocr_text)
    found = []
    for part in name_parts:
        best = max((fuzz.ratio(part, t) for t in ocr_tokens), default=0)
        found.append(best >= 85)
    all_found = all(found)
    return {"found": all_found, "score": 30 if all_found else 0}


def match_college_strict(ocr_text: str, college_name: str) -> dict:
    STOPWORDS = {
        "COLLEGE", "UNIVERSITY", "INSTITUTE", "INSTITUTION", "SCHOOL",
        "TECHNOLOGY", "ENGINEERING", "POLYTECHNIC", "SCIENCE", "ARTS",
        "AND", "OF", "THE", "FOR", "IN", "AT", "WITH", "AUTONOMOUS"
    }
    significant = [w.upper() for w in college_name.split() if len(w) >= 4 and w.upper() not in STOPWORDS]
    if not significant:
        significant = sorted([w.upper() for w in college_name.split() if len(w) >= 3], key=len, reverse=True)[:2]
    ocr_tokens = tokenize(ocr_text)
    matched = [w for w in significant if max((fuzz.ratio(w, t) for t in ocr_tokens), default=0) >= 82]
    # Also check abbreviation
    if not matched:
        abbr = "".join(c[0] for c in college_name.upper().split() if c.isalpha())
        if len(abbr) >= 3 and any(fuzz.ratio(abbr, t) >= 90 for t in ocr_tokens):
            matched.append(abbr)
    found = len(matched) >= max(1, min(2, len(significant)))
    return {"found": found, "score": 30 if found else 0}


def match_year(ocr_text: str, batch_year: int) -> dict:
    for yr in re.findall(r'\b(20[0-9]{2})\b', ocr_text):
        if abs(int(yr) - batch_year) <= 1:
            return {"found": True, "score": 15, "year": int(yr)}
    return {"found": False, "score": 0, "year": None}


def compare_faces_opencv(selfie_img: np.ndarray, doc_img: np.ndarray) -> dict:
    """
    Lightweight OpenCV face comparison:
    1. Detect face in selfie — must exist
    2. Detect face in document — must exist
    3. Crop both faces, resize to 100x100, compare histograms
    Returns face_match bool and confidence score 0-100
    """
    selfie_faces = detect_faces(selfie_img)
    if not selfie_faces:
        return {"face_match": False, "face_score": 0, "reason": "no_face_in_selfie"}

    doc_faces = detect_faces(doc_img)
    if not doc_faces:
        # No face found in document — give partial credit only if selfie is good
        return {"face_match": False, "face_score": 0, "reason": "no_face_in_document"}

    # Crop largest face from each image
    sx, sy, sw, sh = max(selfie_faces, key=lambda f: f[2] * f[3])
    dx, dy, dw, dh = max(doc_faces, key=lambda f: f[2] * f[3])

    selfie_face = cv2.resize(selfie_img[sy:sy+sh, sx:sx+sw], (100, 100))
    doc_face = cv2.resize(doc_img[dy:dy+dh, dx:dx+dw], (100, 100))

    # Histogram comparison in grayscale
    s_gray = cv2.cvtColor(selfie_face, cv2.COLOR_BGR2GRAY)
    d_gray = cv2.cvtColor(doc_face, cv2.COLOR_BGR2GRAY)

    s_hist = cv2.calcHist([s_gray], [0], None, [64], [0, 256])
    d_hist = cv2.calcHist([d_gray], [0], None, [64], [0, 256])
    cv2.normalize(s_hist, s_hist)
    cv2.normalize(d_hist, d_hist)

    correlation = cv2.compareHist(s_hist, d_hist, cv2.HISTCMP_CORREL)
    # correlation is -1 to 1; convert to 0-100 confidence
    confidence = int(max(0, correlation) * 100)

    # Threshold: 55+ correlation = face match (histogram comparison is lenient)
    face_match = confidence >= 55
    face_score = 25 if face_match else 0

    return {"face_match": face_match, "face_score": face_score, "reason": "compared", "confidence": confidence}


# ───────────────────────── endpoints ─────────────────────────

@app.post("/ocr/check-image-quality")
async def check_image_quality(
    file: UploadFile = File(...),
    check_face: bool = Form(False),
    check_text: bool = Form(False),
):
    image_bytes = await file.read()
    img = decode_image(image_bytes)

    if img is None:
        return {"quality": "unreadable", "message": "Could not decode image. Please upload a valid JPG or PNG."}

    h, w = img.shape[:2]
    if w < 300 or h < 300:
        return {"quality": "low_resolution", "message": "Image resolution too low. Please take a higher quality photo."}

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    lap = laplacian_score(gray)
    if lap < 80:
        return {"quality": "blurry", "message": "Photo is blurry. Please hold steady and retake."}

    brightness = float(np.mean(gray))
    if brightness < 50:
        return {"quality": "dark", "message": "Too dark. Move to better lighting and retake."}

    if check_face:
        faces = detect_faces(img)
        if not faces:
            return {"quality": "no_face", "message": "No face detected. Please look directly at the camera."}

    if check_text:
        text = run_ocr(img)
        if len(text.strip()) < 15:
            return {"quality": "no_text", "message": "Could not read document. Make sure the entire document is clearly visible."}

    return {"quality": "good", "message": "Image quality is good."}


@app.post("/ocr/verify-full")
async def verify_full(
    selfie: UploadFile = File(...),
    document: UploadFile = File(...),
    user_name: str = Form(...),
    college_name: str = Form(...),
    batch_year: int = Form(...)
):
    selfie_bytes = await selfie.read()
    doc_bytes = await document.read()

    selfie_img = decode_image(selfie_bytes)
    doc_img = decode_image(doc_bytes)

    if selfie_img is None or doc_img is None:
        return _fail("Could not decode images.", "unreadable")

    # 1. Selfie quality
    s_gray = cv2.cvtColor(selfie_img, cv2.COLOR_BGR2GRAY)
    if cv2.Laplacian(s_gray, cv2.CV_64F).var() < 80:
        return _fail("Selfie is too blurry. Please retake.", "blurry_selfie")
    if np.mean(s_gray) < 50:
        return _fail("Selfie is too dark. Please retake in better lighting.", "dark_selfie")

    # 2. Selfie face check
    selfie_faces = detect_faces(selfie_img)
    if not selfie_faces:
        return _fail("No face detected in selfie. Please look directly at the camera.", "no_face_selfie")

    # 3. Document quality
    d_gray = cv2.cvtColor(doc_img, cv2.COLOR_BGR2GRAY)
    if cv2.Laplacian(d_gray, cv2.CV_64F).var() < 80:
        return _fail("Document photo is blurry. Retake with steady hands.", "blurry_doc")
    if np.mean(d_gray) < 50:
        return _fail("Document is too dark. Use better lighting.", "dark_doc")

    # 4. OCR
    text = run_ocr(doc_img)
    if len(text.strip()) < 15:
        return _fail("Could not read document text. Make sure entire document is visible.", "no_text")

    # 5. Face comparison (selfie vs document photo)
    face_result = compare_faces_opencv(selfie_img, doc_img)

    # 6. Text matching
    name_result = match_name_strict(text, user_name)
    college_result = match_college_strict(text, college_name)
    year_result = match_year(text, batch_year)

    total_score = face_result["face_score"] + name_result["score"] + college_result["score"] + year_result["score"]
    is_verified = face_result["face_match"] and total_score >= 75

    # Failure reason
    failure_reason = None
    if not is_verified:
        reasons = []
        if not face_result["face_match"]:
            r = face_result.get("reason", "")
            if r == "no_face_in_selfie":
                reasons.append("No face detected in your selfie.")
            elif r == "no_face_in_document":
                reasons.append("No face photo found on your document.")
            else:
                reasons.append("Your selfie does not match the photo on your ID card. Please use your own ID.")
        if not name_result["found"]:
            reasons.append("Your name was not found in the document.")
        if not college_result["found"]:
            reasons.append("Your college name was not found. Upload a document issued by your college.")
        if not year_result["found"]:
            reasons.append("Your batch year was not found in the document.")
        failure_reason = " ".join(reasons)

    return {
        "extracted_text": text,
        "image_quality": "good",
        "face_match": face_result["face_match"],
        "face_score": face_result["face_score"],
        "name_found": name_result["found"],
        "name_score": name_result["score"],
        "college_found": college_result["found"],
        "college_score": college_result["score"],
        "batch_found": year_result["found"],
        "batch_score": year_result["score"],
        "total_score": total_score,
        "is_verified": is_verified,
        "failure_reason": failure_reason,
    }


@app.post("/ocr/preview-check")
async def preview_check(
    file: UploadFile = File(...),
    user_name: str = Form(...),
    college_name: str = Form(...),
    batch_year: int = Form(...)
):
    """Backward-compatible single-image check (no face compare)."""
    image_bytes = await file.read()
    img = decode_image(image_bytes)

    if img is None:
        return _fail("Could not decode image.", "unreadable")

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    if cv2.Laplacian(gray, cv2.CV_64F).var() < 80:
        return _fail("Image is too blurry.", "blurry")
    if np.mean(gray) < 50:
        return _fail("Image is too dark.", "dark")

    text = run_ocr(img)
    if len(text.strip()) < 15:
        return _fail("Could not read text from document.", "good", text)

    name_r = match_name_strict(text, user_name)
    college_r = match_college_strict(text, college_name)
    year_r = match_year(text, batch_year)

    total = name_r["score"] + college_r["score"] + year_r["score"]
    return {
        "extracted_text": text,
        "image_quality": "good",
        "face_match": False, "face_score": 0,
        "name_found": name_r["found"], "name_score": name_r["score"],
        "college_found": college_r["found"], "college_score": college_r["score"],
        "batch_found": year_r["found"], "batch_score": year_r["score"],
        "total_score": total,
        "is_verified": total >= 75,
        "failure_reason": None,
    }


@app.post("/ocr/verify-document")
async def verify_document(
    file: UploadFile = File(...),
    user_name: str = Form(...),
    college_name: str = Form(...),
    batch_year: int = Form(...)
):
    return await preview_check(file=file, user_name=user_name, college_name=college_name, batch_year=batch_year)


@app.get("/health")
async def health():
    return {"status": "ok"}


def _fail(reason: str, quality: str, extracted_text: str = "") -> dict:
    return {
        "extracted_text": extracted_text, "image_quality": quality,
        "face_match": False, "face_score": 0,
        "name_found": False, "name_score": 0,
        "college_found": False, "college_score": 0,
        "batch_found": False, "batch_score": 0,
        "total_score": 0, "is_verified": False,
        "failure_reason": reason,
    }


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8002)
