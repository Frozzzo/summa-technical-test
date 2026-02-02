import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import {
  IUpdateProjectUseCase,
  UpdateProjectInput,
} from '../ports/input/update-project.use-case';
import { IProjectRepository, PROJECT_REPOSITORY } from '../ports/output/project-repository.port';
import { Project } from '../../domain/aggregates/project.aggregate';

/**
 * APPLICATION SERVICE: Update Project
 *
 * Implementa el Input Port IUpdateProjectUseCase.
 */
@Injectable()
export class UpdateProjectService implements IUpdateProjectUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(input: UpdateProjectInput): Promise<Project> {
    const project = await this.projectRepository.findById(input.projectId);

    if (!project) {
      throw new NotFoundException(`Project ${input.projectId} not found`);
    }

    // Delega la actualización al Aggregate
    project.update({
      name: input.name,
      description: input.description,
    });

    await this.projectRepository.save(project);

    // Publica los eventos de dominio
    project.domainEvents.forEach((event) => {
      this.eventBus.publish(event);
    });
    project.clearDomainEvents();

    return project;
  }
}
