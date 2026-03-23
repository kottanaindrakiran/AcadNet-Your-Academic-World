package com.acadnet.service;

import com.acadnet.model.Notification;
import com.acadnet.model.User;
import com.acadnet.repository.NotificationRepository;
import com.acadnet.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public Notification createNotification(UUID userId, UUID actorId, String type, String title, String body,
            String referenceId) {
        User user = userRepository.findById(userId).orElseThrow();
        User actor = actorId != null ? userRepository.findById(actorId).orElse(null) : null;

        Notification notification = Notification.builder()
                .user(user)
                .sender(actor)
                .type(type)
                .title(title)
                .body(body)
                .referenceId(referenceId != null ? UUID.fromString(referenceId) : null)
                .isRead(false)
                .build();

        // Need to send FCM push notification here asynchronously

        return notificationRepository.save(notification);
    }

    public Page<Notification> getUserNotifications(UUID userId, int page, int size) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size));
    }

    public Notification markAsRead(UUID notificationId) {
        Notification notification = notificationRepository.findById(notificationId).orElseThrow();
        notification.setIsRead(true);
        return notificationRepository.save(notification);
    }

    public void markAllAsRead(UUID userId) {
        // Optimization: Run a bulk update query in production
        notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(0, 100))
                .forEach(n -> {
                    n.setIsRead(true);
                    notificationRepository.save(n);
                });
    }
}
