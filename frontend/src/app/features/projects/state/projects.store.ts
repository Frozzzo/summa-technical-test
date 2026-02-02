import { Injectable, inject, signal, computed } from '@angular/core';
import { Project, CreateProjectRequest, UpdateProjectRequest } from '../../../core/models';
import { ApiService } from '../../../core/services';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProjectsStore {
  private readonly api = inject(ApiService);

  // State
  private readonly _projects = signal<Project[]>([]);
  private readonly _selectedProject = signal<Project | null>(null);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Selectors
  readonly projects = this._projects.asReadonly();
  readonly selectedProject = this._selectedProject.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly activeProjects = computed(() =>
    this._projects().filter(p => p.status === 'ACTIVE')
  );

  readonly projectCount = computed(() => this._projects().length);

  async loadProjects(): Promise<void> {
    this._loading.set(true);
    this._error.set(null);

    try {
      const projects = await firstValueFrom(this.api.getProjects());
      this._projects.set(projects);
    } catch (err) {
      this._error.set('Failed to load projects');
      console.error(err);
    } finally {
      this._loading.set(false);
    }
  }

  async loadProject(id: string): Promise<Project | null> {
    this._loading.set(true);
    this._error.set(null);

    try {
      const project = await firstValueFrom(this.api.getProject(id));
      this._selectedProject.set(project);
      return project;
    } catch (err) {
      this._error.set('Failed to load project');
      console.error(err);
      return null;
    } finally {
      this._loading.set(false);
    }
  }

  async createProject(data: CreateProjectRequest): Promise<Project | null> {
    try {
      const project = await firstValueFrom(this.api.createProject(data));
      this._projects.update(projects => [...projects, project]);
      return project;
    } catch (err) {
      this._error.set('Failed to create project');
      console.error(err);
      return null;
    }
  }

  async updateProject(id: string, data: UpdateProjectRequest): Promise<Project | null> {
    try {
      const project = await firstValueFrom(this.api.updateProject(id, data));
      this._projects.update(projects =>
        projects.map(p => (p.id === id ? project : p))
      );
      if (this._selectedProject()?.id === id) {
        this._selectedProject.set(project);
      }
      return project;
    } catch (err) {
      this._error.set('Failed to update project');
      console.error(err);
      return null;
    }
  }

  async deleteProject(id: string): Promise<boolean> {
    try {
      await firstValueFrom(this.api.deleteProject(id));
      this._projects.update(projects => projects.filter(p => p.id !== id));
      if (this._selectedProject()?.id === id) {
        this._selectedProject.set(null);
      }
      return true;
    } catch (err) {
      this._error.set('Failed to delete project');
      console.error(err);
      return false;
    }
  }

  selectProject(project: Project | null): void {
    this._selectedProject.set(project);
  }

  clearError(): void {
    this._error.set(null);
  }
}
