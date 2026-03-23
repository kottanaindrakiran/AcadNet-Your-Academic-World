package com.acadnet.service;

import com.acadnet.model.Message;
import com.acadnet.model.User;
import com.acadnet.repository.MessageRepository;
import com.acadnet.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    public Message sendDirectMessage(UUID senderId, UUID receiverId, String content, String messageType,
            String mediaUrl) {
        User sender = userRepository.findById(senderId).orElseThrow();
        User receiver = userRepository.findById(receiverId).orElseThrow();

        Message message = Message.builder()
                .sender(sender)
                .receiver(receiver)
                .content(content)
                .messageType(messageType != null ? messageType : "TEXT")
                .mediaUrl(mediaUrl)
                .isRead(false)
                .build();

        return messageRepository.save(message);
    }

    public Page<Message> getDirectMessages(UUID user1, UUID user2, int page, int size) {
        return messageRepository.findDirectMessages(user1, user2, PageRequest.of(page, size));
    }

    public Message markAsRead(UUID messageId) {
        Message message = messageRepository.findById(messageId).orElseThrow();
        message.setIsRead(true);
        return messageRepository.save(message);
    }

    public java.util.List<Message> getRecentConversations(UUID userId) {
        return messageRepository.findRecentConversations(userId);
    }
}
