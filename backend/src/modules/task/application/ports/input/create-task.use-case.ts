import { Task } from '../../../domain/aggregates/task.aggregate';
import { TaskPriorityEnum } from '../../../domain/value-objects';

/**
 * Input Port: Define el contrato para crear una tarea
 * Esta interfaz es implementada por el Application Service
 * y usada por los adaptadores primarios (Controllers)
 */
export interface CreateTaskInput {
  projectId: string;
  title: string;
  description: string | null;
  priority: TaskPriorityEnum;
  assigneeId: string | null;
  dueDate: Date | null;
}

export interface ICreateTaskUseCase {
  execute(input: CreateTaskInput): Promise<Task>;
}

export const CREATE_TASK_USE_CASE = Symbol('CREATE_TASK_USE_CASE');
