import { AggregateRoot } from '@core/domain';
import { ProjectName, ProjectStatus, ProjectStatusEnum } from '../value-objects';
import { ProjectCreatedEvent, ProjectUpdatedEvent } from '../events';

export interface ProjectProps {
  name: ProjectName;
  description: string | null;
  status: ProjectStatus;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Project extends AggregateRoot<ProjectProps> {
  private constructor(props: ProjectProps, id?: string) {
    super(props, id);
  }

  get name(): string {
    return this.props.name.value;
  }

  get description(): string | null {
    return this.props.description;
  }

  get status(): ProjectStatusEnum {
    return this.props.status.value;
  }

  get ownerId(): string {
    return this.props.ownerId;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  get isActive(): boolean {
    return this.props.status.isActive;
  }

  public static create(params: {
    name: string;
    description?: string | null;
    ownerId: string;
  }): Project {
    const now = new Date();
    const project = new Project({
      name: ProjectName.create(params.name),
      description: params.description ?? null,
      status: ProjectStatus.active(),
      ownerId: params.ownerId,
      createdAt: now,
      updatedAt: now,
    });

    project.apply(new ProjectCreatedEvent(project.id, params.name, params.ownerId));
    return project;
  }

  public static reconstitute(params: {
    id: string;
    name: string;
    description: string | null;
    status: ProjectStatusEnum;
    ownerId: string;
    createdAt: Date;
    updatedAt: Date;
  }): Project {
    return new Project(
      {
        name: ProjectName.create(params.name),
        description: params.description,
        status: ProjectStatus.create(params.status),
        ownerId: params.ownerId,
        createdAt: params.createdAt,
        updatedAt: params.updatedAt,
      },
      params.id,
    );
  }

  public update(params: { name?: string; description?: string | null }): void {
    const changes: Record<string, unknown> = {};

    if (params.name !== undefined && params.name !== this.name) {
      this.props.name = ProjectName.create(params.name);
      changes.name = params.name;
    }

    if (params.description !== undefined && params.description !== this.description) {
      this.props.description = params.description;
      changes.description = params.description;
    }

    if (Object.keys(changes).length > 0) {
      this.props.updatedAt = new Date();
      this.apply(new ProjectUpdatedEvent(this.id, changes));
    }
  }

  public archive(): void {
    if (this.props.status.isArchived) {
      throw new Error('Project is already archived');
    }
    this.props.status = ProjectStatus.archived();
    this.props.updatedAt = new Date();
    this.apply(new ProjectUpdatedEvent(this.id, { status: ProjectStatusEnum.ARCHIVED }));
  }

  public activate(): void {
    if (this.props.status.isActive) {
      throw new Error('Project is already active');
    }
    this.props.status = ProjectStatus.active();
    this.props.updatedAt = new Date();
    this.apply(new ProjectUpdatedEvent(this.id, { status: ProjectStatusEnum.ACTIVE }));
  }

  public toPrimitives() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      status: this.status,
      ownerId: this.ownerId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
