import { Injectable, inject, signal, computed } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable, Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Task } from '../models';

export interface TaskMovedPayload {
  taskId: string;
  projectId: string;
  fromStatus: string;
  toStatus: string;
  position: number;
  updatedAt: Date;
}

export interface TaskUpdatedPayload {
  taskId: string;
  projectId: string;
  changes: Record<string, unknown>;
  updatedAt: Date;
}

export interface TaskCreatedPayload {
  task: Task;
}

export interface TaskDeletedPayload {
  taskId: string;
  projectId: string;
}

@Injectable({
  providedIn: 'root',
})
export class SocketService {
  private socket: Socket | null = null;
  private currentProjectId = signal<string | null>(null);

  private taskMovedSubject = new Subject<TaskMovedPayload>();
  private taskUpdatedSubject = new Subject<TaskUpdatedPayload>();
  private taskCreatedSubject = new Subject<TaskCreatedPayload>();
  private taskDeletedSubject = new Subject<TaskDeletedPayload>();

  readonly isConnected = signal(false);
  readonly connectedProject = computed(() => this.currentProjectId());

  readonly taskMoved$ = this.taskMovedSubject.asObservable();
  readonly taskUpdated$ = this.taskUpdatedSubject.asObservable();
  readonly taskCreated$ = this.taskCreatedSubject.asObservable();
  readonly taskDeleted$ = this.taskDeletedSubject.asObservable();

  connect(): void {
    if (this.socket?.connected) return;

    this.socket = io(environment.wsUrl, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
      this.isConnected.set(true);
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
      this.isConnected.set(false);
    });

    this.socket.on('task-moved', (payload: TaskMovedPayload) => {
      this.taskMovedSubject.next(payload);
    });

    this.socket.on('task-updated', (payload: TaskUpdatedPayload) => {
      this.taskUpdatedSubject.next(payload);
    });

    this.socket.on('task-created', (payload: TaskCreatedPayload) => {
      this.taskCreatedSubject.next(payload);
    });

    this.socket.on('task-deleted', (payload: TaskDeletedPayload) => {
      this.taskDeletedSubject.next(payload);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected.set(false);
      this.currentProjectId.set(null);
    }
  }

  joinProject(projectId: string): void {
    if (!this.socket?.connected) {
      this.connect();
    }

    if (this.currentProjectId() === projectId) return;

    if (this.currentProjectId()) {
      this.leaveProject(this.currentProjectId()!);
    }

    this.socket?.emit('join-project', projectId);
    this.currentProjectId.set(projectId);
    console.log(`Joined project room: ${projectId}`);
  }

  leaveProject(projectId: string): void {
    this.socket?.emit('leave-project', projectId);
    if (this.currentProjectId() === projectId) {
      this.currentProjectId.set(null);
    }
    console.log(`Left project room: ${projectId}`);
  }
}
