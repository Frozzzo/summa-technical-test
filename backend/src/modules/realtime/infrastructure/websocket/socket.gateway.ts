import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

export interface TaskMovedPayload {
  taskId: string;
  projectId: string;
  fromStatus: string;
  toStatus: string;
  position: number;
  updatedAt: Date;
}

export interface TaskUpdatedPayload {
  taskId: string;
  projectId: string;
  changes: Record<string, unknown>;
  updatedAt: Date;
}

export interface TaskCreatedPayload {
  task: {
    id: string;
    projectId: string;
    title: string;
    description: string | null;
    status: string;
    priority: string;
    assigneeId: string | null;
    dueDate: Date | null;
    position: number;
  };
}

export interface TaskDeletedPayload {
  taskId: string;
  projectId: string;
}

@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
  namespace: '/',
})
export class SocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(SocketGateway.name);

  afterInit() {
    this.logger.log('WebSocket Gateway initialized');
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-project')
  handleJoinProject(
    @ConnectedSocket() client: Socket,
    @MessageBody() projectId: string,
  ) {
    const room = `project:${projectId}`;
    client.join(room);
    this.logger.log(`Client ${client.id} joined room ${room}`);
    return { event: 'joined', data: { projectId, room } };
  }

  @SubscribeMessage('leave-project')
  handleLeaveProject(
    @ConnectedSocket() client: Socket,
    @MessageBody() projectId: string,
  ) {
    const room = `project:${projectId}`;
    client.leave(room);
    this.logger.log(`Client ${client.id} left room ${room}`);
    return { event: 'left', data: { projectId, room } };
  }

  broadcastTaskMoved(payload: TaskMovedPayload) {
    const room = `project:${payload.projectId}`;
    this.server.to(room).emit('task-moved', payload);
    this.logger.debug(`Broadcast task-moved to room ${room}`);
  }

  broadcastTaskUpdated(payload: TaskUpdatedPayload) {
    const room = `project:${payload.projectId}`;
    this.server.to(room).emit('task-updated', payload);
    this.logger.debug(`Broadcast task-updated to room ${room}`);
  }

  broadcastTaskCreated(payload: TaskCreatedPayload) {
    const room = `project:${payload.task.projectId}`;
    this.server.to(room).emit('task-created', payload);
    this.logger.debug(`Broadcast task-created to room ${room}`);
  }

  broadcastTaskDeleted(payload: TaskDeletedPayload) {
    const room = `project:${payload.projectId}`;
    this.server.to(room).emit('task-deleted', payload);
    this.logger.debug(`Broadcast task-deleted to room ${room}`);
  }
}
