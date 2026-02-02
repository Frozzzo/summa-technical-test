import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskStatus } from '../../../core/models';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
      [ngClass]="statusClasses"
    >
      {{ statusLabel }}
    </span>
  `,
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: TaskStatus;

  get statusClasses(): string {
    const classes: Record<TaskStatus, string> = {
      TODO: 'bg-gray-100 text-gray-800',
      IN_PROGRESS: 'bg-blue-100 text-blue-800',
      REVIEW: 'bg-yellow-100 text-yellow-800',
      DONE: 'bg-green-100 text-green-800',
    };
    return classes[this.status];
  }

  get statusLabel(): string {
    const labels: Record<TaskStatus, string> = {
      TODO: 'To Do',
      IN_PROGRESS: 'In Progress',
      REVIEW: 'Review',
      DONE: 'Done',
    };
    return labels[this.status];
  }
}
