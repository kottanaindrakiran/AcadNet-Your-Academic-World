package com.acadnet.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.Base64;

@Configuration
@Slf4j
public class FirebaseConfig {

    @Value("${FCM_SERVER_KEY:}")
    private String fcmServerKeyBase64;

    @PostConstruct
    public void init() {
        try {
            if (fcmServerKeyBase64 != null && !fcmServerKeyBase64.isEmpty()) {
                byte[] decodedKey = Base64.getDecoder().decode(fcmServerKeyBase64);
                InputStream serviceAccount = new ByteArrayInputStream(decodedKey);

                FirebaseOptions options = FirebaseOptions.builder()
                        .setCredentials(GoogleCredentials.fromStream(serviceAccount))
                        .build();

                if (FirebaseApp.getApps().isEmpty()) {
                    FirebaseApp.initializeApp(options);
                    log.info("Firebase App initialized successfully");
                }
            } else {
                log.warn("FCM_SERVER_KEY is not set. Push notifications will be disabled.");
            }
        } catch (Exception e) {
            log.error("Error initializing Firebase App", e);
        }
    }
}
