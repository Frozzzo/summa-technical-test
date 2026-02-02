import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { SocketGateway } from './infrastructure/websocket/socket.gateway';
import {
  TaskMovedRealtimeHandler,
  TaskUpdatedRealtimeHandler,
  TaskDeletedRealtimeHandler,
} from './infrastructure/websocket/realtime-event.handler';

const EventHandlers = [
  TaskMovedRealtimeHandler,
  TaskUpdatedRealtimeHandler,
  TaskDeletedRealtimeHandler,
];

@Module({
  imports: [CqrsModule],
  providers: [SocketGateway, ...EventHandlers],
  exports: [SocketGateway],
})
export class RealtimeModule {}
