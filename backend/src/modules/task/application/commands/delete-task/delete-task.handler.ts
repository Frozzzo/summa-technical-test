import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { DeleteTaskCommand } from './delete-task.command';
import { TASK_REPOSITORY, ITaskRepository, TaskDeletedEvent } from '../../../domain';

@CommandHandler(DeleteTaskCommand)
export class DeleteTaskHandler implements ICommandHandler<DeleteTaskCommand> {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: ITaskRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: DeleteTaskCommand): Promise<void> {
    const task = await this.taskRepository.findById(command.id);

    if (!task) {
      throw new NotFoundException(`Task with id ${command.id} not found`);
    }

    await this.taskRepository.delete(command.id);

    this.eventBus.publish(new TaskDeletedEvent(command.id, task.projectId));
  }
}
