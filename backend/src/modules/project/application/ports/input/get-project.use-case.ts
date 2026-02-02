import { Project } from '../../../domain/aggregates/project.aggregate';

/**
 * INPUT PORT: Get Project Use Case
 *
 * Define el contrato para obtener un proyecto por ID.
 */
export interface GetProjectInput {
  projectId: string;
}

export interface IGetProjectUseCase {
  execute(input: GetProjectInput): Promise<Project>;
}

export const GET_PROJECT_USE_CASE = Symbol('GET_PROJECT_USE_CASE');
