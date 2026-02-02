import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { SocketGateway } from './socket.gateway';
import {
  TaskCreatedEvent,
  TaskMovedEvent,
  TaskUpdatedEvent,
  TaskDeletedEvent,
} from '../../../task/domain/events';

@EventsHandler(TaskMovedEvent)
export class TaskMovedRealtimeHandler implements IEventHandler<TaskMovedEvent> {
  constructor(private readonly socketGateway: SocketGateway) {}

  handle(event: TaskMovedEvent): void {
    this.socketGateway.broadcastTaskMoved({
      taskId: event.taskId,
      projectId: event.projectId,
      fromStatus: event.fromStatus,
      toStatus: event.toStatus,
      position: event.position,
      updatedAt: event.occurredOn,
    });
  }
}

@EventsHandler(TaskUpdatedEvent)
export class TaskUpdatedRealtimeHandler implements IEventHandler<TaskUpdatedEvent> {
  constructor(private readonly socketGateway: SocketGateway) {}

  handle(event: TaskUpdatedEvent): void {
    this.socketGateway.broadcastTaskUpdated({
      taskId: event.taskId,
      projectId: event.projectId,
      changes: event.changes,
      updatedAt: event.occurredOn,
    });
  }
}

@EventsHandler(TaskDeletedEvent)
export class TaskDeletedRealtimeHandler implements IEventHandler<TaskDeletedEvent> {
  constructor(private readonly socketGateway: SocketGateway) {}

  handle(event: TaskDeletedEvent): void {
    this.socketGateway.broadcastTaskDeleted({
      taskId: event.taskId,
      projectId: event.projectId,
    });
  }
}
