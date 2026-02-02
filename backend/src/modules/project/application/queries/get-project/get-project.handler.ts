import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { GetProjectQuery } from './get-project.query';
import { Project, PROJECT_REPOSITORY, IProjectRepository } from '../../../domain';

@QueryHandler(GetProjectQuery)
export class GetProjectHandler implements IQueryHandler<GetProjectQuery> {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
  ) {}

  async execute(query: GetProjectQuery): Promise<Project> {
    const project = await this.projectRepository.findById(query.id);

    if (!project) {
      throw new NotFoundException(`Project with id ${query.id} not found`);
    }

    return project;
  }
}
