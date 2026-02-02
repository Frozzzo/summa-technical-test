import { Project } from '../../../domain/aggregates/project.aggregate';

/**
 * Output Port: Define el contrato que debe cumplir cualquier
 * implementación de persistencia de proyectos.
 */
export interface IProjectRepository {
  save(project: Project): Promise<void>;
  findById(id: string): Promise<Project | null>;
  findAll(filters?: { ownerId?: string; status?: string }): Promise<Project[]>;
  delete(id: string): Promise<void>;
  exists(id: string): Promise<boolean>;
}

export const PROJECT_REPOSITORY = Symbol('PROJECT_REPOSITORY');
