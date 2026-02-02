import { ValueObject } from '@core/domain';

interface TaskTitleProps {
  value: string;
}

export class TaskTitle extends ValueObject<TaskTitleProps> {
  private static readonly MAX_LENGTH = 200;
  private static readonly MIN_LENGTH = 1;

  private constructor(props: TaskTitleProps) {
    super(props);
  }

  get value(): string {
    return this.props.value;
  }

  public static create(title: string): TaskTitle {
    if (!title || title.trim().length < this.MIN_LENGTH) {
      throw new Error(`Task title must be at least ${this.MIN_LENGTH} character(s)`);
    }
    if (title.length > this.MAX_LENGTH) {
      throw new Error(`Task title must not exceed ${this.MAX_LENGTH} characters`);
    }
    return new TaskTitle({ value: title.trim() });
  }
}
