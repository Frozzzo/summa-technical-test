import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import {
  CREATE_TASK_USE_CASE,
  ICreateTaskUseCase,
  MOVE_TASK_USE_CASE,
  IMoveTaskUseCase,
  GET_TASKS_USE_CASE,
  IGetTasksUseCase,
} from '../../application/ports';
import {
  UpdateTaskCommand,
  DeleteTaskCommand,
  GetTaskQuery,
} from '../../application';
import { TaskPriorityEnum } from '../../domain/value-objects';
import {
  CreateTaskDto,
  UpdateTaskDto,
  MoveTaskDto,
  TaskResponseDto,
} from './dto';

/**
 * PRIMARY ADAPTER: HTTP Controller
 *
 * En arquitectura hexagonal, este es un "Driving Adapter" o "Primary Adapter".
 *
 * Responsabilidades:
 * - Recibe requests HTTP del mundo exterior
 * - Valida input (via DTOs)
 * - Delega a Use Cases (Input Ports)
 * - Transforma respuestas a formato HTTP
 *
 * NO contiene lógica de negocio, solo orquestación HTTP.
 */
@ApiTags('Tasks')
@Controller('api/v1')
export class TaskController {
  constructor(
    // Input Ports (Use Cases)
    @Inject(CREATE_TASK_USE_CASE)
    private readonly createTaskUseCase: ICreateTaskUseCase,
    @Inject(MOVE_TASK_USE_CASE)
    private readonly moveTaskUseCase: IMoveTaskUseCase,
    @Inject(GET_TASKS_USE_CASE)
    private readonly getTasksUseCase: IGetTasksUseCase,
    // CQRS buses para operaciones adicionales
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('projects/:projectId/tasks')
  @ApiOperation({ summary: 'Create a new task in a project' })
  @ApiResponse({ status: 201, description: 'Task created', type: TaskResponseDto })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async create(
    @Param('projectId') projectId: string,
    @Body() dto: CreateTaskDto,
  ): Promise<TaskResponseDto> {
    // Usa el Input Port (Use Case)
    const task = await this.createTaskUseCase.execute({
      projectId,
      title: dto.title,
      description: dto.description ?? null,
      priority: dto.priority ?? TaskPriorityEnum.MEDIUM,
      assigneeId: dto.assigneeId ?? null,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
    });
    return task.toPrimitives();
  }

  @Get('projects/:projectId/tasks')
  @ApiOperation({ summary: 'List all tasks in a project' })
  @ApiResponse({ status: 200, description: 'List of tasks', type: [TaskResponseDto] })
  async findByProject(
    @Param('projectId') projectId: string,
  ): Promise<TaskResponseDto[]> {
    // Usa el Input Port (Use Case)
    const tasks = await this.getTasksUseCase.execute({ projectId });
    return tasks.map((t) => t.toPrimitives());
  }

  @Get('tasks/:id')
  @ApiOperation({ summary: 'Get a task by ID' })
  @ApiResponse({ status: 200, description: 'Task found', type: TaskResponseDto })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async findOne(@Param('id') id: string): Promise<TaskResponseDto> {
    const task = await this.queryBus.execute(new GetTaskQuery(id));
    return task.toPrimitives();
  }

  @Put('tasks/:id')
  @ApiOperation({ summary: 'Update a task' })
  @ApiResponse({ status: 200, description: 'Task updated', type: TaskResponseDto })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ): Promise<TaskResponseDto> {
    const task = await this.commandBus.execute(
      new UpdateTaskCommand(
        id,
        dto.title,
        dto.description,
        dto.priority,
        dto.assigneeId,
        dto.dueDate ? new Date(dto.dueDate) : undefined,
      ),
    );
    return task.toPrimitives();
  }

  @Patch('tasks/:id/move')
  @ApiOperation({ summary: 'Move a task to a different status/position (triggers real-time)' })
  @ApiResponse({ status: 200, description: 'Task moved', type: TaskResponseDto })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async move(
    @Param('id') id: string,
    @Body() dto: MoveTaskDto,
  ): Promise<TaskResponseDto> {
    // Usa el Input Port (Use Case) - este dispara el evento para real-time
    const task = await this.moveTaskUseCase.execute({
      taskId: id,
      status: dto.status,
      position: dto.position,
    });
    return task.toPrimitives();
  }

  @Delete('tasks/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a task' })
  @ApiResponse({ status: 204, description: 'Task deleted' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async remove(@Param('id') id: string): Promise<void> {
    await this.commandBus.execute(new DeleteTaskCommand(id));
  }
}
