package com.acadnet.websocket;

import com.acadnet.model.Message;
import com.acadnet.service.MessageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.UUID;

@Controller
@RequiredArgsConstructor
@Slf4j
public class ChatWebSocketHandler {

    private final SimpMessagingTemplate messagingTemplate;
    private final MessageService messageService;

    @MessageMapping("/chat.sendMessage")
    public void sendMessage(@Payload ChatMessagePayload chatMessage, SimpMessageHeaderAccessor headerAccessor) {
        Principal principal = headerAccessor.getUser();
        if (principal == null) {
            log.error("Unauthenticated ws chat request");
            return;
        }

        UUID senderId = UUID.fromString(principal.getName());
        UUID receiverId = UUID.fromString(chatMessage.getReceiverId());

        // Save to DB
        Message savedMessage = messageService.sendDirectMessage(
                senderId,
                receiverId,
                chatMessage.getContent(),
                chatMessage.getMessageType(),
                chatMessage.getMediaUrl());

        // Send to receiver via broker
        messagingTemplate.convertAndSendToUser(
                receiverId.toString(), "/queue/messages", savedMessage);

        // Echo back to sender for confirmation
        messagingTemplate.convertAndSendToUser(
                senderId.toString(), "/queue/messages", savedMessage);
    }

    public static class ChatMessagePayload {
        private String receiverId;
        private String content;
        private String messageType;
        private String mediaUrl;

        public String getReceiverId() {
            return receiverId;
        }

        public void setReceiverId(String receiverId) {
            this.receiverId = receiverId;
        }

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }

        public String getMessageType() {
            return messageType;
        }

        public void setMessageType(String messageType) {
            this.messageType = messageType;
        }

        public String getMediaUrl() {
            return mediaUrl;
        }

        public void setMediaUrl(String mediaUrl) {
            this.mediaUrl = mediaUrl;
        }
    }
}
