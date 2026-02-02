import { AggregateRoot } from '@core/domain';
import { TaskTitle, TaskStatus, TaskStatusEnum, TaskPriority, TaskPriorityEnum } from '../value-objects';
import { TaskCreatedEvent, TaskMovedEvent, TaskUpdatedEvent } from '../events';

export interface TaskProps {
  projectId: string;
  title: TaskTitle;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  dueDate: Date | null;
  position: number;
  createdAt: Date;
  updatedAt: Date;
}

export class Task extends AggregateRoot<TaskProps> {
  private constructor(props: TaskProps, id?: string) {
    super(props, id);
  }

  get projectId(): string {
    return this.props.projectId;
  }

  get title(): string {
    return this.props.title.value;
  }

  get description(): string | null {
    return this.props.description;
  }

  get status(): TaskStatusEnum {
    return this.props.status.value;
  }

  get priority(): TaskPriorityEnum {
    return this.props.priority.value;
  }

  get assigneeId(): string | null {
    return this.props.assigneeId;
  }

  get dueDate(): Date | null {
    return this.props.dueDate;
  }

  get position(): number {
    return this.props.position;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  get isOverdue(): boolean {
    if (!this.props.dueDate) return false;
    if (this.props.status.value === TaskStatusEnum.DONE) return false;
    return new Date() > this.props.dueDate;
  }

  public static create(params: {
    projectId: string;
    title: string;
    description?: string | null;
    priority?: TaskPriorityEnum;
    assigneeId?: string | null;
    dueDate?: Date | null;
    position?: number;
  }): Task {
    const now = new Date();
    const task = new Task({
      projectId: params.projectId,
      title: TaskTitle.create(params.title),
      description: params.description ?? null,
      status: TaskStatus.todo(),
      priority: params.priority ? TaskPriority.create(params.priority) : TaskPriority.medium(),
      assigneeId: params.assigneeId ?? null,
      dueDate: params.dueDate ?? null,
      position: params.position ?? 0,
      createdAt: now,
      updatedAt: now,
    });

    task.apply(new TaskCreatedEvent(task.id, params.projectId, params.title, TaskStatusEnum.TODO));
    return task;
  }

  public static reconstitute(params: {
    id: string;
    projectId: string;
    title: string;
    description: string | null;
    status: TaskStatusEnum;
    priority: TaskPriorityEnum;
    assigneeId: string | null;
    dueDate: Date | null;
    position: number;
    createdAt: Date;
    updatedAt: Date;
  }): Task {
    return new Task(
      {
        projectId: params.projectId,
        title: TaskTitle.create(params.title),
        description: params.description,
        status: TaskStatus.create(params.status),
        priority: TaskPriority.create(params.priority),
        assigneeId: params.assigneeId,
        dueDate: params.dueDate,
        position: params.position,
        createdAt: params.createdAt,
        updatedAt: params.updatedAt,
      },
      params.id,
    );
  }

  public moveTo(newStatus: TaskStatusEnum, position?: number): void {
    const oldStatus = this.props.status.value;

    if (oldStatus === newStatus && position === undefined) {
      return;
    }

    this.props.status = TaskStatus.create(newStatus);
    if (position !== undefined) {
      this.props.position = position;
    }
    this.props.updatedAt = new Date();

    this.apply(new TaskMovedEvent(
      this.id,
      this.projectId,
      oldStatus,
      newStatus,
      this.props.position
    ));
  }

  public update(params: {
    title?: string;
    description?: string | null;
    priority?: TaskPriorityEnum;
    assigneeId?: string | null;
    dueDate?: Date | null;
  }): void {
    const changes: Record<string, unknown> = {};

    if (params.title !== undefined && params.title !== this.title) {
      this.props.title = TaskTitle.create(params.title);
      changes.title = params.title;
    }

    if (params.description !== undefined && params.description !== this.description) {
      this.props.description = params.description;
      changes.description = params.description;
    }

    if (params.priority !== undefined && params.priority !== this.priority) {
      this.props.priority = TaskPriority.create(params.priority);
      changes.priority = params.priority;
    }

    if (params.assigneeId !== undefined && params.assigneeId !== this.assigneeId) {
      this.props.assigneeId = params.assigneeId;
      changes.assigneeId = params.assigneeId;
    }

    if (params.dueDate !== undefined) {
      const currentDueDate = this.props.dueDate?.toISOString();
      const newDueDate = params.dueDate?.toISOString();
      if (currentDueDate !== newDueDate) {
        this.props.dueDate = params.dueDate;
        changes.dueDate = params.dueDate;
      }
    }

    if (Object.keys(changes).length > 0) {
      this.props.updatedAt = new Date();
      this.apply(new TaskUpdatedEvent(this.id, this.projectId, changes));
    }
  }

  public updatePosition(position: number): void {
    if (this.props.position !== position) {
      this.props.position = position;
      this.props.updatedAt = new Date();
    }
  }

  public toPrimitives() {
    return {
      id: this.id,
      projectId: this.projectId,
      title: this.title,
      description: this.description,
      status: this.status,
      priority: this.priority,
      assigneeId: this.assigneeId,
      dueDate: this.dueDate,
      position: this.position,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
