package com.acadnet.controller;

import com.acadnet.dto.request.*;
import com.acadnet.dto.response.AuthResponse;
import com.acadnet.model.User;
import com.acadnet.repository.UserRepository;
import com.acadnet.security.UserPrincipal;
import com.acadnet.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    @PostMapping("/register/step1")
    public ResponseEntity<?> registerStep1(@Valid @RequestBody RegisterRequest request) {
        try {
            authService.saveStep1(request);
            return ResponseEntity.ok(Map.of("message", "Step 1 data saved successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/register/step2")
    public ResponseEntity<?> registerStep2(@RequestBody Map<String, String> payload) {
        try {
            String email = payload.get("email");
            UUID collegeId = UUID.fromString(payload.get("collegeId"));
            authService.saveStep2(email, collegeId);
            return ResponseEntity.ok(Map.of("message", "Step 2 data saved successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/register/complete")
    public ResponseEntity<?> completeRegistration(@Valid @RequestBody CompleteRegistrationRequest request) {
        try {
            AuthResponse response = authService.completeRegistration(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/upload-document")
    public ResponseEntity<?> uploadDocument(
            @RequestParam("email") String email,
            @RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "No file provided"));
        }
        try {
            Path uploadDir = Paths.get("uploads", "documents");
            Files.createDirectories(uploadDir);
            String originalFilename = file.getOriginalFilename();
            String safeEmail = email.replaceAll("[^a-zA-Z0-9]", "_");
            String filename = safeEmail + "_" + System.currentTimeMillis() + "_" + originalFilename;
            Path targetPath = uploadDir.resolve(filename);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
            return ResponseEntity.ok(Map.of(
                    "message", "Document uploaded successfully",
                    "path", targetPath.toString()));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Upload failed: " + e.getMessage()));
        }
    }

    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtp(@Valid @RequestBody OtpRequest request) {
        try {
            authService.sendOtp(request.getEmail());
            return ResponseEntity.ok(Map.of("message", "OTP sent successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        boolean isValid = authService.verifyOtp(request.getEmail(), request.getOtp());
        if (isValid) {
            return ResponseEntity.ok(Map.of("message", "OTP verified successfully"));
        } else {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid or expired OTP"));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            AuthResponse response = authService.login(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        }
    }

    @PostMapping("/refresh-token")
    public ResponseEntity<?> refreshToken(@RequestBody Map<String, String> payload) {
        try {
            String refreshToken = payload.get("refreshToken");
            AuthResponse response = authService.refreshToken(refreshToken);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        // Since we use stateless JWT, logout is largely client-side dropping the token.
        // Or we could blacklist the token in Redis.
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> payload) {
        // Simplified: send OTP
        try {
            authService.sendOtp(payload.get("email"));
            return ResponseEntity.ok(Map.of("message", "Password reset OTP sent"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> payload) {
        // Simplified: verify OTP and set new password
        String email = payload.get("email");
        String otp = payload.get("otp");
        // String newPassword = payload.get("newPassword"); // Unused

        if (authService.verifyOtp(email, otp)) {
            // Update password logic would be implemented in AuthService
            // For now, simple return
            return ResponseEntity.ok(Map.of("message", "Password reset successfully (Placeholder)"));
        }
        return ResponseEntity.badRequest().body(Map.of("error", "Invalid OTP"));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }
        User user = userRepository.findById(userPrincipal.getId()).orElse(null);
        if (user != null) {
            user.setPasswordHash(null); // hide password
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.notFound().build();
    }
}
