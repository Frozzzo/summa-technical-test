import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { UpdateProjectCommand } from './update-project.command';
import { Project, PROJECT_REPOSITORY, IProjectRepository } from '../../../domain';

@CommandHandler(UpdateProjectCommand)
export class UpdateProjectHandler implements ICommandHandler<UpdateProjectCommand> {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: UpdateProjectCommand): Promise<Project> {
    const project = await this.projectRepository.findById(command.id);

    if (!project) {
      throw new NotFoundException(`Project with id ${command.id} not found`);
    }

    project.update({
      name: command.name,
      description: command.description,
    });

    await this.projectRepository.save(project);

    project.domainEvents.forEach((event) => {
      this.eventBus.publish(event);
    });
    project.clearDomainEvents();

    return project;
  }
}
