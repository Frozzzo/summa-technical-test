import { DomainEvent } from '@core/domain';

export class TaskCreatedEvent extends DomainEvent {
  public readonly eventName = 'task.created';

  constructor(
    public readonly taskId: string,
    public readonly projectId: string,
    public readonly title: string,
    public readonly status: string,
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
      title: this.title,
      status: this.status,
    };
  }
}
