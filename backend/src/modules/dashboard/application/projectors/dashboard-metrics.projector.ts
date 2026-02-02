import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { DashboardCacheService } from '../../infrastructure/cache/dashboard-cache.service';
import { TaskCreatedEvent, TaskMovedEvent, TaskUpdatedEvent, TaskDeletedEvent } from '../../../task/domain/events';

@EventsHandler(TaskCreatedEvent)
export class TaskCreatedProjector implements IEventHandler<TaskCreatedEvent> {
  constructor(private readonly cacheService: DashboardCacheService) {}

  async handle(event: TaskCreatedEvent): Promise<void> {
    await this.cacheService.invalidate(event.projectId);
  }
}

@EventsHandler(TaskMovedEvent)
export class TaskMovedProjector implements IEventHandler<TaskMovedEvent> {
  constructor(private readonly cacheService: DashboardCacheService) {}

  async handle(event: TaskMovedEvent): Promise<void> {
    await this.cacheService.invalidate(event.projectId);
  }
}

@EventsHandler(TaskUpdatedEvent)
export class TaskUpdatedProjector implements IEventHandler<TaskUpdatedEvent> {
  constructor(private readonly cacheService: DashboardCacheService) {}

  async handle(event: TaskUpdatedEvent): Promise<void> {
    await this.cacheService.invalidate(event.projectId);
  }
}

@EventsHandler(TaskDeletedEvent)
export class TaskDeletedProjector implements IEventHandler<TaskDeletedEvent> {
  constructor(private readonly cacheService: DashboardCacheService) {}

  async handle(event: TaskDeletedEvent): Promise<void> {
    await this.cacheService.invalidate(event.projectId);
  }
}
