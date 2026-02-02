import { TaskPriorityEnum } from '../../../domain/value-objects';

export class CreateTaskCommand {
  constructor(
    public readonly projectId: string,
    public readonly title: string,
    public readonly description: string | null,
    public readonly priority: TaskPriorityEnum,
    public readonly assigneeId: string | null,
    public readonly dueDate: Date | null,
  ) {}
}
