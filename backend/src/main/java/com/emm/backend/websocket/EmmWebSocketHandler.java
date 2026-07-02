package com.emm.backend.websocket;

import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.Collections;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

public class EmmWebSocketHandler extends TextWebSocketHandler {

    private static final Set<WebSocketSession> sessions = Collections.newSetFromMap(new ConcurrentHashMap<>());

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        sessions.add(session);
        System.out.println("✅ New WebSocket connection established: " + session.getId());
        
        // Send a welcome message in the format expected by the frontend
        // Expected format: JSON array where index 0 is event name, index 1 is data payload
        // This simulates socket.io-client event emitting style
        sendMessage(session, "connect_success", "Connected to Spring Boot WebSockets");
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        sessions.remove(session);
        System.out.println("❌ WebSocket connection closed: " + session.getId());
    }

    private void sendMessage(WebSocketSession session, String eventName, Object payload) {
        try {
            // Note: Since we are moving to native WebSockets, the frontend will parse the raw JSON payload.
            // We'll construct a simple JSON structure like {"event": "name", "data": payload}
            String message = String.format("{\"event\":\"%s\", \"data\":\"%s\"}", eventName, payload);
            session.sendMessage(new TextMessage(message));
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}
