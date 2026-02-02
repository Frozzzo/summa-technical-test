import { ApiProperty } from '@nestjs/swagger';

export class TaskResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  projectId: string;

  @ApiProperty({ example: 'Implement login feature' })
  title: string;

  @ApiProperty({ example: 'Task description', nullable: true })
  description: string | null;

  @ApiProperty({ example: 'TODO', enum: ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'] })
  status: string;

  @ApiProperty({ example: 'MEDIUM', enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] })
  priority: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', nullable: true })
  assigneeId: string | null;

  @ApiProperty({ example: '2024-12-31T23:59:59.000Z', nullable: true })
  dueDate: Date | null;

  @ApiProperty({ example: 0 })
  position: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
