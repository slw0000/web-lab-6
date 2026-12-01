import express from "express";
import studentEventsRouter from "./routes/studentEvents.js";
import studentJournalRouter from "./routes/studentJournal.js";
import { createServer } from "node:http";
import { attachWebSocket } from "./websocket/server.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
const port = 3001;

app.get("/realtime/api/health", (_req, res) => {
    res.json({ status: "ok" });
});

app.use("/internal", studentEventsRouter);
app.use("/realtime/api", studentJournalRouter);

app.use(errorHandler);

const server = app.listen(port, "0.0.0.0", (error) => {
    if (error) throw error;
    console.log(`Node backend listening on port ${port}`);
});

attachWebSocket(server);
