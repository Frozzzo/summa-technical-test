import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { DeleteProjectCommand } from './delete-project.command';
import { PROJECT_REPOSITORY, IProjectRepository } from '../../../domain';

@CommandHandler(DeleteProjectCommand)
export class DeleteProjectHandler implements ICommandHandler<DeleteProjectCommand> {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
  ) {}

  async execute(command: DeleteProjectCommand): Promise<void> {
    const exists = await this.projectRepository.exists(command.id);

    if (!exists) {
      throw new NotFoundException(`Project with id ${command.id} not found`);
    }

    await this.projectRepository.delete(command.id);
  }
}
