import type { Server } from "node:http";
import { WebSocket, WebSocketServer } from "ws";
import { getAdminToken } from "./auth.js";
import type { StudentEvent } from "../types/StudentEvent.js";
import { heartbeat } from "./heartbeat.js";

export function attachWebSocket(server: Server): (event: StudentEvent) => void {
    const allowedOrigin =
        process.env.WS_ALLOWED_ORIGIN ?? "http://localhost:2000";

    const subscribers = new Map<WebSocket, number>();
    const wss = new WebSocketServer({
        server,
        path: "/ws",
        maxPayload: 4096,
    });

    wss.on("connection", (socket, req) => {
        socket.on("error", (error) => {
            console.warn("WebSocket error", error.message);
        });

        if (req.headers.origin !== allowedOrigin) {
            socket.close(1008, "Origin not allowed");
            return;
        }

        handleConnection(socket, subscribers);
    });

    heartbeat(wss);

    return (event) => {
        const message = JSON.stringify({ type: "student.changed", event });

        for (const [socket, expiresAt] of subscribers) {
            if (
                socket.readyState === WebSocket.OPEN &&
                expiresAt > Date.now()
            ) {
                socket.send(message);
            }
        }
    };
}

function handleConnection(
    socket: WebSocket,
    subscribers: Map<WebSocket, number>,
): void {
    const authTimer = setTimeout(() => {
        socket.close(1008, "Authentication timeout");
    }, 5000);

    let expiryTimer: ReturnType<typeof setTimeout> | undefined;

    socket.once("close", () => {
        subscribers.delete(socket);
        clearTimeout(authTimer);
        if (expiryTimer !== undefined) clearTimeout(expiryTimer);
    });

    socket.once("message", async (data, isBinary) => {
        try {
            const expiresAt = isBinary
                ? null
                : await getAdminToken(data.toString());

            if (socket.readyState !== WebSocket.OPEN) return;

            clearTimeout(authTimer);

            if (expiresAt === null || expiresAt <= Date.now()) {
                socket.close(1008, "Admin access required");
                return;
            }

            expiryTimer = setTimeout(() => {
                socket.close(1008, "Token expired");
            }, expiresAt - Date.now());

            socket.send(JSON.stringify({ type: "auth.ok" }));
            subscribers.set(socket, expiresAt);
        } catch {
            if (socket.readyState === WebSocket.OPEN) {
                socket.close(1011, "Authentication service unavailable");
            }
        }
    });
}
