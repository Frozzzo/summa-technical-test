import { Project } from '../../../domain/aggregates/project.aggregate';

/**
 * INPUT PORT: Update Project Use Case
 *
 * Define el contrato para actualizar un proyecto existente.
 */
export interface UpdateProjectInput {
  projectId: string;
  name?: string;
  description?: string;
}

export interface IUpdateProjectUseCase {
  execute(input: UpdateProjectInput): Promise<Project>;
}

export const UPDATE_PROJECT_USE_CASE = Symbol('UPDATE_PROJECT_USE_CASE');
