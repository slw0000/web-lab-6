import type { Server } from "node:http";
import { WebSocket, WebSocketServer } from "ws";
import { getAdminToken } from "./auth.js";

export function attachWebSocket(server: Server): void {
    const allowedOrigin =
        process.env.WS_ALLOWED_ORIGIN ?? "http://localhost:2000";

    const wss = new WebSocketServer({
        server,
        path: "/ws",
        maxPayload: 4096,
    });

    wss.on("connection", (socket, req) => {
        if (req.headers.origin !== allowedOrigin) {
            socket.close(1008, "Origin not allowed");
            return;
        }

        handleConnection(socket);
    });
}

function handleConnection(socket: WebSocket): void {
    const authTimer = setTimeout(() => {
        socket.close(1008, "Authentication timeout");
    }, 5000);

    let expiryTimer: ReturnType<typeof setTimeout> | undefined;

    socket.on("error", (error) => {
        console.warn("WebSocket error", error.message);
    });

    socket.once("close", () => {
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
        } catch {
            if (socket.readyState === WebSocket.OPEN) {
                socket.close(1011, "Authentication service unavailable");
            }
        }
    });
}
