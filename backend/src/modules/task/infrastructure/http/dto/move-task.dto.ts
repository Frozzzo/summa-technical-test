import { IsEnum, IsOptional, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TaskStatusEnum } from '../../../domain/value-objects';

export class MoveTaskDto {
  @ApiProperty({ enum: TaskStatusEnum, example: TaskStatusEnum.IN_PROGRESS })
  @IsEnum(TaskStatusEnum)
  status: TaskStatusEnum;

  @ApiPropertyOptional({ example: 0, description: 'Position within the column' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  position?: number;
}
