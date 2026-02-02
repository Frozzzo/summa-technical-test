import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, CdkDropList, CdkDrag, CdkDragPreview, CdkDragPlaceholder } from '@angular/cdk/drag-drop';
import { Task, TaskStatus } from '../../../../core/models';
import { TaskCardComponent } from '../../../../shared/components/task-card/task-card.component';
import { TranslationService } from '../../../../core/services';

@Component({
  selector: 'app-board-column',
  standalone: true,
  imports: [CommonModule, CdkDropList, CdkDrag, CdkDragPreview, CdkDragPlaceholder, TaskCardComponent],
  template: `
    <div class="flex flex-col h-full bg-gray-50/80 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
      <!-- Column Header -->
      <div class="flex items-center justify-between px-4 py-3 bg-white/50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-700">
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full shadow-sm" [ngClass]="statusColorClass"></span>
          <h3 class="font-semibold text-gray-800 dark:text-gray-200">{{ title }}</h3>
          <span class="px-2 py-0.5 text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 rounded-full">
            {{ tasks.length }}
          </span>
        </div>
      </div>

      <!-- Tasks Container -->
      <div
        cdkDropList
        [cdkDropListData]="tasks"
        [id]="status"
        [cdkDropListConnectedTo]="connectedTo"
        (cdkDropListDropped)="onDrop($event)"
        class="flex-1 overflow-y-auto p-3 space-y-3 min-h-[200px]"
      >
        @for (task of tasks; track task.id) {
          <div cdkDrag [cdkDragData]="task" class="task-card">
            <app-task-card
              [task]="task"
              (menuClick)="onTaskMenuClick($event)"
            />
            <!-- Drag Preview -->
            <div *cdkDragPreview class="w-72">
              <app-task-card [task]="task" />
            </div>
            <!-- Placeholder -->
            <div *cdkDragPlaceholder class="task-placeholder rounded-xl h-24 border-2 border-dashed border-primary-300 dark:border-primary-600 bg-primary-50/50 dark:bg-primary-900/30"></div>
          </div>
        } @empty {
          <div class="flex flex-col items-center justify-center h-32 border-2 border-dashed border-gray-200 dark:border-gray-600 rounded-xl bg-white/50 dark:bg-gray-800/50">
            <svg class="w-8 h-8 text-gray-300 dark:text-gray-600 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p class="text-sm text-gray-400 dark:text-gray-500">{{ t.t('board.noTasks') }}</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }

    .task-placeholder {
      transition: transform 200ms cubic-bezier(0, 0, 0.2, 1);
    }
  `],
})
export class BoardColumnComponent {
  readonly t = inject(TranslationService);

  @Input({ required: true }) status!: TaskStatus;
  @Input({ required: true }) title!: string;
  @Input({ required: true }) tasks!: Task[];
  @Input() connectedTo: string[] = [];

  @Output() taskDropped = new EventEmitter<CdkDragDrop<Task[]>>();
  @Output() taskMenuClick = new EventEmitter<Task>();

  get statusColorClass(): string {
    const classes: Record<TaskStatus, string> = {
      TODO: 'bg-gray-400',
      IN_PROGRESS: 'bg-primary-500',
      REVIEW: 'bg-amber-500',
      DONE: 'bg-emerald-500',
    };
    return classes[this.status];
  }

  onDrop(event: CdkDragDrop<Task[]>): void {
    this.taskDropped.emit(event);
  }

  onTaskMenuClick(task: Task): void {
    this.taskMenuClick.emit(task);
  }
}
