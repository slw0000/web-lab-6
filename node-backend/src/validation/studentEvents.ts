import type { StudentEvent } from "../types/StudentEvent.js";

const idTemplate = /^[1-9]\d*$/;

function isId(value: unknown): value is string {
    return typeof value === "string" && idTemplate.test(value);
}

export function parseStudentEvent(body: unknown): StudentEvent | null {
    if (typeof body !== "object" || body === null) return null;

    const { eventId, action, studentId, actorId, occurredAt } = body as Record<
        string,
        unknown
    >;

    if (
        !isId(eventId) ||
        !isId(studentId) ||
        !isId(actorId) ||
        (action !== "CREATED" &&
            action !== "UPDATED" &&
            action !== "DELETED") ||
        typeof occurredAt !== "string" ||
        !Number.isFinite(Date.parse(occurredAt))
    ) {
        return null;
    }

    return { eventId, action, studentId, actorId, occurredAt };
}
