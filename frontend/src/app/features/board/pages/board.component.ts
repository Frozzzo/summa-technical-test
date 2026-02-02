import { Component, OnInit, OnDestroy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Task, TaskStatus } from '../../../core/models';
import { BoardStore } from '../state/board.store';
import { ProjectsStore } from '../../projects/state/projects.store';
import { BoardColumnComponent } from '../components/board-column/board-column.component';
import { TaskDialogComponent, TaskDialogData, TaskDialogResult } from '../components/task-dialog/task-dialog.component';
import { TranslationService } from '../../../core/services';

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    BoardColumnComponent,
  ],
  template: `
    <div class="h-full flex flex-col bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 transition-colors">
      <!-- Header -->
      <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
        <div class="flex items-center justify-between max-w-7xl mx-auto">
          <div>
            @if (projectsStore.selectedProject(); as project) {
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
                  <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                  </svg>
                </div>
                <div>
                  <h1 class="text-xl font-bold text-gray-900 dark:text-white">{{ project.name }}</h1>
                  @if (project.description) {
                    <p class="text-sm text-gray-500 dark:text-gray-400">{{ project.description }}</p>
                  }
                </div>
              </div>
            }
          </div>
          <button
            mat-raised-button
            color="primary"
            (click)="openCreateTaskDialog()"
          >
            <mat-icon>add</mat-icon>
            {{ t.t('board.addTask') }}
          </button>
        </div>
      </div>

      <!-- Board -->
      @if (boardStore.loading()) {
        <div class="flex-1 flex items-center justify-center">
          <div class="relative">
            <div class="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 dark:border-primary-800 border-t-primary-600 dark:border-t-primary-400"></div>
            <div class="absolute inset-0 flex items-center justify-center">
              <div class="w-6 h-6 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      } @else {
        <div class="flex-1 overflow-x-auto p-6">
          <div class="flex gap-6 h-full min-w-max">
            @for (column of columns(); track column.status) {
              <div class="w-80 flex-shrink-0">
                <app-board-column
                  [status]="column.status"
                  [title]="column.title"
                  [tasks]="boardStore.tasksByStatus()[column.status]"
                  [connectedTo]="allStatuses"
                  (taskDropped)="onTaskDropped($event, column.status)"
                  (taskMenuClick)="onTaskMenuClick($event)"
                />
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }
  `],
})
export class BoardComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  readonly boardStore = inject(BoardStore);
  readonly projectsStore = inject(ProjectsStore);
  readonly t = inject(TranslationService);

  readonly columns = computed(() => [
    { status: 'TODO' as TaskStatus, title: this.t.t('board.todo') },
    { status: 'IN_PROGRESS' as TaskStatus, title: this.t.t('board.inProgress') },
    { status: 'REVIEW' as TaskStatus, title: this.t.t('board.review') },
    { status: 'DONE' as TaskStatus, title: this.t.t('board.done') },
  ]);

  readonly allStatuses: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'];

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const projectId = params['projectId'];
      if (projectId) {
        this.projectsStore.loadProject(projectId);
        this.boardStore.loadTasks(projectId);
      }
    });
  }

  ngOnDestroy(): void {
    this.boardStore.cleanup();
  }

  onTaskDropped(event: CdkDragDrop<Task[]>, targetStatus: TaskStatus): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      const task = event.previousContainer.data[event.previousIndex];
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );

      this.boardStore.moveTask(task.id, {
        status: targetStatus,
        position: event.currentIndex,
      });
    }
  }

  openCreateTaskDialog(): void {
    const dialogRef = this.dialog.open(TaskDialogComponent, {
      width: '500px',
      data: { mode: 'create' } as TaskDialogData,
      panelClass: 'custom-dialog',
    });

    dialogRef.afterClosed().subscribe((result: TaskDialogResult | undefined) => {
      if (result) {
        this.boardStore.createTask({
          title: result.title,
          description: result.description ?? undefined,
          priority: result.priority,
          dueDate: result.dueDate?.toISOString(),
        });
      }
    });
  }

  onTaskMenuClick(task: Task): void {
    // TODO: Implement task menu (edit, delete)
    console.log('Task menu clicked:', task);
  }
}
