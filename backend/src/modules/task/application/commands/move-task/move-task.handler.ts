import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { MoveTaskCommand } from './move-task.command';
import { Task, TASK_REPOSITORY, ITaskRepository } from '../../../domain';

@CommandHandler(MoveTaskCommand)
export class MoveTaskHandler implements ICommandHandler<MoveTaskCommand> {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: ITaskRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: MoveTaskCommand): Promise<Task> {
    const task = await this.taskRepository.findById(command.id);

    if (!task) {
      throw new NotFoundException(`Task with id ${command.id} not found`);
    }

    let position = command.position;

    if (position === undefined) {
      position = await this.taskRepository.getMaxPosition(
        task.projectId,
        command.status,
      ) + 1;
    }

    task.moveTo(command.status, position);

    await this.taskRepository.save(task);

    task.domainEvents.forEach((event) => {
      this.eventBus.publish(event);
    });
    task.clearDomainEvents();

    return task;
  }
}
