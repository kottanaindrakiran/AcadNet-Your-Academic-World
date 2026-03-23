import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, CheckCircle, Loader2, Camera, SwitchCamera, XCircle, AlertCircle, Upload, RefreshCw, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StepProgressBar from "@/components/shared/StepProgressBar";
import { cn } from "@/lib/utils";
import api from "@/services/api";

const stepTitles = ["Select State", "Search College", "Select Branch", "Batch Year", "Personal Details", "OTP Verification", "Identity Verification", "Verified!"];
const startYear = 2008;
const endYear = new Date().getFullYear() + 4;
const years = Array.from({ length: endYear - startYear + 1 }, (_, i) => startYear + i);

type VerifyStage = "selfie" | "document" | "result";

interface FullResult {
  face_match: boolean; face_score: number;
  name_found: boolean; name_score: number;
  college_found: boolean; college_score: number;
  batch_found: boolean; batch_score: number;
  total_score: number; is_verified: boolean;
  failure_reason: string | null; image_quality?: string;
  error?: string;
}

const LOADING_TEXTS = [
  "Reading your document...",
  "Checking your details...",
  "Matching your face...",
  "Almost done...",
];

const Register = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  // Steps 0-5 state
  const [states, setStates] = useState<any[]>([]);
  const [stateObj, setStateObj] = useState<any>(null);
  const [stateSearch, setStateSearch] = useState("");
  const [colleges, setColleges] = useState<any[]>([]);
  const [college, setCollege] = useState<any>(null);
  const [collegeSearch, setCollegeSearch] = useState("");
  const [isSearchingCollege, setIsSearchingCollege] = useState(false);
  const [branches, setBranches] = useState<any[]>([]);
  const [branch, setBranch] = useState<any>(null);
  const [batchYear, setBatchYear] = useState<number | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(30);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loadingStep, setLoadingStep] = useState(false);

  // Step 6 — 3-stage verification
  const [verifyStage, setVerifyStage] = useState<VerifyStage>("selfie");

  // Selfie state
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const [selfieError, setSelfieError] = useState("");
  const [selfieChecking, setSelfieChecking] = useState(false);

  // Document state
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docPreview, setDocPreview] = useState<string | null>(null);
  const [docError, setDocError] = useState("");
  const [docChecking, setDocChecking] = useState(false);

  // Result state
  const [verifying, setVerifying] = useState(false);
  const [loadingTextIdx, setLoadingTextIdx] = useState(0);
  const [result, setResult] = useState<FullResult | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Camera
  const [selfieStream, setSelfieStream] = useState<MediaStream | null>(null);
  const selfieVideoRef = useRef<HTMLVideoElement | null>(null);
  const docVideoRef = useRef<HTMLVideoElement | null>(null);
  const [docCamMode, setDocCamMode] = useState(false);
  const [docCamStream, setDocCamStream] = useState<MediaStream | null>(null);
  const docFileRef = useRef<HTMLInputElement | null>(null);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Load initial data
  useEffect(() => {
    (async () => {
      try {
        const [sr, br] = await Promise.all([api.get('/states'), api.get('/branches')]);
        setStates(sr.data); setBranches(br.data);
      } catch (e) { console.error(e); }
    })();
  }, []);

  // OTP timer
  useEffect(() => {
    if (step === 5 && resendTimer > 0) {
      const t = setInterval(() => setResendTimer(p => p - 1), 1000);
      return () => clearInterval(t);
    }
  }, [step, resendTimer]);

  // College search
  useEffect(() => {
    if (collegeSearch.length > 2) {
      const d = setTimeout(async () => {
        setIsSearchingCollege(true);
        try {
          const res = await api.get(`/colleges/search?q=${collegeSearch}&state=${stateObj?.name || ''}`);
          setColleges(res.data);
        } catch { /* ignore */ } finally { setIsSearchingCollege(false); }
      }, 500);
      return () => clearTimeout(d);
    } else setColleges([]);
  }, [collegeSearch, stateObj]);

  // Loading text cycle during verification
  useEffect(() => {
    if (!verifying) return;
    const t = setInterval(() => setLoadingTextIdx(i => (i + 1) % LOADING_TEXTS.length), 1400);
    return () => clearInterval(t);
  }, [verifying]);

  // Auto-start selfie camera when entering step 6
  useEffect(() => {
    if (step === 6 && verifyStage === "selfie" && !selfieFile) {
      startSelfieCamera();
    }
  }, [step, verifyStage]);

  // Attach selfie stream to video
  useEffect(() => {
    if (selfieStream && selfieVideoRef.current) {
      selfieVideoRef.current.srcObject = selfieStream;
    }
  }, [selfieStream]);

  // Attach doc cam stream to video
  useEffect(() => {
    if (docCamStream && docVideoRef.current) {
      docVideoRef.current.srcObject = docCamStream;
    }
  }, [docCamStream]);

  // Cleanup on unmount
  useEffect(() => () => { stopSelfieCamera(); stopDocCamera(); }, []);

  const startSelfieCamera = async () => {
    stopSelfieCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      setSelfieStream(stream);
    } catch { setSelfieError("Cannot access camera. Please allow camera permissions."); }
  };

  const stopSelfieCamera = () => {
    selfieStream?.getTracks().forEach(t => t.stop());
    setSelfieStream(null);
  };

  const captureSelfie = useCallback(async () => {
    if (!selfieVideoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = selfieVideoRef.current.videoWidth;
    canvas.height = selfieVideoRef.current.videoHeight;
    canvas.getContext("2d")?.drawImage(selfieVideoRef.current, 0, 0);
    canvas.toBlob(async blob => {
      if (!blob) return;
      const file = new File([blob], "selfie.jpg", { type: "image/jpeg" });
      stopSelfieCamera();
      setSelfieChecking(true);
      setSelfieError("");
      // Quality check
      try {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("check_face", "true");
        const res = await api.post('/ocr/check-image-quality', fd, { headers: { "Content-Type": "multipart/form-data" } });
        const q = res.data;
        if (q.quality !== "good") {
          setSelfieError(q.message);
        } else {
          setSelfieFile(file);
          setSelfiePreview(URL.createObjectURL(file));
        }
      } catch {
        setSelfieError("Could not check image quality. Please try again.");
      } finally { setSelfieChecking(false); }
    }, "image/jpeg", 0.92);
  }, [selfieVideoRef, selfieStream]);

  const startDocCamera = async () => {
    stopDocCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      setDocCamStream(stream);
      setDocCamMode(true);
    } catch { setDocError("Cannot access camera."); }
  };

  const stopDocCamera = () => {
    docCamStream?.getTracks().forEach(t => t.stop());
    setDocCamStream(null);
    setDocCamMode(false);
  };

  const captureDoc = useCallback(async () => {
    if (!docVideoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = docVideoRef.current.videoWidth;
    canvas.height = docVideoRef.current.videoHeight;
    canvas.getContext("2d")?.drawImage(docVideoRef.current, 0, 0);
    canvas.toBlob(async blob => {
      if (!blob) return;
      const file = new File([blob], "document.jpg", { type: "image/jpeg" });
      stopDocCamera();
      await checkDocQuality(file);
    }, "image/jpeg", 0.92);
  }, [docVideoRef, docCamStream]);

  const checkDocQuality = async (file: File) => {
    setDocChecking(true);
    setDocError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("check_text", "true");
      const res = await api.post('/ocr/check-image-quality', fd, { headers: { "Content-Type": "multipart/form-data" } });
      const q = res.data;
      if (q.quality !== "good") {
        setDocError(q.message);
      } else {
        setDocFile(file);
        setDocPreview(URL.createObjectURL(file));
        // Auto-advance to result stage
        setVerifyStage("result");
        runFullVerification(selfieFile!, file);
      }
    } catch { setDocError("Could not verify document quality. Please try again."); }
    finally { setDocChecking(false); }
  };

  const runFullVerification = async (selfie: File, doc: File) => {
    setVerifying(true);
    setResult(null);
    setSubmitError("");
    try {
      const fd = new FormData();
      fd.append("selfie", selfie);
      fd.append("document", doc);
      fd.append("userName", fullName);
      fd.append("collegeName", college?.name || "");
      fd.append("batchYear", String(batchYear));
      const res = await api.post('/verification/verify-full', fd, { headers: { "Content-Type": "multipart/form-data" } });
      setResult(res.data);
    } catch (err: any) {
      const d = err.response?.data;
      if (d && typeof d === "object") setResult(d as FullResult);
      else setSubmitError("Verification service unavailable. Please try again.");
    } finally { setVerifying(false); }
  };

  const handleSubmit = async () => {
    if (!selfieFile || !docFile || !result?.is_verified) return;
    setIsSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("selfie", selfieFile);
      fd.append("document", docFile);
      fd.append("userName", fullName);
      fd.append("collegeName", college?.name || "");
      fd.append("batchYear", String(batchYear));
      fd.append("userEmail", email);
      await api.post('/verification/upload-document', fd, { headers: { "Content-Type": "multipart/form-data" } });
      setStep(7);
    } catch (err: any) {
      setSubmitError(err.response?.data?.error || "Submission failed. Please try again.");
    } finally { setIsSubmitting(false); }
  };

  const resetAll = () => {
    setSelfieFile(null); setSelfiePreview(null); setSelfieError("");
    setDocFile(null); setDocPreview(null); setDocError("");
    setResult(null); setSubmitError(""); setVerifyStage("selfie");
    startSelfieCamera();
  };

  const filteredStates = states.filter(s => s.name.toLowerCase().includes(stateSearch.toLowerCase()));
  const currentYear = new Date().getFullYear();
  const isPresentStudent = batchYear !== null && batchYear >= currentYear;

  const canNext = () => {
    switch (step) {
      case 0: return !!stateObj;
      case 1: return !!college;
      case 2: return !!branch;
      case 3: return batchYear !== null;
      case 4: return !!(fullName && email && password && confirmPassword && password === confirmPassword);
      case 5: return otp.every(d => d !== "");
      default: return false;
    }
  };

  const handleNext = async () => {
    if (step === 1 && college) { setStep(2); return; }
    if (step === 4) {
      const e: Record<string, string> = {};
      if (!fullName) e.fullName = "Required";
      if (!email) e.email = "Required";
      else if (isPresentStudent && !email.match(/\.(edu|edu\.in|ac\.in)$/i)) e.email = "Present students must use college email";
      if (!password) e.password = "Required";
      if (password !== confirmPassword) e.confirmPassword = "Passwords don't match";
      setErrors(e);
      if (Object.keys(e).length > 0) return;
      setLoadingStep(true);
      try {
        await api.post('/auth/register/step1', { fullName, email, password, userType: isPresentStudent ? "PRESENT_STUDENT" : "ALUMNI" });
        await api.post('/auth/send-otp', { email });
        setStep(5);
      } catch (err: any) { setErrors({ submit: err.response?.data?.error || "Registration error" }); }
      finally { setLoadingStep(false); }
      return;
    }
    if (step === 5) {
      setLoadingStep(true);
      try {
        await api.post('/auth/verify-otp', { email, otp: otp.join("") });
        setStep(6);
      } catch (err: any) { setErrors({ otp: err.response?.data?.error || "Invalid OTP" }); }
      finally { setLoadingStep(false); }
      return;
    }
    setStep(s => s + 1);
  };

  const handleOtpChange = (i: number, v: string) => {
    if (v.length > 1) return;
    const n = [...otp]; n[i] = v; setOtp(n);
    if (v && i < 5) otpRefs.current[i + 1]?.focus();
  };

  const sv = { enter: { x: 50, opacity: 0 }, center: { x: 0, opacity: 1 }, exit: { x: -50, opacity: 0 } };

  const ScoreRow = ({ icon, label, found, score, max }: { icon: string; label: string; found: boolean; score: number; max: number }) => (
    <div className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
      <span className="text-sm text-foreground flex items-center gap-2">{icon} {label}</span>
      <div className="flex items-center gap-2">
        {found ? <CheckCircle className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-red-400" />}
        <span className={cn("text-sm font-bold tabular-nums", found ? "text-green-600 dark:text-green-400" : "text-red-500")}>{score}/{max}</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border px-4 h-14 flex items-center gap-3">
        <button onClick={() => step > 0 ? (step === 6 ? resetAll() : setStep(s => s - 1)) : navigate(-1)} className="text-foreground hover:text-accent">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="font-bold text-foreground">{stepTitles[step]}</span>
      </header>

      <div className="px-4 pt-4">
        <StepProgressBar currentStep={step} totalSteps={8} />
      </div>

      <div className="px-4 py-6 max-w-lg mx-auto pb-24">
        <AnimatePresence mode="wait">
          <motion.div key={step} variants={sv} initial="enter" animate="center" exit="exit" transition={{ duration: 0.2 }}>

            {/* Step 0 — State */}
            {step === 0 && (
              <div className="space-y-3">
                <Input placeholder="Search state..." value={stateSearch} onChange={e => setStateSearch(e.target.value)} className="rounded-lg" />
                <div className="max-h-80 overflow-y-auto space-y-1">
                  {filteredStates.map(s => (
                    <button key={s.id} onClick={() => setStateObj(s)} className={cn("w-full text-left px-4 py-3 rounded-lg text-sm transition-colors", stateObj?.id === s.id ? "bg-accent text-accent-foreground" : "bg-card hover:bg-secondary text-foreground")}>
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 1 — College */}
            {step === 1 && (
              <div className="space-y-3">
                <Input placeholder="Search college..." value={collegeSearch} onChange={e => setCollegeSearch(e.target.value)} className="rounded-lg" />
                {isSearchingCollege && <div className="text-center p-4"><Loader2 className="w-5 h-5 animate-spin mx-auto text-accent" /></div>}
                <div className="space-y-2">
                  {colleges.map(c => (
                    <button key={c.osmId} onClick={() => setCollege(c)} className={cn("w-full text-left px-4 py-3 rounded-lg transition-colors", college?.osmId === c.osmId ? "bg-accent text-accent-foreground" : "bg-card hover:bg-secondary text-foreground")}>
                      <p className="font-medium text-sm">{c.name}</p>
                      <p className="text-[11px] opacity-70">{c.city}{c.state ? `, ${c.state}` : ""}</p>
                    </button>
                  ))}
                  {!isSearchingCollege && collegeSearch.length > 2 && colleges.length === 0 && (
                    <p className="text-center text-sm text-muted-foreground mt-4">No colleges found.</p>
                  )}
                </div>
              </div>
            )}

            {/* Step 2 — Branch */}
            {step === 2 && (
              <div className="grid grid-cols-2 gap-2">
                {branches.map(b => (
                  <button key={b.id} onClick={() => setBranch(b)} className={cn("px-3 py-3 rounded-lg text-sm font-medium text-left transition-all", branch?.id === b.id ? "bg-accent text-accent-foreground" : "bg-card hover:bg-secondary text-foreground")}>
                    {b.name} <span className="opacity-50">({b.shortName})</span>
                  </button>
                ))}
              </div>
            )}

            {/* Step 3 — Batch Year */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="grid grid-cols-4 gap-2">
                  {years.map(y => (
                    <button key={y} onClick={() => setBatchYear(y)} className={cn("py-3 rounded-lg text-sm font-medium text-center transition-all", batchYear === y ? "bg-accent text-accent-foreground" : "bg-card hover:bg-secondary text-foreground")}>
                      {y}
                    </button>
                  ))}
                </div>
                {batchYear && (
                  <div className={cn("p-4 rounded-xl border-2", isPresentStudent ? "border-blue-400 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300" : "border-green-400 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-300")}>
                    <p className="font-bold text-sm">{isPresentStudent ? "🎓 Present Student" : "👔 Alumni / Passout"}</p>
                    <p className="text-xs opacity-80 mt-1">{isPresentStudent ? "Must use college email (.edu / .ac.in)" : "Can use personal email"}</p>
                  </div>
                )}
              </div>
            )}

            {/* Step 4 — Personal */}
            {step === 4 && (
              <div className="space-y-4">
                {errors.submit && <p className="text-destructive text-sm text-center bg-destructive/10 p-2 rounded">{errors.submit}</p>}
                <div>
                  <Input placeholder="Full Name" value={fullName} onChange={e => setFullName(e.target.value)} className="rounded-lg" />
                  {errors.fullName && <p className="text-destructive text-xs mt-1">{errors.fullName}</p>}
                </div>
                <div>
                  <Input placeholder={isPresentStudent ? "College Email (.ac.in / .edu)" : "Email"} type="email" value={email} onChange={e => setEmail(e.target.value)} className="rounded-lg" />
                  {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
                </div>
                <div className="relative">
                  <Input placeholder="Password" type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} className="rounded-lg pr-10" />
                  <button onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  {errors.password && <p className="text-destructive text-xs mt-1">{errors.password}</p>}
                </div>
                <div className="relative">
                  <Input placeholder="Confirm Password" type={showConfirmPw ? "text" : "password"} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="rounded-lg pr-10" />
                  <button onClick={() => setShowConfirmPw(!showConfirmPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  {errors.confirmPassword && <p className="text-destructive text-xs mt-1">{errors.confirmPassword}</p>}
                </div>
              </div>
            )}

            {/* Step 5 — OTP */}
            {step === 5 && (
              <div className="space-y-6 text-center">
                {errors.otp && <p className="text-destructive text-sm bg-destructive/10 p-2 rounded">{errors.otp}</p>}
                <p className="text-sm text-muted-foreground">OTP sent to <span className="font-medium text-foreground">{email}</span></p>
                <div className="flex justify-center gap-2">
                  {otp.map((d, i) => (
                    <input key={i} ref={el => { otpRefs.current[i] = el; }} value={d} onChange={e => handleOtpChange(i, e.target.value)} maxLength={1}
                      className="w-12 h-14 text-center text-xl font-bold bg-card border border-input rounded-lg outline-none focus:ring-2 focus:ring-accent text-foreground" />
                  ))}
                </div>
                <button onClick={async () => { if (resendTimer > 0) return; try { await api.post('/auth/send-otp', { email }); setResendTimer(30); } catch { /* ignore */ } }} disabled={resendTimer > 0}
                  className={cn("text-sm", resendTimer > 0 ? "text-muted-foreground" : "text-accent font-medium")}>
                  {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
                </button>
              </div>
            )}

            {/* ═══════════════════════════════════════════════════
                Step 6 — 3-Stage Identity Verification
                ═══════════════════════════════════════════════════ */}
            {step === 6 && (
              <AnimatePresence mode="wait">

                {/* ── STAGE 1: Selfie ── */}
                {verifyStage === "selfie" && (
                  <motion.div key="selfie" variants={sv} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-5">
                    <div className="text-center space-y-1">
                      <h2 className="text-lg font-bold text-foreground">First, let's verify it's really you</h2>
                      <p className="text-sm text-muted-foreground">Take a live selfie using your front camera</p>
                    </div>

                    {/* Circular camera frame */}
                    {!selfiePreview && (
                      <div className="flex flex-col items-center gap-4">
                        <div className="relative w-56 h-56 rounded-full overflow-hidden border-4 border-accent bg-black mx-auto">
                          {selfieStream ? (
                            <video ref={selfieVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              {selfieChecking ? (
                                <Loader2 className="w-10 h-10 text-accent animate-spin" />
                              ) : (
                                <User className="w-16 h-16 text-muted-foreground" />
                              )}
                            </div>
                          )}
                          {/* Animated ring */}
                          <div className="absolute inset-0 rounded-full border-4 border-accent/40 animate-pulse pointer-events-none" />
                        </div>

                        <p className="text-xs text-muted-foreground text-center max-w-[220px]">
                          Make sure your face is clearly visible and well lit
                        </p>

                        {selfieError && (
                          <div className="w-full flex items-start gap-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl">
                            <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                            <p className="text-red-600 dark:text-red-400 text-sm">{selfieError}</p>
                          </div>
                        )}

                        <div className="flex gap-3 w-full">
                          {!selfieStream && !selfieChecking && (
                            <button onClick={startSelfieCamera}
                              className="flex-1 py-3 rounded-xl bg-accent text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90">
                              <Camera className="w-5 h-5" /> Open Camera
                            </button>
                          )}
                          {selfieStream && (
                            <button onClick={captureSelfie} disabled={selfieChecking}
                              className="flex-1 py-3 rounded-xl bg-accent text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50">
                              {selfieChecking ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Camera className="w-5 h-5" /> Take Selfie</>}
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Selfie approved preview */}
                    {selfiePreview && (
                      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-4">
                        <div className="relative w-56 h-56 rounded-full overflow-hidden border-4 border-green-500 mx-auto">
                          <img src={selfiePreview} alt="Selfie" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-green-500/20 rounded-full" />
                          <CheckCircle className="absolute bottom-3 right-3 w-8 h-8 text-green-500 bg-white rounded-full" />
                        </div>
                        <p className="text-green-600 dark:text-green-400 font-semibold text-sm">Great! Now upload your ID card</p>
                        <div className="flex gap-3 w-full">
                          <button onClick={() => { setSelfiePreview(null); setSelfieFile(null); startSelfieCamera(); }}
                            className="flex-1 py-2.5 rounded-xl border-2 border-border text-sm font-medium text-foreground flex items-center justify-center gap-2 hover:bg-secondary">
                            <RefreshCw className="w-4 h-4" /> Retake
                          </button>
                          <button onClick={() => setVerifyStage("document")}
                            className="flex-1 py-3 rounded-xl bg-accent text-white text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90">
                            Continue →
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {/* ── STAGE 2: Document ── */}
                {verifyStage === "document" && (
                  <motion.div key="document" variants={sv} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-5">
                    <div className="text-center space-y-1">
                      <h2 className="text-lg font-bold text-foreground">Now upload your ID card</h2>
                      <p className="text-sm text-muted-foreground">Upload your college ID card, hall ticket, or mark memo</p>
                    </div>

                    <input ref={docFileRef} type="file" accept=".jpg,.jpeg,.png" className="hidden"
                      onChange={async e => { const f = e.target.files?.[0]; if (f) await checkDocQuality(f); }} />

                    {!docPreview && !docCamMode && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <button onClick={() => docFileRef.current?.click()}
                            className="flex flex-col items-center gap-2 p-5 rounded-xl border-2 border-dashed border-border hover:border-accent bg-card transition-colors">
                            <Upload className="w-7 h-7 text-accent" />
                            <span className="text-sm font-semibold text-foreground">Upload from Gallery</span>
                            <span className="text-[11px] text-muted-foreground">JPG, PNG</span>
                          </button>
                          <button onClick={startDocCamera}
                            className="flex flex-col items-center gap-2 p-5 rounded-xl border-2 border-dashed border-border hover:border-accent bg-card transition-colors">
                            <Camera className="w-7 h-7 text-accent" />
                            <span className="text-sm font-semibold text-foreground">Take Photo</span>
                            <span className="text-[11px] text-muted-foreground">Use back camera</span>
                          </button>
                        </div>

                        {docError && (
                          <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl">
                            <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                            <p className="text-red-600 dark:text-red-400 text-sm">{docError}</p>
                          </div>
                        )}

                        {docChecking && (
                          <div className="flex items-center justify-center gap-2 py-4">
                            <Loader2 className="w-6 h-6 text-accent animate-spin" />
                            <span className="text-sm text-muted-foreground">Checking document quality...</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Document camera with rectangular overlay */}
                    {docCamMode && (
                      <div className="relative rounded-xl overflow-hidden bg-black">
                        <video ref={docVideoRef} autoPlay playsInline muted className="w-full aspect-video" />
                        {/* Document frame guide */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="w-[85%] h-[55%] border-2 border-white/70 rounded-lg">
                            <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-accent rounded-tl" />
                            <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-accent rounded-tr" />
                            <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-accent rounded-bl" />
                            <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-accent rounded-br" />
                          </div>
                        </div>
                        <p className="absolute top-3 left-1/2 -translate-x-1/2 text-white text-xs bg-black/50 px-3 py-1 rounded-full">
                          Place your document inside the frame
                        </p>
                        <div className="absolute bottom-0 inset-x-0 flex justify-between items-center p-4 bg-black/60">
                          <button onClick={stopDocCamera} className="text-white text-xs px-3 py-1.5 bg-white/20 rounded-lg">Cancel</button>
                          <button onClick={captureDoc} disabled={docChecking}
                            className="w-16 h-16 rounded-full bg-white border-4 border-accent flex items-center justify-center">
                            <Camera className="w-7 h-7 text-accent" />
                          </button>
                          <div className="w-16" />
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* ── STAGE 3: Result ── */}
                {verifyStage === "result" && (
                  <motion.div key="result" variants={sv} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-4">

                    {/* Loading state with animated scanning */}
                    {verifying && (
                      <div className="space-y-6">
                        <div className="text-center space-y-1">
                          <h2 className="text-lg font-bold text-foreground">Verifying your identity</h2>
                          <p className="text-sm text-muted-foreground">Please wait...</p>
                        </div>

                        {/* Document with scan line animation */}
                        {docPreview && (
                          <div className="relative rounded-xl overflow-hidden border border-border">
                            <img src={docPreview} alt="Document" className="w-full object-contain max-h-48 opacity-70" />
                            <motion.div
                              animate={{ top: ["10%", "90%", "10%"] }}
                              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                              className="absolute left-0 right-0 h-0.5 bg-accent"
                              style={{ boxShadow: "0 0 16px 6px rgba(99,102,241,0.6)" }}
                            />
                          </div>
                        )}

                        <div className="text-center">
                          <AnimatePresence mode="wait">
                            <motion.p key={loadingTextIdx} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                              className="text-accent font-medium text-sm">
                              {LOADING_TEXTS[loadingTextIdx]}
                            </motion.p>
                          </AnimatePresence>
                          <div className="flex justify-center mt-3 gap-1">
                            {[0, 1, 2].map(i => (
                              <motion.div key={i} animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                                className="w-1.5 h-1.5 bg-accent rounded-full" />
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Result card */}
                    {result && !verifying && (
                      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">

                        {/* Header */}
                        <div className={cn("p-4 rounded-xl border-2 text-center", result.is_verified ? "border-green-400 bg-green-50 dark:bg-green-950/20" : "border-red-400 bg-red-50 dark:bg-red-950/20")}>
                          {result.is_verified ? (
                            <><CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-2" />
                              <p className="text-green-700 dark:text-green-400 font-bold text-lg">Verification Successful</p></>
                          ) : (
                            <><XCircle className="w-10 h-10 text-red-500 mx-auto mb-2" />
                              <p className="text-red-600 dark:text-red-400 font-bold text-lg">Verification Failed</p></>
                          )}
                        </div>

                        {/* Score breakdown card */}
                        <div className="bg-card border border-border rounded-xl p-4 space-y-1">
                          <ScoreRow icon="👤" label="Face Match" found={result.face_match} score={result.face_score} max={25} />
                          <ScoreRow icon="📝" label="Name Found" found={result.name_found} score={result.name_score} max={30} />
                          <ScoreRow icon="🏫" label="College Found" found={result.college_found} score={result.college_score} max={30} />
                          <ScoreRow icon="📅" label="Batch Year" found={result.batch_found} score={result.batch_score} max={15} />

                          <div className="pt-3 space-y-1.5">
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground font-medium">Total Score</span>
                              <span className={cn("font-bold text-base", result.total_score >= 75 ? "text-green-600" : "text-red-500")}>
                                {result.total_score}/100
                              </span>
                            </div>
                            <div className="w-full h-3 bg-secondary rounded-full overflow-hidden">
                              <motion.div initial={{ width: 0 }} animate={{ width: `${result.total_score}%` }} transition={{ duration: 1, ease: "easeOut" }}
                                className={cn("h-full rounded-full", result.total_score >= 75 ? "bg-green-500" : "bg-red-500")} />
                            </div>
                            {!result.is_verified && (
                              <p className="text-xs text-muted-foreground">Minimum required: 75/100 AND face must match</p>
                            )}
                          </div>
                        </div>

                        {/* Failure detail */}
                        {!result.is_verified && result.failure_reason && (
                          <p className="text-sm text-muted-foreground px-1">{result.failure_reason}</p>
                        )}

                        {submitError && (
                          <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 rounded-xl">
                            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                            <p className="text-red-600 text-sm">{submitError}</p>
                          </div>
                        )}

                        {/* Submit — ONLY when verified */}
                        {result.is_verified && (
                          <Button className="w-full bg-green-600 hover:bg-green-700 text-white rounded-xl py-3 font-bold text-base"
                            disabled={isSubmitting} onClick={handleSubmit}>
                            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Submit and Activate Account"}
                          </Button>
                        )}

                        {/* Retry options */}
                        {!result.is_verified && (
                          <div className="grid grid-cols-2 gap-3">
                            <button onClick={resetAll}
                              className="py-2.5 rounded-xl border-2 border-border text-sm font-medium text-foreground flex items-center justify-center gap-1.5 hover:bg-secondary">
                              <RefreshCw className="w-4 h-4" /> Retake Selfie
                            </button>
                            <button onClick={() => { setDocFile(null); setDocPreview(null); setResult(null); setVerifyStage("document"); }}
                              className="py-2.5 rounded-xl border-2 border-border text-sm font-medium text-foreground flex items-center justify-center gap-1.5 hover:bg-secondary">
                              <Upload className="w-4 h-4" /> New Document
                            </button>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </motion.div>
                )}

              </AnimatePresence>
            )}

            {/* Step 7 — Verified */}
            {step === 7 && (
              <div className="text-center space-y-6 py-8">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", damping: 12 }}
                  className="w-24 h-24 mx-auto bg-green-500/10 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-12 h-12 text-green-500" />
                </motion.div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">Account Verified!</h3>
                  <p className="text-sm text-muted-foreground mt-2">Your identity was verified successfully. You can now log in.</p>
                </div>
                <Button className="rounded-lg px-10" onClick={() => navigate("/login", { replace: true })}>
                  Go to Login
                </Button>
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Next button — steps 0-5 only */}
      {step < 6 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-lg border-t border-border">
          <Button className="w-full rounded-lg" disabled={!canNext() || loadingStep} onClick={handleNext}>
            {loadingStep ? <Loader2 className="w-5 h-5 animate-spin" /> : step === 5 ? "Verify OTP" : "Next"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default Register;
