package web.lab.backend.dto.realtime;

import jooq.generated.tables.records.StudentOutboxRecord;

public record StudentEventDTO(
        String eventId,
        String action,
        String studentId,
        String actorId,
        String occurredAt) {
    public static StudentEventDTO fromRecord(StudentOutboxRecord event) {
        return new StudentEventDTO(
                event.getEventId().toString(),
                event.getAction().getLiteral(),
                event.getStudentId().toString(),
                event.getActorId().toString(),
                event.getOccurredAt().toInstant().toString());
    }
}