import { Injectable, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Task, TaskStatus, CreateTaskRequest, MoveTaskRequest } from '../../../core/models';
import { ApiService, SocketService } from '../../../core/services';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BoardStore {
  private readonly api = inject(ApiService);
  private readonly socket = inject(SocketService);

  // State
  private readonly _tasks = signal<Task[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _currentProjectId = signal<string | null>(null);

  // Selectors
  readonly tasks = this._tasks.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly currentProjectId = this._currentProjectId.asReadonly();

  readonly tasksByStatus = computed(() => {
    const tasks = this._tasks();
    return {
      TODO: tasks.filter(t => t.status === 'TODO').sort((a, b) => a.position - b.position),
      IN_PROGRESS: tasks.filter(t => t.status === 'IN_PROGRESS').sort((a, b) => a.position - b.position),
      REVIEW: tasks.filter(t => t.status === 'REVIEW').sort((a, b) => a.position - b.position),
      DONE: tasks.filter(t => t.status === 'DONE').sort((a, b) => a.position - b.position),
    };
  });

  readonly taskCount = computed(() => this._tasks().length);

  constructor() {
    this.subscribeToRealtimeEvents();
  }

  private subscribeToRealtimeEvents(): void {
    this.socket.taskMoved$.subscribe((payload) => {
      this.handleTaskMoved(payload.taskId, payload.toStatus as TaskStatus, payload.position);
    });

    this.socket.taskCreated$.subscribe((payload) => {
      const currentTasks = this._tasks();
      if (!currentTasks.find(t => t.id === payload.task.id)) {
        this._tasks.set([...currentTasks, payload.task]);
      }
    });

    this.socket.taskDeleted$.subscribe((payload) => {
      this._tasks.update(tasks => tasks.filter(t => t.id !== payload.taskId));
    });

    this.socket.taskUpdated$.subscribe((payload) => {
      this._tasks.update(tasks =>
        tasks.map(t =>
          t.id === payload.taskId ? { ...t, ...payload.changes } : t
        )
      );
    });
  }

  private handleTaskMoved(taskId: string, newStatus: TaskStatus, position: number): void {
    this._tasks.update(tasks =>
      tasks.map(t =>
        t.id === taskId ? { ...t, status: newStatus, position } : t
      )
    );
  }

  async loadTasks(projectId: string): Promise<void> {
    this._loading.set(true);
    this._error.set(null);
    this._currentProjectId.set(projectId);

    try {
      const tasks = await firstValueFrom(this.api.getTasks(projectId));
      this._tasks.set(tasks);
      this.socket.joinProject(projectId);
    } catch (err) {
      this._error.set('Failed to load tasks');
      console.error(err);
    } finally {
      this._loading.set(false);
    }
  }

  async createTask(data: CreateTaskRequest): Promise<Task | null> {
    const projectId = this._currentProjectId();
    if (!projectId) return null;

    try {
      const task = await firstValueFrom(this.api.createTask(projectId, data));
      this._tasks.update(tasks => [...tasks, task]);
      return task;
    } catch (err) {
      this._error.set('Failed to create task');
      console.error(err);
      return null;
    }
  }

  async moveTask(taskId: string, data: MoveTaskRequest): Promise<void> {
    // Optimistic update
    const previousTasks = this._tasks();
    this.handleTaskMoved(taskId, data.status, data.position ?? 0);

    try {
      await firstValueFrom(this.api.moveTask(taskId, data));
    } catch (err) {
      // Rollback on error
      this._tasks.set(previousTasks);
      this._error.set('Failed to move task');
      console.error(err);
    }
  }

  async deleteTask(taskId: string): Promise<void> {
    const previousTasks = this._tasks();
    this._tasks.update(tasks => tasks.filter(t => t.id !== taskId));

    try {
      await firstValueFrom(this.api.deleteTask(taskId));
    } catch (err) {
      this._tasks.set(previousTasks);
      this._error.set('Failed to delete task');
      console.error(err);
    }
  }

  clearError(): void {
    this._error.set(null);
  }

  cleanup(): void {
    const projectId = this._currentProjectId();
    if (projectId) {
      this.socket.leaveProject(projectId);
    }
    this._tasks.set([]);
    this._currentProjectId.set(null);
  }
}
