package com.acadnet.service;

import com.acadnet.dto.request.CompleteRegistrationRequest;
import com.acadnet.dto.request.LoginRequest;
import com.acadnet.dto.request.RegisterRequest;
import com.acadnet.dto.response.AuthResponse;
import com.acadnet.model.Branch;
import com.acadnet.model.Campus;
// import com.acadnet.model.College; // Unused
import com.acadnet.model.User;
import com.acadnet.repository.BranchRepository;
import com.acadnet.repository.CampusRepository;
import com.acadnet.repository.CollegeRepository;
import com.acadnet.repository.UserRepository;
import com.acadnet.security.JwtTokenProvider;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    // private final CollegeRepository collegeRepository; // Unused
    private final CampusRepository campusRepository;
    private final BranchRepository branchRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final OtpService otpService;
    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String REG_PREFIX = "registration:";

    public void saveStep1(RegisterRequest request) throws JsonProcessingException {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        // Hash password before putting in redis
        request.setPassword(passwordEncoder.encode(request.getPassword()));

        String json = objectMapper.writeValueAsString(request);
        redisTemplate.opsForValue().set(REG_PREFIX + request.getEmail(), json, 1, TimeUnit.HOURS);
    }

    public void saveStep2(String email, UUID collegeId) {
        // Validation logic can be added here
        redisTemplate.opsForValue().set(REG_PREFIX + email + ":college", collegeId.toString(), 1, TimeUnit.HOURS);
    }

    @Transactional
    public AuthResponse completeRegistration(CompleteRegistrationRequest request) throws JsonProcessingException {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        // Check if data is in redis (optional, fallback to request data)
        String step1Json = redisTemplate.opsForValue().get(REG_PREFIX + request.getEmail());

        String hashedPassword;
        String fullName;
        String userType;

        if (step1Json != null) {
            RegisterRequest step1 = objectMapper.readValue(step1Json, RegisterRequest.class);
            hashedPassword = step1.getPassword(); // already hashed in saveStep1
            fullName = step1.getFullName();
            userType = step1.getUserType();
        } else {
            hashedPassword = passwordEncoder.encode(request.getPassword());
            fullName = request.getFullName();
            userType = request.getUserType();
        }

        Campus campus = null;
        if (request.getCampusId() != null) {
            campus = campusRepository.findById(request.getCampusId()).orElse(null);
        }

        Branch branch = null;
        if (request.getBranchId() != null) {
            branch = branchRepository.findById(request.getBranchId()).orElse(null);
        }

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(hashedPassword)
                .fullName(fullName)
                .userType(userType)
                .campus(campus)
                .branch(branch)
                .batchYear(request.getBatchYear())
                .isVerified(false)
                .verificationStatus("PENDING")
                .isActive(true)
                .trustScore(0)
                .profileVisibility("PUBLIC")
                .messagePermission("EVERYONE")
                .build();

        user = userRepository.save(user);

        // Delete redis keys
        redisTemplate.delete(REG_PREFIX + request.getEmail());
        redisTemplate.delete(REG_PREFIX + request.getEmail() + ":college");

        // Authenticate immediately
        String jwt = tokenProvider.generateTokenFromUserId(user.getId().toString());
        String refresh = tokenProvider.generateRefreshToken(user.getId().toString());

        return AuthResponse.builder()
                .accessToken(jwt)
                .refreshToken(refresh)
                .userId(user.getId())
                .email(user.getEmail())
                .userType(user.getUserType())
                .isVerified(user.getIsVerified())
                .build();
    }

    public void sendOtp(String email) {
        otpService.generateAndSendOtp(email);
    }

    public boolean verifyOtp(String email, String otp) {
        return otpService.verifyOtp(email, otp);
    }

    public AuthResponse login(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getEmail(),
                        loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found after successful auth"));

        if (!user.getIsActive()) {
            throw new RuntimeException("User account is deactivated");
        }

        String jwt = tokenProvider.generateToken(authentication);
        String refresh = tokenProvider.generateRefreshToken(user.getId().toString());

        return AuthResponse.builder()
                .accessToken(jwt)
                .refreshToken(refresh)
                .userId(user.getId())
                .email(user.getEmail())
                .userType(user.getUserType())
                .isVerified(user.getIsVerified())
                .build();
    }

    public AuthResponse refreshToken(String refreshToken) {
        if (tokenProvider.validateToken(refreshToken)) {
            UUID userId = tokenProvider.getUserIdFromJWT(refreshToken);
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            String newJwt = tokenProvider.generateTokenFromUserId(userId.toString());
            // Optionally issue new refresh token based on policy

            return AuthResponse.builder()
                    .accessToken(newJwt)
                    .refreshToken(refreshToken)
                    .userId(user.getId())
                    .email(user.getEmail())
                    .userType(user.getUserType())
                    .isVerified(user.getIsVerified())
                    .build();
        }
        throw new RuntimeException("Invalid refresh token");
    }
}
