import { Project } from '../../../domain/aggregates/project.aggregate';

/**
 * INPUT PORT: List Projects Use Case
 *
 * Define el contrato para listar proyectos con filtros opcionales.
 */
export interface ListProjectsInput {
  ownerId?: string;
  status?: string;
}

export interface IListProjectsUseCase {
  execute(input: ListProjectsInput): Promise<Project[]>;
}

export const LIST_PROJECTS_USE_CASE = Symbol('LIST_PROJECTS_USE_CASE');
