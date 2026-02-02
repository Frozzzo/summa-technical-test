import { Component, OnInit, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardStore } from '../state/dashboard.store';
import { MetricsCardComponent } from '../components/metrics-card/metrics-card.component';
import { TranslationService } from '../../../core/services';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MetricsCardComponent],
  template: `
    <div class="p-6 bg-gray-50 dark:bg-gray-900 min-h-full transition-colors">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ t.t('dashboard.title') }}</h1>
        <p class="text-gray-500 dark:text-gray-400">{{ t.t('dashboard.subtitle') }}</p>
      </div>

      @if (store.loading()) {
        <div class="flex items-center justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      } @else if (store.error()) {
        <div class="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4 text-red-700 dark:text-red-400">
          {{ store.error() }}
          <button class="ml-2 underline" (click)="store.clearError()">{{ t.t('common.dismiss') }}</button>
        </div>
      } @else {
        @if (metrics(); as m) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <app-metrics-card
              [title]="t.t('dashboard.totalProjects')"
              [value]="m.totalProjects"
            >
              <svg icon class="w-6 h-6 text-gray-600 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
            </app-metrics-card>

            <app-metrics-card
              [title]="t.t('dashboard.totalTasks')"
              [value]="m.totalTasks"
            >
              <svg icon class="w-6 h-6 text-gray-600 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </app-metrics-card>

            <app-metrics-card
              [title]="t.t('dashboard.completionRate')"
              [value]="m.completionRate"
              suffix="%"
              variant="success"
            >
              <svg icon class="w-6 h-6 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </app-metrics-card>

            <app-metrics-card
              [title]="t.t('dashboard.overdueTasks')"
              [value]="m.overdueTasks"
              [variant]="m.overdueTasks > 0 ? 'danger' : 'default'"
            >
              <svg icon class="w-6 h-6" [ngClass]="m.overdueTasks > 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-300'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </app-metrics-card>
          </div>

          <!-- Tasks by Status -->
          <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">{{ t.t('dashboard.tasksByStatus') }}</h2>
            <div class="grid grid-cols-4 gap-4">
              <div class="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <p class="text-2xl font-bold text-gray-600 dark:text-gray-300">{{ m.tasksByStatus.todo }}</p>
                <p class="text-sm text-gray-500 dark:text-gray-400">{{ t.t('board.todo') }}</p>
              </div>
              <div class="text-center p-4 bg-primary-50 dark:bg-primary-900/30 rounded-lg">
                <p class="text-2xl font-bold text-primary-600 dark:text-primary-400">{{ m.tasksByStatus.inProgress }}</p>
                <p class="text-sm text-gray-500 dark:text-gray-400">{{ t.t('board.inProgress') }}</p>
              </div>
              <div class="text-center p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
                <p class="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{{ m.tasksByStatus.review }}</p>
                <p class="text-sm text-gray-500 dark:text-gray-400">{{ t.t('board.review') }}</p>
              </div>
              <div class="text-center p-4 bg-green-50 dark:bg-green-900/30 rounded-lg">
                <p class="text-2xl font-bold text-green-600 dark:text-green-400">{{ m.tasksByStatus.done }}</p>
                <p class="text-sm text-gray-500 dark:text-gray-400">{{ t.t('board.done') }}</p>
              </div>
            </div>
          </div>

          <p class="mt-4 text-xs text-gray-400 dark:text-gray-500">
            {{ t.t('dashboard.lastUpdated') }}: {{ m.generatedAt | date:'medium' }}
          </p>
        }
      }
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  readonly store = inject(DashboardStore);
  readonly t = inject(TranslationService);

  readonly metrics = computed(() => this.store.metrics());

  ngOnInit(): void {
    this.store.loadMetrics();
  }
}
