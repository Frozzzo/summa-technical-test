import { ValueObject } from '@core/domain';

export enum ProjectStatusEnum {
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
}

interface ProjectStatusProps {
  value: ProjectStatusEnum;
}

export class ProjectStatus extends ValueObject<ProjectStatusProps> {
  private constructor(props: ProjectStatusProps) {
    super(props);
  }

  get value(): ProjectStatusEnum {
    return this.props.value;
  }

  get isActive(): boolean {
    return this.props.value === ProjectStatusEnum.ACTIVE;
  }

  get isArchived(): boolean {
    return this.props.value === ProjectStatusEnum.ARCHIVED;
  }

  public static create(status: ProjectStatusEnum): ProjectStatus {
    if (!Object.values(ProjectStatusEnum).includes(status)) {
      throw new Error(`Invalid project status: ${status}`);
    }
    return new ProjectStatus({ value: status });
  }

  public static active(): ProjectStatus {
    return new ProjectStatus({ value: ProjectStatusEnum.ACTIVE });
  }

  public static archived(): ProjectStatus {
    return new ProjectStatus({ value: ProjectStatusEnum.ARCHIVED });
  }
}
