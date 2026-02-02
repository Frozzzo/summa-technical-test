import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateProjectCommand } from './create-project.command';
import { Project, PROJECT_REPOSITORY, IProjectRepository } from '../../../domain';

@CommandHandler(CreateProjectCommand)
export class CreateProjectHandler implements ICommandHandler<CreateProjectCommand> {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CreateProjectCommand): Promise<Project> {
    const project = Project.create({
      name: command.name,
      description: command.description,
      ownerId: command.ownerId,
    });

    await this.projectRepository.save(project);

    project.domainEvents.forEach((event) => {
      this.eventBus.publish(event);
    });
    project.clearDomainEvents();

    return project;
  }
}
