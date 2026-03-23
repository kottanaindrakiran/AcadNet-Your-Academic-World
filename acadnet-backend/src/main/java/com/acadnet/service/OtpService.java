package com.acadnet.service;

import com.acadnet.model.OtpStore;
import com.acadnet.repository.OtpStoreRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;

@Service
@RequiredArgsConstructor
@Slf4j
public class OtpService {

    private final OtpStoreRepository otpStoreRepository;
    private final JavaMailSender mailSender;
    private static final int OTP_VALID_DURATION = 5; // 5 minutes

    @Transactional
    public void generateAndSendOtp(String email) {
        String otp = String.format("%06d", new Random().nextInt(999999));

        OtpStore otpStore = OtpStore.builder()
                .email(email)
                .otp(otp)
                .expiresAt(LocalDateTime.now().plusMinutes(OTP_VALID_DURATION))
                .isUsed(false)
                .build();

        otpStoreRepository.save(otpStore);
        sendOtpEmail(email, otp);
    }

    private void sendOtpEmail(String email, String otp) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("AcadNet - Your Validation Code");
            message.setText("Your OTP code is: " + otp + "\nThis code will expire in 5 minutes.");
            mailSender.send(message);
            log.info("OTP email sent to {}", email);
        } catch (Exception e) {
            log.error("Failed to send email to {}", email, e);
            throw new RuntimeException("Failed to send OTP email: " + e.getMessage());
        }
    }

    @Transactional
    public boolean verifyOtp(String email, String otpString) {
        Optional<OtpStore> otpStoreOpt = otpStoreRepository.findTopByEmailOrderByCreatedAtDesc(email);

        if (otpStoreOpt.isEmpty()) {
            return false;
        }

        OtpStore otpStore = otpStoreOpt.get();

        if (otpStore.getIsUsed() || otpStore.getExpiresAt().isBefore(LocalDateTime.now())) {
            return false;
        }

        if (otpStore.getOtp().equals(otpString)) {
            otpStore.setIsUsed(true);
            otpStoreRepository.save(otpStore);
            return true;
        }

        return false;
    }
}
