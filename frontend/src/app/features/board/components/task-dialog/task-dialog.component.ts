import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TaskPriority } from '../../../../core/models';
import { TranslationService } from '../../../../core/services';

export interface TaskDialogData {
  mode: 'create' | 'edit';
  task?: {
    title: string;
    description: string | null;
    priority: TaskPriority;
    dueDate: Date | null;
  };
}

export interface TaskDialogResult {
  title: string;
  description: string | null;
  priority: TaskPriority;
  dueDate: Date | null;
}

@Component({
  selector: 'app-task-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <div class="p-6 bg-white dark:bg-gray-800 transition-colors">
      <!-- Header -->
      <div class="flex items-center gap-3 mb-6">
        <div class="w-10 h-10 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/50 dark:to-primary-800/50 rounded-xl flex items-center justify-center">
          <mat-icon class="text-primary-600 dark:text-primary-400">{{ data.mode === 'create' ? 'add_task' : 'edit' }}</mat-icon>
        </div>
        <div>
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
            {{ data.mode === 'create' ? t.t('task.createTitle') : t.t('task.editTitle') }}
          </h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">{{ t.t('task.fillDetails') }}</p>
        </div>
      </div>

      <!-- Form -->
      <form [formGroup]="form" class="space-y-5">
        <!-- Title -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {{ t.t('task.title') }} <span class="text-red-500">*</span>
          </label>
          <input
            type="text"
            formControlName="title"
            [placeholder]="t.t('task.titlePlaceholder')"
            class="input-field"
            [class.border-red-300]="form.controls.title.touched && form.controls.title.invalid"
            [class.dark:border-red-600]="form.controls.title.touched && form.controls.title.invalid"
            [class.focus:border-red-500]="form.controls.title.touched && form.controls.title.invalid"
          />
          @if (form.controls.title.touched && form.controls.title.hasError('required')) {
            <p class="mt-1 text-sm text-red-500 dark:text-red-400">{{ t.t('task.titleRequired') }}</p>
          }
        </div>

        <!-- Description -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ t.t('task.description') }}</label>
          <textarea
            formControlName="description"
            rows="3"
            [placeholder]="t.t('task.descriptionPlaceholder')"
            class="textarea-field"
          ></textarea>
        </div>

        <!-- Priority -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ t.t('task.priority') }}</label>
          <div class="grid grid-cols-4 gap-2">
            @for (priority of priorities(); track priority.value) {
              <button
                type="button"
                (click)="form.controls.priority.setValue(priority.value)"
                class="px-3 py-2 rounded-xl text-sm font-medium border-2 transition-all"
                [class]="form.controls.priority.value === priority.value ? priority.activeClass : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500'"
              >
                {{ priority.label }}
              </button>
            }
          </div>
        </div>

        <!-- Due Date -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ t.t('task.dueDate') }}</label>
          <input
            type="date"
            formControlName="dueDate"
            class="input-field"
          />
        </div>
      </form>

      <!-- Actions -->
      <div class="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
        <button
          type="button"
          (click)="cancel()"
          class="px-5 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          {{ t.t('task.cancel') }}
        </button>
        <button
          type="button"
          (click)="save()"
          [disabled]="form.invalid"
          class="px-6 py-2.5 rounded-xl font-semibold text-white transition-all"
          [class]="form.valid ? 'bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 shadow-lg shadow-primary-500/30 hover:shadow-primary-500/40' : 'bg-gray-300 dark:bg-gray-600 cursor-not-allowed'"
        >
          {{ data.mode === 'create' ? t.t('task.create') : t.t('task.save') }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `],
})
export class TaskDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<TaskDialogComponent>);
  readonly data = inject<TaskDialogData>(MAT_DIALOG_DATA);
  readonly t = inject(TranslationService);

  readonly priorities = computed(() => [
    { value: 'LOW' as TaskPriority, label: this.t.t('task.priorityLow'), activeClass: 'border-gray-400 bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-200' },
    { value: 'MEDIUM' as TaskPriority, label: this.t.t('task.priorityMedium'), activeClass: 'border-primary-400 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300' },
    { value: 'HIGH' as TaskPriority, label: this.t.t('task.priorityHigh'), activeClass: 'border-amber-400 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300' },
    { value: 'URGENT' as TaskPriority, label: this.t.t('task.priorityUrgent'), activeClass: 'border-red-400 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300' },
  ]);

  form = this.fb.group({
    title: [this.data.task?.title ?? '', Validators.required],
    description: [this.data.task?.description ?? ''],
    priority: [this.data.task?.priority ?? 'MEDIUM' as TaskPriority],
    dueDate: [this.data.task?.dueDate ? this.formatDate(this.data.task.dueDate) : ''],
  });

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  cancel(): void {
    this.dialogRef.close();
  }

  save(): void {
    if (this.form.valid) {
      const dueDateValue = this.form.value.dueDate;
      const result: TaskDialogResult = {
        title: this.form.value.title!,
        description: this.form.value.description || null,
        priority: this.form.value.priority as TaskPriority,
        dueDate: dueDateValue ? new Date(dueDateValue) : null,
      };
      this.dialogRef.close(result);
    }
  }
}
