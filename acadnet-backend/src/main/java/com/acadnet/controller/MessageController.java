package com.acadnet.controller;

import com.acadnet.model.Message;
import com.acadnet.security.UserPrincipal;
import com.acadnet.service.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    @PostMapping("/send")
    public ResponseEntity<Message> sendMessage(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @RequestBody Map<String, String> payload) {

        UUID receiverId = UUID.fromString(payload.get("receiverId"));
        String content = payload.get("content");
        String type = payload.get("messageType");
        String url = payload.get("mediaUrl");

        Message message = messageService.sendDirectMessage(currentUser.getId(), receiverId, content, type, url);
        return ResponseEntity.ok(message);
    }

    @GetMapping("/history/{userId}")
    public ResponseEntity<Page<Message>> getMessageHistory(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {

        return ResponseEntity.ok(messageService.getDirectMessages(currentUser.getId(), userId, page, size));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Message> markAsRead(@PathVariable UUID id) {
        return ResponseEntity.ok(messageService.markAsRead(id));
    }

    @GetMapping("/conversations")
    public ResponseEntity<?> getConversations(@AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(messageService.getRecentConversations(currentUser.getId()));
    }
}
