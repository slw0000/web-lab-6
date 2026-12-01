export type StudentEvent = {
    eventId: string;
    action: "CREATED" | "UPDATED" | "DELETED";
    studentId: string;
    actorId: string;
    occurredAt: string;
};
