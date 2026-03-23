import React, { createContext, useContext, useEffect, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useToast } from "@/hooks/use-toast";

interface WebSocketContextType {
    stompClient: Client | null;
    isConnected: boolean;
    notifications: any[];
    unreadNotificationCount: number;
    markNotificationsRead: () => void;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [stompClient, setStompClient] = useState<Client | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
    const { toast } = useToast();

    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        const userStr = localStorage.getItem('user');
        if (!token || !userStr) return;

        let storedData: any = null;
        try { storedData = JSON.parse(userStr); } catch { return; }
        const user = storedData?.user ?? storedData?.data ?? storedData ?? null;
        if (!user?.id) return; // Don't connect if no valid user

        const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws/chat';
        let retries = 0;
        const MAX_RETRIES = 3;

        const client = new Client({
            webSocketFactory: () => new SockJS(WS_URL),
            connectHeaders: { Authorization: `Bearer ${token}` },
            debug: () => { },
            reconnectDelay: 30000, // 30s between retries to avoid log spam
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
        });

        client.onConnect = () => {
            setIsConnected(true);
            retries = 0;
            if (user?.id) {
                client.subscribe(`/user/${user.id}/queue/notifications`, (message) => {
                    const notif = JSON.parse(message.body);
                    setNotifications(prev => [notif, ...prev]);
                    setUnreadNotificationCount(prev => prev + 1);
                    toast({ title: notif.title || "New Notification", description: notif.body || "You have a new update" });
                });
            }
        };

        client.onDisconnect = () => {
            setIsConnected(false);
            retries++;
            if (retries >= MAX_RETRIES) {
                client.deactivate();
            }
        };

        client.onStompError = (frame) => {
            console.warn('WebSocket error:', frame.headers['message']);
        };

        client.activate();
        setStompClient(client);

        return () => {
            if (client.active) client.deactivate();
        };
    }, [toast]);

    const markNotificationsRead = () => {
        setUnreadNotificationCount(0);
    };

    return (
        <WebSocketContext.Provider value={{ stompClient, isConnected, notifications, unreadNotificationCount, markNotificationsRead }}>
            {children}
        </WebSocketContext.Provider>
    );
};

export const useWebSocket = () => {
    const context = useContext(WebSocketContext);
    if (!context) {
        throw new Error("useWebSocket must be used within a WebSocketProvider");
    }
    return context;
};
