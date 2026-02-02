import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { CreateTaskCommand } from './create-task.command';
import { Task, TASK_REPOSITORY, ITaskRepository } from '../../../domain';
import { PROJECT_REPOSITORY, IProjectRepository } from '../../../../project/domain';
import { TaskStatusEnum } from '../../../domain/value-objects';

@CommandHandler(CreateTaskCommand)
export class CreateTaskHandler implements ICommandHandler<CreateTaskCommand> {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: ITaskRepository,
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CreateTaskCommand): Promise<Task> {
    const projectExists = await this.projectRepository.exists(command.projectId);

    if (!projectExists) {
      throw new NotFoundException(`Project with id ${command.projectId} not found`);
    }

    const maxPosition = await this.taskRepository.getMaxPosition(
      command.projectId,
      TaskStatusEnum.TODO,
    );

    const task = Task.create({
      projectId: command.projectId,
      title: command.title,
      description: command.description,
      priority: command.priority,
      assigneeId: command.assigneeId,
      dueDate: command.dueDate,
      position: maxPosition + 1,
    });

    await this.taskRepository.save(task);

    task.domainEvents.forEach((event) => {
      this.eventBus.publish(event);
    });
    task.clearDomainEvents();

    return task;
  }
}
