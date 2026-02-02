import { Injectable, inject, signal, computed } from '@angular/core';
import { DashboardMetrics } from '../../../core/models';
import { ApiService } from '../../../core/services';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DashboardStore {
  private readonly api = inject(ApiService);

  // State
  private readonly _metrics = signal<DashboardMetrics | null>(null);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Selectors
  readonly metrics = this._metrics.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly hasData = computed(() => this._metrics() !== null);

  readonly totalTasks = computed(() => this._metrics()?.totalTasks ?? 0);
  readonly completionRate = computed(() => this._metrics()?.completionRate ?? 0);
  readonly overdueTasks = computed(() => this._metrics()?.overdueTasks ?? 0);

  async loadMetrics(projectId?: string): Promise<void> {
    this._loading.set(true);
    this._error.set(null);

    try {
      const metrics = await firstValueFrom(this.api.getDashboardMetrics(projectId));
      this._metrics.set(metrics);
    } catch (err) {
      this._error.set('Failed to load dashboard metrics');
      console.error(err);
    } finally {
      this._loading.set(false);
    }
  }

  refresh(projectId?: string): void {
    this.loadMetrics(projectId);
  }

  clearError(): void {
    this._error.set(null);
  }
}
