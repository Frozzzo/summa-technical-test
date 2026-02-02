import { Task } from '../../../domain/aggregates/task.aggregate';

/**
 * Output Port: Define el contrato que debe cumplir cualquier
 * implementación de persistencia de tareas.
 *
 * Este es el "puerto de salida" - el dominio define QUÉ necesita,
 * pero no CÓMO se implementa (eso lo hace el adaptador)
 */
export interface ITaskRepository {
  /**
   * Guarda una tarea (crear o actualizar)
   */
  save(task: Task): Promise<void>;

  /**
   * Busca una tarea por su ID
   */
  findById(id: string): Promise<Task | null>;

  /**
   * Busca todas las tareas de un proyecto
   */
  findByProjectId(projectId: string): Promise<Task[]>;

  /**
   * Busca tareas por estado dentro de un proyecto
   */
  findByStatus(projectId: string, status: string): Promise<Task[]>;

  /**
   * Elimina una tarea
   */
  delete(id: string): Promise<void>;

  /**
   * Verifica si existe una tarea
   */
  exists(id: string): Promise<boolean>;

  /**
   * Obtiene la posición máxima de las tareas en un estado
   */
  getMaxPosition(projectId: string, status: string): Promise<number>;
}

export const TASK_REPOSITORY = Symbol('TASK_REPOSITORY');
