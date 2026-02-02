import { DomainEvent } from '@core/domain';

export class TaskMovedEvent extends DomainEvent {
  public readonly eventName = 'task.moved';

  constructor(
    public readonly taskId: string,
    public readonly projectId: string,
    public readonly fromStatus: string,
    public readonly toStatus: string,
    public readonly position: number,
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
      fromStatus: this.fromStatus,
      toStatus: this.toStatus,
      position: this.position,
    };
  }
}
