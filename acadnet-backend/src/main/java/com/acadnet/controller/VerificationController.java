package com.acadnet.controller;

import com.acadnet.repository.UserRepository;
import com.acadnet.service.VerificationService;
import com.acadnet.service.VerificationService.OcrResult;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/verification")
@RequiredArgsConstructor
@Slf4j
public class VerificationController {

    private final VerificationService verificationService;
    private final UserRepository userRepository;

    /**
     * Full verification — selfie + document image.
     * Called from Stage 3 of the registration flow.
     */
    @PostMapping("/verify-full")
    public ResponseEntity<Map<String, Object>> verifyFull(
            @RequestParam("selfie") MultipartFile selfie,
            @RequestParam("document") MultipartFile document,
            @RequestParam("userName") String userName,
            @RequestParam("collegeName") String collegeName,
            @RequestParam("batchYear") int batchYear) {
        try {
            OcrResult result = verificationService.verifyFull(selfie, document, userName, collegeName, batchYear);
            Map<String, Object> resp = buildResponse(result);
            if (!result.isVerified()) {
                resp.put("error", verificationService.buildFailureMessage(result));
                return ResponseEntity.badRequest().body(resp);
            }
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            log.error("verify-full failed: {}", e.getMessage());
            return ResponseEntity.status(503)
                    .body(Map.of("error", "OCR service unavailable. Please try again.", "is_verified", false));
        }
    }

    /**
     * Final upload — submit verified document + selfie, mark user as VERIFIED.
     */
    @PostMapping("/upload-document")
    public ResponseEntity<Map<String, Object>> uploadDocument(
            @RequestParam("selfie") MultipartFile selfie,
            @RequestParam("document") MultipartFile document,
            @RequestParam("userName") String userName,
            @RequestParam("collegeName") String collegeName,
            @RequestParam("batchYear") int batchYear,
            @RequestParam(value = "userEmail", required = false) String userEmail) {
        try {
            OcrResult result = verificationService.verifyFull(selfie, document, userName, collegeName, batchYear);

            if (!result.isVerified()) {
                String msg = verificationService.buildFailureMessage(result);
                Map<String, Object> resp = buildResponse(result);
                resp.put("error", msg);
                return ResponseEntity.badRequest().body(resp);
            }

            if (userEmail != null && !userEmail.isBlank()) {
                userRepository.findByEmail(userEmail).ifPresent(user -> {
                    user.setVerificationStatus("VERIFIED");
                    user.setIsVerified(true);
                    userRepository.save(user);
                    log.info("User {} marked VERIFIED (score={})", userEmail, result.totalScore());
                });
            }

            Map<String, Object> resp = buildResponse(result);
            resp.put("message", "Account verified successfully!");
            return ResponseEntity.ok(resp);

        } catch (Exception e) {
            log.error("upload-document failed: {}", e.getMessage());
            return ResponseEntity.status(503)
                    .body(Map.of("error", "Verification service unavailable.", "is_verified", false));
        }
    }

    /**
     * Preview check — document only (no selfie, no DB changes).
     */
    @PostMapping("/preview-check")
    public ResponseEntity<Map<String, Object>> previewCheck(
            @RequestParam("file") MultipartFile file,
            @RequestParam("userName") String userName,
            @RequestParam("collegeName") String collegeName,
            @RequestParam("batchYear") int batchYear) {
        try {
            OcrResult result = verificationService.previewCheck(file, userName, collegeName, batchYear);
            return ResponseEntity.ok(buildResponse(result));
        } catch (Exception e) {
            log.error("preview-check failed: {}", e.getMessage());
            return ResponseEntity.status(503).body(Map.of("error", "OCR service unavailable.", "is_verified", false));
        }
    }

    private Map<String, Object> buildResponse(OcrResult r) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("image_quality", r.imageQuality());
        m.put("face_match", r.faceMatch());
        m.put("face_score", r.faceScore());
        m.put("name_found", r.nameFound());
        m.put("name_score", r.nameScore());
        m.put("college_found", r.collegeFound());
        m.put("college_score", r.collegeScore());
        m.put("batch_found", r.batchFound());
        m.put("batch_score", r.batchScore());
        m.put("total_score", r.totalScore());
        m.put("is_verified", r.isVerified());
        m.put("failure_reason", r.failureReason());
        return m;
    }
}
