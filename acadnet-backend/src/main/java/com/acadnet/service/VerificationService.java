package com.acadnet.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
@RequiredArgsConstructor
@Slf4j
public class VerificationService {

    @Value("${ocr.service.url:http://localhost:8002}")
    private String ocrServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public record OcrResult(
            String extractedText,
            boolean faceMatch,
            int faceScore,
            boolean nameFound,
            int nameScore,
            boolean collegeFound,
            int collegeScore,
            boolean batchFound,
            int batchScore,
            int totalScore,
            boolean isVerified,
            String imageQuality,
            String failureReason) {
    }

    /** Full verify — selfie + document (calls /ocr/verify-full) */
    public OcrResult verifyFull(
            MultipartFile selfie,
            MultipartFile document,
            String userName,
            String collegeName,
            int batchYear) throws IOException {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("selfie", toResource(selfie));
        body.add("document", toResource(document));
        body.add("user_name", userName);
        body.add("college_name", collegeName);
        body.add("batch_year", String.valueOf(batchYear));

        HttpEntity<MultiValueMap<String, Object>> req = new HttpEntity<>(body, headers);
        String url = ocrServiceUrl + "/ocr/verify-full";
        log.info("Calling verify-full for user: {}", userName);

        ResponseEntity<String> resp = restTemplate.postForEntity(url, req, String.class);
        return parseResult(objectMapper.readTree(resp.getBody()));
    }

    /** Preview check — document only (calls /ocr/preview-check) */
    public OcrResult previewCheck(
            MultipartFile document,
            String userName,
            String collegeName,
            int batchYear) throws IOException {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", toResource(document));
        body.add("user_name", userName);
        body.add("college_name", collegeName);
        body.add("batch_year", String.valueOf(batchYear));

        HttpEntity<MultiValueMap<String, Object>> req = new HttpEntity<>(body, headers);
        ResponseEntity<String> resp = restTemplate.postForEntity(ocrServiceUrl + "/ocr/preview-check", req,
                String.class);
        return parseResult(objectMapper.readTree(resp.getBody()));
    }

    public String buildFailureMessage(OcrResult result) {
        if (result.failureReason() != null && !result.failureReason().isBlank()) {
            return result.failureReason();
        }
        if (result.imageQuality() != null) {
            return switch (result.imageQuality()) {
                case "blurry", "blurry_selfie", "blurry_doc" -> "Photo is blurry. Please retake in steady conditions.";
                case "dark", "dark_selfie", "dark_doc" -> "Photo is too dark. Please move to better lighting.";
                case "no_face_selfie" -> "No face detected. Please look directly at the camera.";
                case "no_face_in_document" -> "No face photo found on document.";
                case "no_text" -> "Could not read document. Please upload a clearer image.";
                case "low_resolution" -> "Image resolution too low. Please upload a higher quality photo.";
                default -> "Verification failed. Please try again.";
            };
        }
        return "Verification failed. Please try again.";
    }

    private OcrResult parseResult(JsonNode j) {
        return new OcrResult(
                str(j, "extracted_text"),
                bool(j, "face_match"),
                num(j, "face_score"),
                bool(j, "name_found"),
                num(j, "name_score"),
                bool(j, "college_found"),
                num(j, "college_score"),
                bool(j, "batch_found"),
                num(j, "batch_score"),
                num(j, "total_score"),
                bool(j, "is_verified"),
                str(j, "image_quality"),
                str(j, "failure_reason"));
    }

    private ByteArrayResource toResource(MultipartFile f) throws IOException {
        byte[] bytes = f.getBytes();
        return new ByteArrayResource(bytes) {
            @Override
            public String getFilename() {
                return f.getOriginalFilename();
            }
        };
    }

    private String str(JsonNode j, String k) {
        return j.has(k) && !j.get(k).isNull() ? j.get(k).asText() : null;
    }

    private boolean bool(JsonNode j, String k) {
        return j.has(k) && j.get(k).asBoolean(false);
    }

    private int num(JsonNode j, String k) {
        return j.has(k) ? j.get(k).asInt(0) : 0;
    }
}
