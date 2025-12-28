import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';

const WS_URL = 'ws://localhost:3000/ws';

interface WSMessage {
    event: string;
    data?: any;
}

export const useWebSocket = () => {
    const { token, user } = useAuthStore();
    const socketRef = useRef<WebSocket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [lastMessage, setLastMessage] = useState<WSMessage | null>(null);

    useEffect(() => {
        if (!token || !user) return;

        const ws = new WebSocket(`${WS_URL}?token=${token}`);
        socketRef.current = ws;

        ws.onopen = () => {
            console.log('WS Protected Connected');
            setIsConnected(true);
        };

        ws.onclose = () => {
            console.log('WS Disconnected');
            setIsConnected(false);
        };

        ws.onerror = (error) => {
            console.error('WS Error:', error);
        };

        ws.onmessage = (event) => {
            try {
                const message = JSON.parse(event.data);
                console.log('WS RX:', message);
                setLastMessage(message);
            } catch (e) {
                console.error('WS Parse Error', e);
            }
        };

        return () => {
            ws.close();
        };
    }, [token, user]);

    const sendMessage = useCallback((event: string, data?: any) => {
        if (socketRef.current?.readyState === WebSocket.OPEN) {
            socketRef.current.send(JSON.stringify({ event, data }));
        } else {
            console.warn('WS Not Open');
        }
    }, []);

    return { isConnected, lastMessage, sendMessage };
};
