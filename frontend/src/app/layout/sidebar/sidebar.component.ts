import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProjectsStore } from '../../features/projects/state/projects.store';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="w-64 bg-gradient-to-b from-gray-50 to-white border-r border-gray-100 h-full overflow-y-auto">
      <div class="p-4">
        <h2 class="text-xs font-bold text-primary-600 uppercase tracking-wider mb-4 flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          Projects
        </h2>

        @if (projectsStore.loading()) {
          <div class="flex items-center justify-center py-4">
            <div class="animate-spin rounded-full h-6 w-6 border-2 border-primary-200 border-t-primary-600"></div>
          </div>
        } @else {
          <ul class="space-y-1">
            @for (project of projectsStore.activeProjects(); track project.id) {
              <li>
                <a
                  [routerLink]="['/board', project.id]"
                  routerLinkActive="bg-gradient-to-r from-primary-100 to-primary-50 text-primary-700 border-l-4 border-primary-500"
                  class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all group"
                >
                  <span class="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 group-hover:scale-110 transition-transform"></span>
                  <span class="text-sm font-medium truncate">{{ project.name }}</span>
                </a>
              </li>
            } @empty {
              <li class="text-sm text-gray-400 px-3 py-4 text-center">
                <svg class="w-8 h-8 mx-auto mb-2 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
                No projects yet
              </li>
            }
          </ul>
        }
      </div>
    </aside>
  `,
})
export class SidebarComponent {
  readonly projectsStore = inject(ProjectsStore);

  constructor() {
    this.projectsStore.loadProjects();
  }
}
