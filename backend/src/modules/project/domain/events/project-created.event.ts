import { DomainEvent } from '@core/domain';

export class ProjectCreatedEvent extends DomainEvent {
  public readonly eventName = 'project.created';

  constructor(
    public readonly projectId: string,
    public readonly name: string,
    public readonly ownerId: string,
  ) {
    super();
  }

  toPrimitives(): Record<string, unknown> {
    return {
      eventId: this.eventId,
      eventName: this.eventName,
      occurredOn: this.occurredOn,
      projectId: this.projectId,
      name: this.name,
      ownerId: this.ownerId,
    };
  }
}
