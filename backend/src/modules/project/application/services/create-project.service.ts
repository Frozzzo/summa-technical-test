import { Injectable, Inject } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import {
  ICreateProjectUseCase,
  CreateProjectInput,
} from '../ports/input/create-project.use-case';
import { IProjectRepository, PROJECT_REPOSITORY } from '../ports/output/project-repository.port';
import { Project } from '../../domain/aggregates/project.aggregate';

/**
 * APPLICATION SERVICE: Create Project
 *
 * Implementa el Input Port ICreateProjectUseCase.
 *
 * Los Application Services son la implementación de los Use Cases.
 * Orquestan la lógica de aplicación pero NO contienen lógica de negocio.
 * La lógica de negocio vive en el dominio (Aggregates, Entities, Value Objects).
 *
 * Responsabilidades:
 * - Validar que los datos de entrada son correctos
 * - Orquestar llamadas al dominio
 * - Persistir a través del Output Port
 * - Publicar eventos de dominio
 */
@Injectable()
export class CreateProjectService implements ICreateProjectUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(input: CreateProjectInput): Promise<Project> {
    // Delega la creación al Aggregate (la lógica de negocio vive ahí)
    const project = Project.create({
      name: input.name,
      description: input.description,
      ownerId: input.ownerId,
    });

    // Persiste a través del Output Port
    await this.projectRepository.save(project);

    // Publica los eventos de dominio
    project.domainEvents.forEach((event) => {
      this.eventBus.publish(event);
    });
    project.clearDomainEvents();

    return project;
  }
}
