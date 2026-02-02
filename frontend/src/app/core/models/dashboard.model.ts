export interface TasksByStatus {
  todo: number;
  inProgress: number;
  review: number;
  done: number;
}

export interface DashboardMetrics {
  totalProjects: number;
  totalTasks: number;
  tasksByStatus: TasksByStatus;
  overdueTasks: number;
  activeMembers: number;
  completionRate: number;
  generatedAt: Date;
}
