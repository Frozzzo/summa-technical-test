import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import { Task } from '../../domain/aggregates/task.aggregate';
import { TaskStatusEnum } from '../../domain/value-objects';
import {
  ICreateTaskUseCase,
  CreateTaskInput,
  TASK_REPOSITORY,
  ITaskRepository,
} from '../ports';
import { IProjectRepository, PROJECT_REPOSITORY } from '../../../project/application/ports';

/**
 * Application Service: Implementa el caso de uso "Crear Tarea"
 *
 * Este servicio:
 * - Implementa el Input Port (ICreateTaskUseCase)
 * - Usa Output Ports (ITaskRepository, IProjectRepository)
 * - Orquesta la lógica de aplicación
 * - NO contiene lógica de dominio (eso está en el Aggregate)
 */
@Injectable()
export class CreateTaskService implements ICreateTaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: ITaskRepository,
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(input: CreateTaskInput): Promise<Task> {
    // 1. Validar que el proyecto existe (regla de aplicación)
    const projectExists = await this.projectRepository.exists(input.projectId);
    if (!projectExists) {
      throw new NotFoundException(`Project with id ${input.projectId} not found`);
    }

    // 2. Obtener la siguiente posición disponible
    const maxPosition = await this.taskRepository.getMaxPosition(
      input.projectId,
      TaskStatusEnum.TODO,
    );

    // 3. Crear el aggregate (lógica de dominio)
    const task = Task.create({
      projectId: input.projectId,
      title: input.title,
      description: input.description,
      priority: input.priority,
      assigneeId: input.assigneeId,
      dueDate: input.dueDate,
      position: maxPosition + 1,
    });

    // 4. Persistir (a través del output port)
    await this.taskRepository.save(task);

    // 5. Publicar eventos de dominio
    task.domainEvents.forEach((event) => {
      this.eventBus.publish(event);
    });
    task.clearDomainEvents();

    return task;
  }
}
