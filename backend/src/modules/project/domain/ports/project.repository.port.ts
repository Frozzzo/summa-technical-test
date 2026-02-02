/**
 * NOTA: Este archivo re-exporta el puerto desde application/ports
 * para mantener compatibilidad con imports existentes.
 *
 * La definición canónica está en:
 * src/modules/project/application/ports/output/project-repository.port.ts
 *
 * En arquitectura hexagonal, los ports pertenecen a la capa de aplicación,
 * no al dominio. El dominio solo contiene:
 * - Aggregates
 * - Entities
 * - Value Objects
 * - Domain Events
 * - Domain Services
 */
export { IProjectRepository, PROJECT_REPOSITORY } from '../../application/ports/output/project-repository.port';
