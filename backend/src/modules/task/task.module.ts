import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

// ============================================
// INFRASTRUCTURE LAYER - PRIMARY ADAPTERS
// (Driving Adapters - reciben requests del exterior)
// ============================================
import { TaskController } from './infrastructure/http/task.controller';

// ============================================
// INFRASTRUCTURE LAYER - SECONDARY ADAPTERS
// (Driven Adapters - implementan los output ports)
// ============================================
import { PrismaTaskRepository } from './infrastructure/adapters/prisma-task.repository';

// ============================================
// APPLICATION LAYER - PORTS
// ============================================
import {
  // Output Ports (lo que la aplicación necesita)
  TASK_REPOSITORY,
  // Input Ports (lo que la aplicación ofrece)
  CREATE_TASK_USE_CASE,
  MOVE_TASK_USE_CASE,
  GET_TASKS_USE_CASE,
} from './application/ports';

// ============================================
// APPLICATION LAYER - SERVICES (Use Case Implementations)
// ============================================
import {
  CreateTaskService,
  MoveTaskService,
  GetTasksService,
} from './application/services';

// ============================================
// APPLICATION LAYER - CQRS HANDLERS
// (Alternativa a services para operaciones simples)
// ============================================
import {
  CreateTaskHandler,
  UpdateTaskHandler,
  DeleteTaskHandler,
  MoveTaskHandler,
  GetTaskHandler,
  ListTasksHandler,
} from './application';

// Other modules
import { ProjectModule } from '../project/project.module';

/**
 * TASK MODULE - Hexagonal Architecture Wiring
 *
 * Este módulo conecta las tres capas:
 *
 * 1. DOMAIN LAYER (núcleo)
 *    - Task Aggregate, Value Objects, Domain Events
 *    - Sin dependencias externas
 *
 * 2. APPLICATION LAYER (casos de uso)
 *    - Input Ports: ICreateTaskUseCase, IMoveTaskUseCase, etc.
 *    - Output Ports: ITaskRepository, IEventPublisher
 *    - Services: CreateTaskService, MoveTaskService, etc.
 *
 * 3. INFRASTRUCTURE LAYER (adaptadores)
 *    - Primary: TaskController (HTTP)
 *    - Secondary: PrismaTaskRepository (Persistence)
 */
const CommandHandlers = [
  CreateTaskHandler,
  UpdateTaskHandler,
  DeleteTaskHandler,
  MoveTaskHandler,
];

const QueryHandlers = [GetTaskHandler, ListTasksHandler];

@Module({
  imports: [CqrsModule, ProjectModule],
  controllers: [TaskController],
  providers: [
    // ========================================
    // OUTPUT PORTS → SECONDARY ADAPTERS
    // ========================================
    // La aplicación pide ITaskRepository,
    // se le da PrismaTaskRepository
    {
      provide: TASK_REPOSITORY,
      useClass: PrismaTaskRepository,
    },

    // ========================================
    // INPUT PORTS → APPLICATION SERVICES
    // ========================================
    // El controller pide ICreateTaskUseCase,
    // se le da CreateTaskService
    {
      provide: CREATE_TASK_USE_CASE,
      useClass: CreateTaskService,
    },
    {
      provide: MOVE_TASK_USE_CASE,
      useClass: MoveTaskService,
    },
    {
      provide: GET_TASKS_USE_CASE,
      useClass: GetTasksService,
    },

    // ========================================
    // CQRS HANDLERS
    // (para queries y commands adicionales)
    // ========================================
    ...CommandHandlers,
    ...QueryHandlers,
  ],
  exports: [TASK_REPOSITORY],
})
export class TaskModule {}
