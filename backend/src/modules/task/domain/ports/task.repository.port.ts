/**
 * NOTA: Este archivo re-exporta el puerto desde application/ports
 * para mantener compatibilidad con imports existentes.
 *
 * La definición canónica está en:
 * src/modules/task/application/ports/output/task-repository.port.ts
 *
 * En arquitectura hexagonal, los ports pertenecen a la capa de aplicación,
 * no al dominio. El dominio solo contiene:
 * - Aggregates
 * - Entities
 * - Value Objects
 * - Domain Events
 * - Domain Services
 */
export { ITaskRepository, TASK_REPOSITORY } from '../../application/ports/output/task-repository.port';
