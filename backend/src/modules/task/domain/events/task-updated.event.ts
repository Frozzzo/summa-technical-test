import { DomainEvent } from '@core/domain';

export class TaskUpdatedEvent extends DomainEvent {
  public readonly eventName = 'task.updated';

  constructor(
    public readonly taskId: string,
    public readonly projectId: string,
    public readonly changes: Record<string, unknown>,
  ) {
    super();
  }

  toPrimitives(): Record<string, unknown> {
    return {
      eventId: this.eventId,
      eventName: this.eventName,
      occurredOn: this.occurredOn,
      taskId: this.taskId,
      projectId: this.projectId,
      changes: this.changes,
    };
  }
}
