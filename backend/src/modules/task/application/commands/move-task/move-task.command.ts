import { TaskStatusEnum } from '../../../domain/value-objects';

export class MoveTaskCommand {
  constructor(
    public readonly id: string,
    public readonly status: TaskStatusEnum,
    public readonly position?: number,
  ) {}
}
