import { ApiProperty } from '@nestjs/swagger';

export class TasksByStatusDto {
  @ApiProperty({ example: 10 })
  todo: number;

  @ApiProperty({ example: 5 })
  inProgress: number;

  @ApiProperty({ example: 3 })
  review: number;

  @ApiProperty({ example: 15 })
  done: number;
}

export class DashboardMetricsDto {
  @ApiProperty({ example: 5 })
  totalProjects: number;

  @ApiProperty({ example: 33 })
  totalTasks: number;

  @ApiProperty({ type: TasksByStatusDto })
  tasksByStatus: TasksByStatusDto;

  @ApiProperty({ example: 7 })
  overdueTasks: number;

  @ApiProperty({ example: 8 })
  activeMembers: number;

  @ApiProperty({ example: 45.5, description: 'Percentage of completed tasks' })
  completionRate: number;

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z' })
  generatedAt: Date;
}
