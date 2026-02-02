import { Controller, Get, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import {
  GetDashboardMetricsQuery,
  DashboardMetricsDto,
} from '../../application/queries/get-dashboard-metrics';

@ApiTags('Dashboard')
@Controller('api/v1/dashboard')
export class DashboardController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('metrics')
  @ApiOperation({
    summary: 'Get dashboard metrics',
    description: 'Returns consolidated metrics for the dashboard. Uses multi-level caching for optimal performance (<200ms).',
  })
  @ApiResponse({
    status: 200,
    description: 'Dashboard metrics',
    type: DashboardMetricsDto,
  })
  @ApiQuery({
    name: 'projectId',
    required: false,
    description: 'Filter metrics by project ID',
  })
  async getMetrics(
    @Query('projectId') projectId?: string,
  ): Promise<DashboardMetricsDto> {
    return this.queryBus.execute(new GetDashboardMetricsQuery(projectId));
  }
}
