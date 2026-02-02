/**
 * APPLICATION LAYER
 *
 * La capa de aplicación orquesta los casos de uso.
 * Contiene:
 * - Ports: Interfaces de entrada (Use Cases) y salida (Repository interfaces)
 * - Services: Implementaciones de los Use Cases
 * - Commands/Queries: Objetos para CQRS (complementario a los Use Cases)
 */
export * from './ports';
export * from './services';
export * from './commands';
export * from './queries';
