import { Task } from '../../../domain/aggregates/task.aggregate';

/**
 * Input Port: Define el contrato para obtener tareas
 */
export interface GetTasksInput {
  projectId: string;
}

export interface IGetTasksUseCase {
  execute(input: GetTasksInput): Promise<Task[]>;
}

export const GET_TASKS_USE_CASE = Symbol('GET_TASKS_USE_CASE');
