import { Project } from '../../../domain/aggregates/project.aggregate';

/**
 * INPUT PORT: Create Project Use Case
 *
 * En arquitectura hexagonal, los Input Ports definen las operaciones
 * que el mundo exterior puede realizar sobre nuestra aplicación.
 *
 * Este puerto define el contrato para crear un proyecto.
 * La implementación (Application Service) contendrá la lógica de orquestación.
 */
export interface CreateProjectInput {
  name: string;
  description: string | null;
  ownerId: string;
}

export interface ICreateProjectUseCase {
  execute(input: CreateProjectInput): Promise<Project>;
}

export const CREATE_PROJECT_USE_CASE = Symbol('CREATE_PROJECT_USE_CASE');
