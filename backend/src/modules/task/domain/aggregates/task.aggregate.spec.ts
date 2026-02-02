import { Task } from './task.aggregate';
import { TaskStatusEnum, TaskPriorityEnum } from '../value-objects';
import { TaskCreatedEvent, TaskMovedEvent, TaskUpdatedEvent } from '../events';

describe('Task Aggregate', () => {
  describe('create', () => {
    it('should create a task with default values', () => {
      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
      });

      expect(task.id).toBeDefined();
      expect(task.projectId).toBe('project-123');
      expect(task.title).toBe('Test Task');
      expect(task.status).toBe(TaskStatusEnum.TODO);
      expect(task.priority).toBe(TaskPriorityEnum.MEDIUM);
      expect(task.description).toBeNull();
      expect(task.assigneeId).toBeNull();
      expect(task.dueDate).toBeNull();
    });

    it('should create a task with custom values', () => {
      const dueDate = new Date('2024-12-31');
      const task = Task.create({
        projectId: 'project-123',
        title: 'Custom Task',
        description: 'Task description',
        priority: TaskPriorityEnum.HIGH,
        assigneeId: 'user-456',
        dueDate,
      });

      expect(task.title).toBe('Custom Task');
      expect(task.description).toBe('Task description');
      expect(task.priority).toBe(TaskPriorityEnum.HIGH);
      expect(task.assigneeId).toBe('user-456');
      expect(task.dueDate).toEqual(dueDate);
    });

    it('should emit TaskCreatedEvent', () => {
      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
      });

      const events = task.domainEvents;
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(TaskCreatedEvent);
      expect((events[0] as TaskCreatedEvent).projectId).toBe('project-123');
    });

    it('should throw error for empty title', () => {
      expect(() =>
        Task.create({
          projectId: 'project-123',
          title: '',
        }),
      ).toThrow();
    });

    it('should throw error for title exceeding max length', () => {
      const longTitle = 'a'.repeat(201);
      expect(() =>
        Task.create({
          projectId: 'project-123',
          title: longTitle,
        }),
      ).toThrow();
    });
  });

  describe('moveTo', () => {
    it('should move task to new status', () => {
      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
      });
      task.clearDomainEvents();

      task.moveTo(TaskStatusEnum.IN_PROGRESS, 0);

      expect(task.status).toBe(TaskStatusEnum.IN_PROGRESS);
    });

    it('should emit TaskMovedEvent', () => {
      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
      });
      task.clearDomainEvents();

      task.moveTo(TaskStatusEnum.IN_PROGRESS, 1);

      const events = task.domainEvents;
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(TaskMovedEvent);

      const movedEvent = events[0] as TaskMovedEvent;
      expect(movedEvent.fromStatus).toBe(TaskStatusEnum.TODO);
      expect(movedEvent.toStatus).toBe(TaskStatusEnum.IN_PROGRESS);
      expect(movedEvent.position).toBe(1);
    });

    it('should update position when moving', () => {
      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
      });

      task.moveTo(TaskStatusEnum.DONE, 5);

      expect(task.position).toBe(5);
    });

    it('should not emit event when status is the same and no position change', () => {
      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
      });
      task.clearDomainEvents();

      task.moveTo(TaskStatusEnum.TODO);

      expect(task.domainEvents).toHaveLength(0);
    });
  });

  describe('update', () => {
    it('should update task title', () => {
      const task = Task.create({
        projectId: 'project-123',
        title: 'Original Title',
      });
      task.clearDomainEvents();

      task.update({ title: 'Updated Title' });

      expect(task.title).toBe('Updated Title');
    });

    it('should update task description', () => {
      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
      });
      task.clearDomainEvents();

      task.update({ description: 'New description' });

      expect(task.description).toBe('New description');
    });

    it('should update task priority', () => {
      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
      });
      task.clearDomainEvents();

      task.update({ priority: TaskPriorityEnum.URGENT });

      expect(task.priority).toBe(TaskPriorityEnum.URGENT);
    });

    it('should emit TaskUpdatedEvent with changes', () => {
      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
      });
      task.clearDomainEvents();

      task.update({ title: 'New Title', priority: TaskPriorityEnum.HIGH });

      const events = task.domainEvents;
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(TaskUpdatedEvent);

      const updatedEvent = events[0] as TaskUpdatedEvent;
      expect(updatedEvent.changes).toEqual({
        title: 'New Title',
        priority: TaskPriorityEnum.HIGH,
      });
    });

    it('should not emit event when no changes', () => {
      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
      });
      task.clearDomainEvents();

      task.update({ title: 'Test Task' }); // Same title

      expect(task.domainEvents).toHaveLength(0);
    });
  });

  describe('isOverdue', () => {
    it('should return false when no due date', () => {
      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
      });

      expect(task.isOverdue).toBe(false);
    });

    it('should return false when task is done', () => {
      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
        dueDate: new Date('2020-01-01'), // Past date
      });
      task.moveTo(TaskStatusEnum.DONE);

      expect(task.isOverdue).toBe(false);
    });

    it('should return true when due date is in the past', () => {
      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
        dueDate: new Date('2020-01-01'),
      });

      expect(task.isOverdue).toBe(true);
    });

    it('should return false when due date is in the future', () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);

      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
        dueDate: futureDate,
      });

      expect(task.isOverdue).toBe(false);
    });
  });

  describe('toPrimitives', () => {
    it('should return primitive representation', () => {
      const dueDate = new Date('2024-12-31');
      const task = Task.create({
        projectId: 'project-123',
        title: 'Test Task',
        description: 'Description',
        priority: TaskPriorityEnum.HIGH,
        assigneeId: 'user-456',
        dueDate,
      });

      const primitives = task.toPrimitives();

      expect(primitives).toEqual({
        id: task.id,
        projectId: 'project-123',
        title: 'Test Task',
        description: 'Description',
        status: TaskStatusEnum.TODO,
        priority: TaskPriorityEnum.HIGH,
        assigneeId: 'user-456',
        dueDate,
        position: 0,
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });
    });
  });
});
