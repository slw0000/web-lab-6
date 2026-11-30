const idTemplate = /^[1-9]\d*$/;
const studentActions = new Set(["CREATED", "UPDATED", "DELETED"]);

function isId(value: unknown): value is string {
    return typeof value === "string" && idTemplate.test(value);
}

export default function checkEvent(
    eventId: unknown,
    action: unknown,
    studentId: unknown,
    actorId: unknown,
    occurredAt: unknown,
): boolean {
    if (
        !isId(eventId) ||
        !isId(studentId) ||
        !isId(actorId) ||
        typeof action !== "string" ||
        !studentActions.has(action) ||
        typeof occurredAt !== "string" ||
        !Number.isFinite(Date.parse(occurredAt))
    ) {
        return false;
    }
    return true;
}
