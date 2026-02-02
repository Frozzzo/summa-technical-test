import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetDashboardMetricsQuery } from './get-dashboard-metrics.query';
import { DashboardMetricsDto } from './dashboard-metrics.dto';
import { DashboardCacheService } from '../../../infrastructure/cache/dashboard-cache.service';
import { DashboardQueryService } from '../../../infrastructure/queries/dashboard-query.service';

@QueryHandler(GetDashboardMetricsQuery)
export class GetDashboardMetricsHandler
  implements IQueryHandler<GetDashboardMetricsQuery>
{
  private static readonly CACHE_TTL_SECONDS = 300; // 5 minutes

  constructor(
    private readonly cacheService: DashboardCacheService,
    private readonly queryService: DashboardQueryService,
  ) {}

  async execute(query: GetDashboardMetricsQuery): Promise<DashboardMetricsDto> {
    const cacheKey = this.buildCacheKey(query.projectId);

    // Level 1: Try Redis cache first
    const cachedMetrics = await this.cacheService.get<DashboardMetricsDto>(cacheKey);
    if (cachedMetrics) {
      return cachedMetrics;
    }

    // Level 2: Query from database (optimized query)
    const metrics = await this.queryService.getMetrics(query.projectId);

    // Store in cache for future requests
    await this.cacheService.set(
      cacheKey,
      metrics,
      GetDashboardMetricsHandler.CACHE_TTL_SECONDS,
    );

    return metrics;
  }

  private buildCacheKey(projectId?: string): string {
    return projectId
      ? `dashboard:metrics:project:${projectId}`
      : 'dashboard:metrics:global';
  }
}
