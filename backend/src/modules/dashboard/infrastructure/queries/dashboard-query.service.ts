import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/infrastructure';
import { DashboardMetricsDto } from '../../application/queries/get-dashboard-metrics/dashboard-metrics.dto';

@Injectable()
export class DashboardQueryService {
  constructor(private readonly prisma: PrismaService) {}

  async getMetrics(projectId?: string): Promise<DashboardMetricsDto> {
    const whereClause = projectId ? { projectId } : {};

    // Execute all queries in parallel for better performance
    const [
      totalProjects,
      taskStats,
      overdueTasks,
      activeMembers,
    ] = await Promise.all([
      this.getTotalProjects(projectId),
      this.getTaskStats(whereClause),
      this.getOverdueTasks(whereClause),
      this.getActiveMembers(whereClause),
    ]);

    const totalTasks =
      taskStats.todo +
      taskStats.inProgress +
      taskStats.review +
      taskStats.done;

    const completionRate =
      totalTasks > 0 ? (taskStats.done / totalTasks) * 100 : 0;

    return {
      totalProjects,
      totalTasks,
      tasksByStatus: taskStats,
      overdueTasks,
      activeMembers,
      completionRate: Math.round(completionRate * 10) / 10,
      generatedAt: new Date(),
    };
  }

  private async getTotalProjects(projectId?: string): Promise<number> {
    if (projectId) {
      return 1;
    }
    return this.prisma.project.count({
      where: { status: 'ACTIVE' },
    });
  }

  private async getTaskStats(whereClause: { projectId?: string }): Promise<{
    todo: number;
    inProgress: number;
    review: number;
    done: number;
  }> {
    const stats = await this.prisma.task.groupBy({
      by: ['status'],
      where: whereClause,
      _count: { status: true },
    });

    const result = {
      todo: 0,
      inProgress: 0,
      review: 0,
      done: 0,
    };

    for (const stat of stats) {
      switch (stat.status) {
        case 'TODO':
          result.todo = stat._count.status;
          break;
        case 'IN_PROGRESS':
          result.inProgress = stat._count.status;
          break;
        case 'REVIEW':
          result.review = stat._count.status;
          break;
        case 'DONE':
          result.done = stat._count.status;
          break;
      }
    }

    return result;
  }

  private async getOverdueTasks(whereClause: { projectId?: string }): Promise<number> {
    return this.prisma.task.count({
      where: {
        ...whereClause,
        dueDate: { lt: new Date() },
        status: { not: 'DONE' },
      },
    });
  }

  private async getActiveMembers(whereClause: { projectId?: string }): Promise<number> {
    const result = await this.prisma.task.findMany({
      where: {
        ...whereClause,
        assigneeId: { not: null },
      },
      select: { assigneeId: true },
      distinct: ['assigneeId'],
    });

    return result.length;
  }
}
