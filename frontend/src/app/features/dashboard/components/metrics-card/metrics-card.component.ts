import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-metrics-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm transition-colors">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ title }}</p>
          <p class="mt-2 text-3xl font-bold" [ngClass]="valueColorClass">
            {{ formattedValue }}
          </p>
          @if (subtitle) {
            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">{{ subtitle }}</p>
          }
        </div>
        <div
          class="flex items-center justify-center w-12 h-12 rounded-lg"
          [ngClass]="iconBgClass"
        >
          <ng-content select="[icon]"></ng-content>
        </div>
      </div>
    </div>
  `,
})
export class MetricsCardComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) value!: number;
  @Input() subtitle?: string;
  @Input() suffix?: string;
  @Input() variant: 'default' | 'success' | 'warning' | 'danger' = 'default';

  get formattedValue(): string {
    if (this.suffix === '%') {
      return `${this.value.toFixed(1)}%`;
    }
    return this.value.toLocaleString();
  }

  get valueColorClass(): string {
    const classes = {
      default: 'text-gray-900 dark:text-white',
      success: 'text-green-600 dark:text-green-400',
      warning: 'text-yellow-600 dark:text-yellow-400',
      danger: 'text-red-600 dark:text-red-400',
    };
    return classes[this.variant];
  }

  get iconBgClass(): string {
    const classes = {
      default: 'bg-gray-100 dark:bg-gray-700',
      success: 'bg-green-100 dark:bg-green-900/30',
      warning: 'bg-yellow-100 dark:bg-yellow-900/30',
      danger: 'bg-red-100 dark:bg-red-900/30',
    };
    return classes[this.variant];
  }
}
