import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { GetTaskQuery } from './get-task.query';
import { Task, TASK_REPOSITORY, ITaskRepository } from '../../../domain';

@QueryHandler(GetTaskQuery)
export class GetTaskHandler implements IQueryHandler<GetTaskQuery> {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: ITaskRepository,
  ) {}

  async execute(query: GetTaskQuery): Promise<Task> {
    const task = await this.taskRepository.findById(query.id);

    if (!task) {
      throw new NotFoundException(`Task with id ${query.id} not found`);
    }

    return task;
  }
}
