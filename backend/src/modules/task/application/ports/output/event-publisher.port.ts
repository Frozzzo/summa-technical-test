import { DomainEvent } from '@core/domain';

/**
 * Output Port: Define el contrato para publicar eventos de dominio
 *
 * El dominio/aplicación usa esta interfaz para publicar eventos,
 * sin saber si van a un event bus, message queue, etc.
 */
export interface IEventPublisher {
  publish(event: DomainEvent): Promise<void>;
  publishAll(events: DomainEvent[]): Promise<void>;
}

export const EVENT_PUBLISHER = Symbol('EVENT_PUBLISHER');
