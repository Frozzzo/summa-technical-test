import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskPriority } from '../../../core/models';
import { TranslationService } from '../../../core/services';

@Component({
  selector: 'app-priority-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
      [ngClass]="priorityClasses"
    >
      {{ priorityLabel }}
    </span>
  `,
})
export class PriorityBadgeComponent {
  readonly t = inject(TranslationService);

  @Input({ required: true }) priority!: TaskPriority;

  get priorityClasses(): string {
    const classes: Record<TaskPriority, string> = {
      LOW: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300',
      MEDIUM: 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300',
      HIGH: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300',
      URGENT: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300',
    };
    return classes[this.priority];
  }

  get priorityLabel(): string {
    const labels: Record<TaskPriority, string> = {
      LOW: this.t.t('task.priorityLow'),
      MEDIUM: this.t.t('task.priorityMedium'),
      HIGH: this.t.t('task.priorityHigh'),
      URGENT: this.t.t('task.priorityUrgent'),
    };
    return labels[this.priority];
  }
}
