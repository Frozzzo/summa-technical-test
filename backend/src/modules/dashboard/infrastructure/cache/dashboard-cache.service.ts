import { Injectable } from '@nestjs/common';
import { RedisService } from '@core/infrastructure';

@Injectable()
export class DashboardCacheService {
  constructor(private readonly redisService: RedisService) {}

  async get<T>(key: string): Promise<T | null> {
    return this.redisService.get<T>(key);
  }

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    await this.redisService.set(key, value, ttlSeconds);
  }

  async invalidate(projectId?: string): Promise<void> {
    if (projectId) {
      await this.redisService.del(`dashboard:metrics:project:${projectId}`);
    }
    // Always invalidate global metrics
    await this.redisService.del('dashboard:metrics:global');
  }

  async invalidateAll(): Promise<void> {
    await this.redisService.delPattern('dashboard:metrics:*');
  }
}
