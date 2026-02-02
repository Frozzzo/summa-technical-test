/**
 * INPUT PORT: Delete Project Use Case
 *
 * Define el contrato para eliminar un proyecto.
 */
export interface DeleteProjectInput {
  projectId: string;
}

export interface IDeleteProjectUseCase {
  execute(input: DeleteProjectInput): Promise<void>;
}

export const DELETE_PROJECT_USE_CASE = Symbol('DELETE_PROJECT_USE_CASE');
