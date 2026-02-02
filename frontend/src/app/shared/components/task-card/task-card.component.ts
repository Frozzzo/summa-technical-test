import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../../core/models';
import { PriorityBadgeComponent } from '../priority-badge/priority-badge.component';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule, PriorityBadgeComponent],
  template: `
    <div
      class="task-card bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 p-4 shadow-sm hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-gray-900/30 transition-all cursor-grab active:cursor-grabbing"
    >
      <div class="flex items-start justify-between gap-2">
        <h4 class="text-sm font-medium text-gray-900 dark:text-gray-100 flex-1">{{ task.title }}</h4>
        <button
          class="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
          (click)="onMenuClick($event)"
        >
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
          </svg>
        </button>
      </div>

      @if (task.description) {
        <p class="mt-2 text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
          {{ task.description }}
        </p>
      }

      <div class="mt-3 flex items-center justify-between">
        <app-priority-badge [priority]="task.priority" />

        @if (task.dueDate) {
          <span
            class="text-xs"
            [ngClass]="isOverdue ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'"
          >
            {{ formatDate(task.dueDate) }}
          </span>
        }
      </div>
    </div>
  `,
  styles: [`
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `],
})
export class TaskCardComponent {
  @Input({ required: true }) task!: Task;
  @Output() menuClick = new EventEmitter<Task>();

  get isOverdue(): boolean {
    if (!this.task.dueDate || this.task.status === 'DONE') return false;
    return new Date(this.task.dueDate) < new Date();
  }

  formatDate(date: Date | string): string {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  onMenuClick(event: Event): void {
    event.stopPropagation();
    this.menuClick.emit(this.task);
  }
}
