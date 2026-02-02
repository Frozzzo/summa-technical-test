import { ValueObject } from '@core/domain';

export enum TaskPriorityEnum {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

interface TaskPriorityProps {
  value: TaskPriorityEnum;
}

export class TaskPriority extends ValueObject<TaskPriorityProps> {
  private constructor(props: TaskPriorityProps) {
    super(props);
  }

  get value(): TaskPriorityEnum {
    return this.props.value;
  }

  public static create(priority: TaskPriorityEnum): TaskPriority {
    if (!Object.values(TaskPriorityEnum).includes(priority)) {
      throw new Error(`Invalid task priority: ${priority}`);
    }
    return new TaskPriority({ value: priority });
  }

  public static low(): TaskPriority {
    return new TaskPriority({ value: TaskPriorityEnum.LOW });
  }

  public static medium(): TaskPriority {
    return new TaskPriority({ value: TaskPriorityEnum.MEDIUM });
  }

  public static high(): TaskPriority {
    return new TaskPriority({ value: TaskPriorityEnum.HIGH });
  }

  public static urgent(): TaskPriority {
    return new TaskPriority({ value: TaskPriorityEnum.URGENT });
  }
}
