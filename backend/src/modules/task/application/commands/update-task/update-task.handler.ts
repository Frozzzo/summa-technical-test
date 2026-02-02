import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { UpdateTaskCommand } from './update-task.command';
import { Task, TASK_REPOSITORY, ITaskRepository } from '../../../domain';

@CommandHandler(UpdateTaskCommand)
export class UpdateTaskHandler implements ICommandHandler<UpdateTaskCommand> {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: ITaskRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: UpdateTaskCommand): Promise<Task> {
    const task = await this.taskRepository.findById(command.id);

    if (!task) {
      throw new NotFoundException(`Task with id ${command.id} not found`);
    }

    task.update({
      title: command.title,
      description: command.description,
      priority: command.priority,
      assigneeId: command.assigneeId,
      dueDate: command.dueDate,
    });

    await this.taskRepository.save(task);

    task.domainEvents.forEach((event) => {
      this.eventBus.publish(event);
    });
    task.clearDomainEvents();

    return task;
  }
}
