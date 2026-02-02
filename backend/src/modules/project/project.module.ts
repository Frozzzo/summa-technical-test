import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { ProjectController } from './infrastructure/http/project.controller';
import { PrismaProjectRepository } from './infrastructure/adapters/prisma-project.repository';

// Ports (Interfaces)
import {
  PROJECT_REPOSITORY,
  CREATE_PROJECT_USE_CASE,
  UPDATE_PROJECT_USE_CASE,
  DELETE_PROJECT_USE_CASE,
  GET_PROJECT_USE_CASE,
  LIST_PROJECTS_USE_CASE,
} from './application/ports';

// Application Services (Implementaciones de Use Cases)
import {
  CreateProjectService,
  UpdateProjectService,
  DeleteProjectService,
  GetProjectService,
  ListProjectsService,
} from './application/services';

// CQRS Handlers (para compatibilidad con CommandBus/QueryBus)
import {
  CreateProjectHandler,
  UpdateProjectHandler,
  DeleteProjectHandler,
  GetProjectHandler,
  ListProjectsHandler,
} from './application';

/**
 * PROJECT MODULE - Configuración de Inyección de Dependencias
 *
 * Este módulo implementa el patrón de Arquitectura Hexagonal (Ports & Adapters):
 *
 * PORTS (Interfaces):
 * ├── Input Ports (Use Cases): Definen qué puede hacer la aplicación
 * │   ├── ICreateProjectUseCase
 * │   ├── IUpdateProjectUseCase
 * │   ├── IDeleteProjectUseCase
 * │   ├── IGetProjectUseCase
 * │   └── IListProjectsUseCase
 * │
 * └── Output Ports: Definen qué necesita la aplicación del exterior
 *     └── IProjectRepository
 *
 * ADAPTERS (Implementaciones):
 * ├── Primary Adapters (Driving): Reciben requests del exterior
 * │   └── ProjectController (HTTP)
 * │
 * └── Secondary Adapters (Driven): Implementan dependencias externas
 *     └── PrismaProjectRepository (PostgreSQL)
 *
 * El wiring conecta:
 * - Input Ports → Application Services
 * - Output Ports → Infrastructure Adapters
 */

const CommandHandlers = [
  CreateProjectHandler,
  UpdateProjectHandler,
  DeleteProjectHandler,
];

const QueryHandlers = [GetProjectHandler, ListProjectsHandler];

@Module({
  imports: [CqrsModule],
  controllers: [
    // PRIMARY ADAPTER: Recibe requests HTTP
    ProjectController,
  ],
  providers: [
    // ═══════════════════════════════════════════════════════════════
    // OUTPUT PORTS → SECONDARY ADAPTERS (Driven Adapters)
    // ═══════════════════════════════════════════════════════════════
    // El repositorio es un Output Port: define qué necesita la aplicación
    // para persistir datos. PrismaProjectRepository es el adapter que
    // implementa ese puerto usando Prisma/PostgreSQL.
    {
      provide: PROJECT_REPOSITORY,
      useClass: PrismaProjectRepository,
    },

    // ═══════════════════════════════════════════════════════════════
    // INPUT PORTS → APPLICATION SERVICES
    // ═══════════════════════════════════════════════════════════════
    // Los Use Cases son Input Ports: definen las operaciones disponibles.
    // Los Application Services implementan esos Use Cases.
    {
      provide: CREATE_PROJECT_USE_CASE,
      useClass: CreateProjectService,
    },
    {
      provide: UPDATE_PROJECT_USE_CASE,
      useClass: UpdateProjectService,
    },
    {
      provide: DELETE_PROJECT_USE_CASE,
      useClass: DeleteProjectService,
    },
    {
      provide: GET_PROJECT_USE_CASE,
      useClass: GetProjectService,
    },
    {
      provide: LIST_PROJECTS_USE_CASE,
      useClass: ListProjectsService,
    },

    // ═══════════════════════════════════════════════════════════════
    // CQRS HANDLERS (Complementario)
    // ═══════════════════════════════════════════════════════════════
    // Los handlers de CQRS se mantienen para compatibilidad con
    // CommandBus y QueryBus de NestJS.
    ...CommandHandlers,
    ...QueryHandlers,
  ],
  exports: [PROJECT_REPOSITORY],
})
export class ProjectModule {}
