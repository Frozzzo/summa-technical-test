import { Injectable, Inject } from '@nestjs/common';
import {
  IListProjectsUseCase,
  ListProjectsInput,
} from '../ports/input/list-projects.use-case';
import { IProjectRepository, PROJECT_REPOSITORY } from '../ports/output/project-repository.port';
import { Project } from '../../domain/aggregates/project.aggregate';

/**
 * APPLICATION SERVICE: List Projects
 *
 * Implementa el Input Port IListProjectsUseCase.
 */
@Injectable()
export class ListProjectsService implements IListProjectsUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
  ) {}

  async execute(input: ListProjectsInput): Promise<Project[]> {
    return this.projectRepository.findAll({
      ownerId: input.ownerId,
      status: input.status,
    });
  }
}
