import { DomainEvent } from '@core/domain';

export class ProjectUpdatedEvent extends DomainEvent {
  public readonly eventName = 'project.updated';

  constructor(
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
      projectId: this.projectId,
      changes: this.changes,
    };
  }
}
