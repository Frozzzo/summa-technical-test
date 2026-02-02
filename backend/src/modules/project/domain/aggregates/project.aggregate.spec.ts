import { Project } from './project.aggregate';
import { ProjectStatusEnum } from '../value-objects';
import { ProjectCreatedEvent, ProjectUpdatedEvent } from '../events';

describe('Project Aggregate', () => {
  describe('create', () => {
    it('should create a project with required values', () => {
      const project = Project.create({
        name: 'Test Project',
        ownerId: 'owner-123',
      });

      expect(project.id).toBeDefined();
      expect(project.name).toBe('Test Project');
      expect(project.ownerId).toBe('owner-123');
      expect(project.status).toBe(ProjectStatusEnum.ACTIVE);
      expect(project.description).toBeNull();
    });

    it('should create a project with description', () => {
      const project = Project.create({
        name: 'Test Project',
        description: 'Project description',
        ownerId: 'owner-123',
      });

      expect(project.description).toBe('Project description');
    });

    it('should emit ProjectCreatedEvent', () => {
      const project = Project.create({
        name: 'Test Project',
        ownerId: 'owner-123',
      });

      const events = project.domainEvents;
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(ProjectCreatedEvent);
      expect((events[0] as ProjectCreatedEvent).name).toBe('Test Project');
    });

    it('should throw error for empty name', () => {
      expect(() =>
        Project.create({
          name: '',
          ownerId: 'owner-123',
        }),
      ).toThrow();
    });

    it('should throw error for name exceeding max length', () => {
      const longName = 'a'.repeat(101);
      expect(() =>
        Project.create({
          name: longName,
          ownerId: 'owner-123',
        }),
      ).toThrow();
    });
  });

  describe('update', () => {
    it('should update project name', () => {
      const project = Project.create({
        name: 'Original Name',
        ownerId: 'owner-123',
      });
      project.clearDomainEvents();

      project.update({ name: 'Updated Name' });

      expect(project.name).toBe('Updated Name');
    });

    it('should update project description', () => {
      const project = Project.create({
        name: 'Test Project',
        ownerId: 'owner-123',
      });
      project.clearDomainEvents();

      project.update({ description: 'New description' });

      expect(project.description).toBe('New description');
    });

    it('should emit ProjectUpdatedEvent with changes', () => {
      const project = Project.create({
        name: 'Test Project',
        ownerId: 'owner-123',
      });
      project.clearDomainEvents();

      project.update({ name: 'New Name' });

      const events = project.domainEvents;
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(ProjectUpdatedEvent);
      expect((events[0] as ProjectUpdatedEvent).changes).toEqual({
        name: 'New Name',
      });
    });

    it('should not emit event when no changes', () => {
      const project = Project.create({
        name: 'Test Project',
        ownerId: 'owner-123',
      });
      project.clearDomainEvents();

      project.update({ name: 'Test Project' }); // Same name

      expect(project.domainEvents).toHaveLength(0);
    });
  });

  describe('archive', () => {
    it('should archive an active project', () => {
      const project = Project.create({
        name: 'Test Project',
        ownerId: 'owner-123',
      });
      project.clearDomainEvents();

      project.archive();

      expect(project.status).toBe(ProjectStatusEnum.ARCHIVED);
      expect(project.isActive).toBe(false);
    });

    it('should throw error when archiving already archived project', () => {
      const project = Project.create({
        name: 'Test Project',
        ownerId: 'owner-123',
      });
      project.archive();

      expect(() => project.archive()).toThrow('Project is already archived');
    });

    it('should emit ProjectUpdatedEvent when archiving', () => {
      const project = Project.create({
        name: 'Test Project',
        ownerId: 'owner-123',
      });
      project.clearDomainEvents();

      project.archive();

      const events = project.domainEvents;
      expect(events).toHaveLength(1);
      expect((events[0] as ProjectUpdatedEvent).changes).toEqual({
        status: ProjectStatusEnum.ARCHIVED,
      });
    });
  });

  describe('activate', () => {
    it('should activate an archived project', () => {
      const project = Project.create({
        name: 'Test Project',
        ownerId: 'owner-123',
      });
      project.archive();
      project.clearDomainEvents();

      project.activate();

      expect(project.status).toBe(ProjectStatusEnum.ACTIVE);
      expect(project.isActive).toBe(true);
    });

    it('should throw error when activating already active project', () => {
      const project = Project.create({
        name: 'Test Project',
        ownerId: 'owner-123',
      });

      expect(() => project.activate()).toThrow('Project is already active');
    });
  });

  describe('toPrimitives', () => {
    it('should return primitive representation', () => {
      const project = Project.create({
        name: 'Test Project',
        description: 'Description',
        ownerId: 'owner-123',
      });

      const primitives = project.toPrimitives();

      expect(primitives).toEqual({
        id: project.id,
        name: 'Test Project',
        description: 'Description',
        status: ProjectStatusEnum.ACTIVE,
        ownerId: 'owner-123',
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });
    });
  });
});
