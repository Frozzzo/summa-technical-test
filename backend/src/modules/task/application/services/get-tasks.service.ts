import { Injectable, Inject } from '@nestjs/common';
import { Task } from '../../domain/aggregates/task.aggregate';
import {
  IGetTasksUseCase,
  GetTasksInput,
  TASK_REPOSITORY,
  ITaskRepository,
} from '../ports';

/**
 * Application Service: Implementa el caso de uso "Obtener Tareas"
 */
@Injectable()
export class GetTasksService implements IGetTasksUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: ITaskRepository,
  ) {}

  async execute(input: GetTasksInput): Promise<Task[]> {
    return this.taskRepository.findByProjectId(input.projectId);
  }
}
