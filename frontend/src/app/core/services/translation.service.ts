import { Injectable, signal, computed } from '@angular/core';

export type Language = 'es' | 'en';

interface Translations {
  [key: string]: {
    es: string;
    en: string;
  };
}

const TRANSLATIONS: Translations = {
  // Navigation
  'nav.dashboard': { es: 'Panel', en: 'Dashboard' },
  'nav.projects': { es: 'Proyectos', en: 'Projects' },

  // Header
  'header.connected': { es: 'Conectado', en: 'Connected' },
  'header.disconnected': { es: 'Desconectado', en: 'Disconnected' },

  // Dashboard
  'dashboard.title': { es: 'Panel de Control', en: 'Dashboard' },
  'dashboard.subtitle': { es: 'Resumen de métricas de tus proyectos', en: 'Overview of your project metrics' },
  'dashboard.totalProjects': { es: 'Total Proyectos', en: 'Total Projects' },
  'dashboard.totalTasks': { es: 'Total Tareas', en: 'Total Tasks' },
  'dashboard.completionRate': { es: 'Tasa de Completado', en: 'Completion Rate' },
  'dashboard.overdueTasks': { es: 'Tareas Vencidas', en: 'Overdue Tasks' },
  'dashboard.tasksByStatus': { es: 'Tareas por Estado', en: 'Tasks by Status' },
  'dashboard.lastUpdated': { es: 'Última actualización', en: 'Last updated' },

  // Projects
  'projects.title': { es: 'Proyectos', en: 'Projects' },
  'projects.subtitle': { es: 'Gestiona y organiza tus proyectos', en: 'Manage and organize your projects' },
  'projects.newProject': { es: 'Nuevo Proyecto', en: 'New Project' },
  'projects.createNew': { es: 'Crear Nuevo Proyecto', en: 'Create New Project' },
  'projects.name': { es: 'Nombre del Proyecto', en: 'Project Name' },
  'projects.description': { es: 'Descripción', en: 'Description' },
  'projects.create': { es: 'Crear', en: 'Create' },
  'projects.cancel': { es: 'Cancelar', en: 'Cancel' },
  'projects.openBoard': { es: 'Abrir Tablero', en: 'Open Board' },
  'projects.noProjects': { es: 'Sin proyectos aún', en: 'No projects yet' },
  'projects.getStarted': { es: 'Comienza creando tu primer proyecto', en: 'Get started by creating your first project' },
  'projects.created': { es: 'Creado', en: 'Created' },

  // Board
  'board.addTask': { es: 'Agregar Tarea', en: 'Add Task' },
  'board.todo': { es: 'Por Hacer', en: 'To Do' },
  'board.inProgress': { es: 'En Progreso', en: 'In Progress' },
  'board.review': { es: 'Revisión', en: 'Review' },
  'board.done': { es: 'Completado', en: 'Done' },
  'board.noTasks': { es: 'Sin tareas', en: 'No tasks' },

  // Task Dialog
  'task.createTitle': { es: 'Crear Nueva Tarea', en: 'Create New Task' },
  'task.editTitle': { es: 'Editar Tarea', en: 'Edit Task' },
  'task.fillDetails': { es: 'Completa los detalles de la tarea', en: 'Fill in the task details' },
  'task.title': { es: 'Título', en: 'Title' },
  'task.titlePlaceholder': { es: 'Ingresa el título de la tarea', en: 'Enter task title' },
  'task.titleRequired': { es: 'El título es requerido', en: 'Title is required' },
  'task.description': { es: 'Descripción', en: 'Description' },
  'task.descriptionPlaceholder': { es: 'Describe tu tarea...', en: 'Describe your task...' },
  'task.priority': { es: 'Prioridad', en: 'Priority' },
  'task.priorityLow': { es: 'Baja', en: 'Low' },
  'task.priorityMedium': { es: 'Media', en: 'Medium' },
  'task.priorityHigh': { es: 'Alta', en: 'High' },
  'task.priorityUrgent': { es: 'Urgente', en: 'Urgent' },
  'task.dueDate': { es: 'Fecha Límite', en: 'Due Date' },
  'task.cancel': { es: 'Cancelar', en: 'Cancel' },
  'task.create': { es: 'Crear Tarea', en: 'Create Task' },
  'task.save': { es: 'Guardar Cambios', en: 'Save Changes' },

  // Status
  'status.active': { es: 'ACTIVO', en: 'ACTIVE' },
  'status.archived': { es: 'ARCHIVADO', en: 'ARCHIVED' },

  // Settings
  'settings.language': { es: 'Idioma', en: 'Language' },
  'settings.theme': { es: 'Tema', en: 'Theme' },
  'settings.light': { es: 'Claro', en: 'Light' },
  'settings.dark': { es: 'Oscuro', en: 'Dark' },

  // Common
  'common.loading': { es: 'Cargando...', en: 'Loading...' },
  'common.error': { es: 'Error', en: 'Error' },
  'common.dismiss': { es: 'Descartar', en: 'Dismiss' },
};

@Injectable({
  providedIn: 'root',
})
export class TranslationService {
  private readonly STORAGE_KEY = 'projectflow_language';

  private readonly _currentLanguage = signal<Language>(this.getStoredLanguage());

  readonly currentLanguage = this._currentLanguage.asReadonly();

  readonly isSpanish = computed(() => this._currentLanguage() === 'es');
  readonly isEnglish = computed(() => this._currentLanguage() === 'en');

  private getStoredLanguage(): Language {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored === 'es' || stored === 'en') {
        return stored;
      }
      // Detect browser language
      const browserLang = navigator.language.split('-')[0];
      return browserLang === 'es' ? 'es' : 'en';
    }
    return 'en';
  }

  setLanguage(lang: Language): void {
    this._currentLanguage.set(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, lang);
    }
  }

  toggleLanguage(): void {
    const newLang = this._currentLanguage() === 'es' ? 'en' : 'es';
    this.setLanguage(newLang);
  }

  t(key: string): string {
    const translation = TRANSLATIONS[key];
    if (!translation) {
      console.warn(`Translation missing for key: ${key}`);
      return key;
    }
    return translation[this._currentLanguage()];
  }

  // Computed translations for reactive updates
  translate(key: string) {
    return computed(() => this.t(key));
  }
}
