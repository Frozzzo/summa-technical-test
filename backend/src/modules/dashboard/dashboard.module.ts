import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { DashboardController } from './infrastructure/http/dashboard.controller';
import { DashboardCacheService } from './infrastructure/cache/dashboard-cache.service';
import { DashboardQueryService } from './infrastructure/queries/dashboard-query.service';
import { GetDashboardMetricsHandler } from './application/queries/get-dashboard-metrics';
import {
  TaskCreatedProjector,
  TaskMovedProjector,
  TaskUpdatedProjector,
  TaskDeletedProjector,
} from './application/projectors/dashboard-metrics.projector';

const QueryHandlers = [GetDashboardMetricsHandler];

const EventHandlers = [
  TaskCreatedProjector,
  TaskMovedProjector,
  TaskUpdatedProjector,
  TaskDeletedProjector,
];

@Module({
  imports: [CqrsModule],
  controllers: [DashboardController],
  providers: [
    DashboardCacheService,
    DashboardQueryService,
    ...QueryHandlers,
    ...EventHandlers,
  ],
  exports: [DashboardCacheService],
})
export class DashboardModule {}
