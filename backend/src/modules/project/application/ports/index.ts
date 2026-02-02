/**
 * APPLICATION PORTS
 *
 * En arquitectura hexagonal, los Ports son interfaces que definen
 * los puntos de entrada y salida de la aplicación:
 *
 * - Input Ports (Use Cases): Operaciones que el exterior puede ejecutar
 * - Output Ports: Operaciones que la aplicación necesita del exterior
 */
export * from './input';
export * from './output';
