import { ValueObject } from '@core/domain';

export enum TaskStatusEnum {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  REVIEW = 'REVIEW',
  DONE = 'DONE',
}

interface TaskStatusProps {
  value: TaskStatusEnum;
}

export class TaskStatus extends ValueObject<TaskStatusProps> {
  private constructor(props: TaskStatusProps) {
    super(props);
  }

  get value(): TaskStatusEnum {
    return this.props.value;
  }

  public static create(status: TaskStatusEnum): TaskStatus {
    if (!Object.values(TaskStatusEnum).includes(status)) {
      throw new Error(`Invalid task status: ${status}`);
    }
    return new TaskStatus({ value: status });
  }

  public static todo(): TaskStatus {
    return new TaskStatus({ value: TaskStatusEnum.TODO });
  }

  public static inProgress(): TaskStatus {
    return new TaskStatus({ value: TaskStatusEnum.IN_PROGRESS });
  }

  public static review(): TaskStatus {
    return new TaskStatus({ value: TaskStatusEnum.REVIEW });
  }

  public static done(): TaskStatus {
    return new TaskStatus({ value: TaskStatusEnum.DONE });
  }
}
