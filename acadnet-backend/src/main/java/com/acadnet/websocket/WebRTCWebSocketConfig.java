package com.acadnet.websocket;

import com.acadnet.security.JwtTokenProvider;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Configuration;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Configuration
@EnableWebSocket
@RequiredArgsConstructor
@Slf4j
public class WebRTCWebSocketConfig implements WebSocketConfigurer {

    private final WebRTCSignalingHandler signalingHandler;

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(signalingHandler, "/ws/webrtc")
                .setAllowedOriginPatterns("*");
    }
}

@Component
@RequiredArgsConstructor
@Slf4j
class WebRTCSignalingHandler extends TextWebSocketHandler {

    private final JwtTokenProvider tokenProvider;
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Map UserId -> WebSocketSession
    private final Map<UUID, WebSocketSession> sessions = new ConcurrentHashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String query = session.getUri().getQuery();
        String token = null;
        if (query != null && query.contains("token=")) {
            token = query.substring(query.indexOf("token=") + 6);
        }

        if (token != null && tokenProvider.validateToken(token)) {
            UUID userId = tokenProvider.getUserIdFromJWT(token);
            session.getAttributes().put("userId", userId);
            sessions.put(userId, session);
            log.info("WebRTC Session connected for user: {}", userId);
        } else {
            session.close(CloseStatus.NOT_ACCEPTABLE.withReason("Invalid or missing token"));
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        UUID senderId = (UUID) session.getAttributes().get("userId");
        if (senderId == null)
            return;

        @SuppressWarnings("unchecked")
        Map<String, Object> payload = objectMapper.readValue(message.getPayload(), Map.class);
        String targetUserIdStr = (String) payload.get("targetUserId");

        if (targetUserIdStr != null) {
            UUID targetUserId = UUID.fromString(targetUserIdStr);
            WebSocketSession targetSession = sessions.get(targetUserId);

            if (targetSession != null && targetSession.isOpen()) {
                payload.put("senderId", senderId.toString());
                String forwardMessage = objectMapper.writeValueAsString(payload);
                targetSession.sendMessage(new TextMessage(forwardMessage));
            } else {
                // Optionally handle offline peer signaling
                log.warn("Target user {} is offline for WebRTC signaling from {}", targetUserId, senderId);
            }
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        UUID userId = (UUID) session.getAttributes().get("userId");
        if (userId != null) {
            sessions.remove(userId);
            log.info("WebRTC Session closed for user: {}", userId);
        }
    }
}
