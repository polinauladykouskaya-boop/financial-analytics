
import { io } from 'socket.io-client';

const SOCKET_URL =
    import.meta.env.VITE_SOCKET_URL ||
    (typeof window !== 'undefined'
        ? window.location.origin
        : 'http://localhost:3000');

export function createRealtimeSocket() {
    const token = localStorage.getItem('token');

    if (!token) {
        return null;
    }

    return io(SOCKET_URL, {
        auth: {
            token,
        },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        timeout: 10000,
    });
}
