import { Global, Module } from '@nestjs/common';
import { PrismaService, RedisService } from './infrastructure';

@Global()
@Module({
  providers: [PrismaService, RedisService],
  exports: [PrismaService, RedisService],
})
export class CoreModule {}
