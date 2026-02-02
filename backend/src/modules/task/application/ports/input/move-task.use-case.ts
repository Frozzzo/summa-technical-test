import { Task } from '../../../domain/aggregates/task.aggregate';
import { TaskStatusEnum } from '../../../domain/value-objects';

/**
 * Input Port: Define el contrato para mover una tarea
 */
export interface MoveTaskInput {
  taskId: string;
  status: TaskStatusEnum;
  position?: number;
}

export interface IMoveTaskUseCase {
  execute(input: MoveTaskInput): Promise<Task>;
}

export const MOVE_TASK_USE_CASE = Symbol('MOVE_TASK_USE_CASE');
