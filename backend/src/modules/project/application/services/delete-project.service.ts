import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  IDeleteProjectUseCase,
  DeleteProjectInput,
} from '../ports/input/delete-project.use-case';
import { IProjectRepository, PROJECT_REPOSITORY } from '../ports/output/project-repository.port';

/**
 * APPLICATION SERVICE: Delete Project
 *
 * Implementa el Input Port IDeleteProjectUseCase.
 */
@Injectable()
export class DeleteProjectService implements IDeleteProjectUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
  ) {}

  async execute(input: DeleteProjectInput): Promise<void> {
    const exists = await this.projectRepository.exists(input.projectId);

    if (!exists) {
      throw new NotFoundException(`Project ${input.projectId} not found`);
    }

    await this.projectRepository.delete(input.projectId);
  }
}
