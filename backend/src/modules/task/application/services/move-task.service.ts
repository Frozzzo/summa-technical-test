import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import { Task } from '../../domain/aggregates/task.aggregate';
import {
  IMoveTaskUseCase,
  MoveTaskInput,
  TASK_REPOSITORY,
  ITaskRepository,
} from '../ports';

/**
 * Application Service: Implementa el caso de uso "Mover Tarea"
 *
 * Este es el caso de uso crítico para la colaboración en tiempo real.
 * Cuando se ejecuta, dispara un TaskMovedEvent que:
 * 1. Invalida el cache del dashboard
 * 2. Notifica a todos los clientes conectados via WebSocket
 */
@Injectable()
export class MoveTaskService implements IMoveTaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: ITaskRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(input: MoveTaskInput): Promise<Task> {
    // 1. Obtener la tarea existente
    const task = await this.taskRepository.findById(input.taskId);
    if (!task) {
      throw new NotFoundException(`Task with id ${input.taskId} not found`);
    }

    // 2. Calcular posición si no se especificó
    let position = input.position;
    if (position === undefined) {
      position = await this.taskRepository.getMaxPosition(
        task.projectId,
        input.status,
      ) + 1;
    }

    // 3. Ejecutar la lógica de dominio (el aggregate genera el evento)
    task.moveTo(input.status, position);

    // 4. Persistir
    await this.taskRepository.save(task);

    // 5. Publicar eventos (esto dispara real-time + cache invalidation)
    task.domainEvents.forEach((event) => {
      this.eventBus.publish(event);
    });
    task.clearDomainEvents();

    return task;
  }
}
