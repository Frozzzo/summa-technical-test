import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { ListTasksQuery } from './list-tasks.query';
import { Task, TASK_REPOSITORY, ITaskRepository } from '../../../domain';

@QueryHandler(ListTasksQuery)
export class ListTasksHandler implements IQueryHandler<ListTasksQuery> {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: ITaskRepository,
  ) {}

  async execute(query: ListTasksQuery): Promise<Task[]> {
    return this.taskRepository.findByProjectId(query.projectId);
  }
}
