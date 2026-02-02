import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  IGetProjectUseCase,
  GetProjectInput,
} from '../ports/input/get-project.use-case';
import { IProjectRepository, PROJECT_REPOSITORY } from '../ports/output/project-repository.port';
import { Project } from '../../domain/aggregates/project.aggregate';

/**
 * APPLICATION SERVICE: Get Project
 *
 * Implementa el Input Port IGetProjectUseCase.
 */
@Injectable()
export class GetProjectService implements IGetProjectUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
  ) {}

  async execute(input: GetProjectInput): Promise<Project> {
    const project = await this.projectRepository.findById(input.projectId);

    if (!project) {
      throw new NotFoundException(`Project ${input.projectId} not found`);
    }

    return project;
  }
}
