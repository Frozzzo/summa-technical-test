import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule } from '@angular/material/dialog';
import { ProjectsStore } from '../state/projects.store';
import { TranslationService } from '../../../core/services';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
  ],
  template: `
    <div class="p-6 max-w-7xl mx-auto bg-gray-50 dark:bg-gray-900 min-h-full transition-colors">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
            {{ t.t('projects.title') }}
          </h1>
          <p class="text-gray-500 dark:text-gray-400 mt-1">{{ t.t('projects.subtitle') }}</p>
        </div>
        <button
          mat-raised-button
          color="primary"
          (click)="showCreateForm = true"
          class="!flex !items-center !gap-2"
        >
          <mat-icon>add</mat-icon>
          {{ t.t('projects.newProject') }}
        </button>
      </div>

      @if (showCreateForm) {
        <div class="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 mb-8 shadow-lg shadow-gray-100/50 dark:shadow-gray-900/50 animate-fadeIn">
          <div class="flex items-center gap-3 mb-6">
            <div class="w-10 h-10 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/50 dark:to-primary-800/50 rounded-xl flex items-center justify-center">
              <mat-icon class="text-primary-600 dark:text-primary-400">folder_open</mat-icon>
            </div>
            <h3 class="text-xl font-semibold text-gray-900 dark:text-white">{{ t.t('projects.createNew') }}</h3>
          </div>

          <div class="space-y-5">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ t.t('projects.name') }}</label>
              <input
                type="text"
                [(ngModel)]="newProject.name"
                placeholder="Enter project name"
                class="input-field"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ t.t('projects.description') }}</label>
              <textarea
                [(ngModel)]="newProject.description"
                rows="3"
                placeholder="Describe your project..."
                class="textarea-field"
              ></textarea>
            </div>
            <div class="flex gap-3 pt-2">
              <button
                mat-raised-button
                color="primary"
                (click)="createProject()"
                [disabled]="!newProject.name"
              >
                <mat-icon>check</mat-icon>
                {{ t.t('projects.create') }}
              </button>
              <button
                mat-button
                (click)="cancelCreate()"
                class="!text-gray-600 dark:!text-gray-300"
              >
                {{ t.t('projects.cancel') }}
              </button>
            </div>
          </div>
        </div>
      }

      @if (store.loading()) {
        <div class="flex items-center justify-center py-16">
          <div class="relative">
            <div class="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 dark:border-primary-800 border-t-primary-600 dark:border-t-primary-400"></div>
            <div class="absolute inset-0 flex items-center justify-center">
              <div class="w-6 h-6 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (project of store.projects(); track project.id) {
            <div class="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm hover:shadow-xl hover:border-primary-100 dark:hover:border-primary-800 transition-all duration-300 hover:-translate-y-1">
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <div class="flex items-center gap-3 mb-2">
                    <div class="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center">
                      <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                      </svg>
                    </div>
                    <h3 class="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-primary-700 dark:group-hover:text-primary-400 transition-colors">
                      {{ project.name }}
                    </h3>
                  </div>
                  @if (project.description) {
                    <p class="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 ml-11">{{ project.description }}</p>
                  }
                </div>
                <span
                  class="px-3 py-1 text-xs font-semibold rounded-full"
                  [ngClass]="project.status === 'ACTIVE'
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'"
                >
                  {{ project.status === 'ACTIVE' ? t.t('status.active') : t.t('status.archived') }}
                </span>
              </div>
              <div class="mt-6 pt-4 border-t border-gray-50 dark:border-gray-700 flex items-center justify-between">
                <span class="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {{ t.t('projects.created') }}: {{ project.createdAt | date:'mediumDate' }}
                </span>
                <a
                  [routerLink]="['/board', project.id]"
                  class="inline-flex items-center gap-1 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-sm font-semibold group/link"
                >
                  {{ t.t('projects.openBoard') }}
                  <svg class="w-4 h-4 group-hover/link:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </a>
              </div>
            </div>
          } @empty {
            <div class="col-span-full">
              <div class="text-center py-16 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                <div class="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/50 dark:to-primary-800/50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg class="w-8 h-8 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                  </svg>
                </div>
                <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-1">{{ t.t('projects.noProjects') }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">{{ t.t('projects.getStarted') }}</p>
                <button
                  mat-raised-button
                  color="primary"
                  (click)="showCreateForm = true"
                >
                  <mat-icon>add</mat-icon>
                  {{ t.t('projects.newProject') }}
                </button>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .animate-fadeIn {
      animation: fadeIn 0.3s ease-out;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `],
})
export class ProjectsComponent implements OnInit {
  readonly store = inject(ProjectsStore);
  readonly t = inject(TranslationService);

  showCreateForm = false;
  newProject = { name: '', description: '' };

  ngOnInit(): void {
    this.store.loadProjects();
  }

  async createProject(): Promise<void> {
    if (this.newProject.name) {
      await this.store.createProject({
        name: this.newProject.name,
        description: this.newProject.description || undefined,
      });
      this.cancelCreate();
    }
  }

  cancelCreate(): void {
    this.showCreateForm = false;
    this.newProject = { name: '', description: '' };
  }
}
