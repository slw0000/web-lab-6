import express from "express";
import checkEvent from "../validation/studentEvents.js";
import { HttpError } from "../errors/HttpError.js";

const router = express.Router();

router.post("/student-events", express.json({ limit: "4kb" }), (req, res) => {
    const body: unknown = req.body;

    if (typeof body !== "object" || body === null) {
        throw new HttpError(400, "Invalid student event");
    }

    const { eventId, action, studentId, actorId, occurredAt } = body as Record<
        string,
        unknown
    >;

    if (!checkEvent(eventId, action, studentId, actorId, occurredAt)) {
        throw new HttpError(400, "Invalid student event");
    }

    console.log("Received student event", eventId, action);
    return res.status(204).end();
});

export default router;
