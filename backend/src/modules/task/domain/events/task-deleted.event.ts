import { DomainEvent } from '@core/domain';

export class TaskDeletedEvent extends DomainEvent {
  public readonly eventName = 'task.deleted';

  constructor(
    public readonly taskId: string,
    public readonly projectId: string,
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
    };
  }
}
