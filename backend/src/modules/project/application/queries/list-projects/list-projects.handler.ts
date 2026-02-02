import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { ListProjectsQuery } from './list-projects.query';
import { Project, PROJECT_REPOSITORY, IProjectRepository } from '../../../domain';

@QueryHandler(ListProjectsQuery)
export class ListProjectsHandler implements IQueryHandler<ListProjectsQuery> {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
  ) {}

  async execute(query: ListProjectsQuery): Promise<Project[]> {
    return this.projectRepository.findAll({
      ownerId: query.ownerId,
      status: query.status,
    });
  }
}
