import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import {
  CREATE_PROJECT_USE_CASE,
  ICreateProjectUseCase,
  UPDATE_PROJECT_USE_CASE,
  IUpdateProjectUseCase,
  DELETE_PROJECT_USE_CASE,
  IDeleteProjectUseCase,
  GET_PROJECT_USE_CASE,
  IGetProjectUseCase,
  LIST_PROJECTS_USE_CASE,
  IListProjectsUseCase,
} from '../../application/ports';
import {
  CreateProjectDto,
  UpdateProjectDto,
  ProjectResponseDto,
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
 *
 * Inyección de dependencias:
 * - Los Use Cases se inyectan mediante símbolos (CREATE_PROJECT_USE_CASE, etc.)
 * - Esto permite cambiar la implementación sin modificar el controller
 */
@ApiTags('Projects')
@Controller('api/v1/projects')
export class ProjectController {
  constructor(
    // Input Ports (Use Cases)
    @Inject(CREATE_PROJECT_USE_CASE)
    private readonly createProjectUseCase: ICreateProjectUseCase,
    @Inject(UPDATE_PROJECT_USE_CASE)
    private readonly updateProjectUseCase: IUpdateProjectUseCase,
    @Inject(DELETE_PROJECT_USE_CASE)
    private readonly deleteProjectUseCase: IDeleteProjectUseCase,
    @Inject(GET_PROJECT_USE_CASE)
    private readonly getProjectUseCase: IGetProjectUseCase,
    @Inject(LIST_PROJECTS_USE_CASE)
    private readonly listProjectsUseCase: IListProjectsUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new project' })
  @ApiResponse({ status: 201, description: 'Project created', type: ProjectResponseDto })
  async create(@Body() dto: CreateProjectDto): Promise<ProjectResponseDto> {
    const defaultOwnerId = 'default-user-id';

    // Usa el Input Port (Use Case)
    const project = await this.createProjectUseCase.execute({
      name: dto.name,
      description: dto.description ?? null,
      ownerId: defaultOwnerId,
    });
    return project.toPrimitives();
  }

  @Get()
  @ApiOperation({ summary: 'List all projects' })
  @ApiResponse({ status: 200, description: 'List of projects', type: [ProjectResponseDto] })
  @ApiQuery({ name: 'status', required: false, enum: ['ACTIVE', 'ARCHIVED'] })
  async findAll(@Query('status') status?: string): Promise<ProjectResponseDto[]> {
    // Usa el Input Port (Use Case)
    const projects = await this.listProjectsUseCase.execute({
      status,
    });
    return projects.map((p) => p.toPrimitives());
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a project by ID' })
  @ApiResponse({ status: 200, description: 'Project found', type: ProjectResponseDto })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async findOne(@Param('id') id: string): Promise<ProjectResponseDto> {
    // Usa el Input Port (Use Case)
    const project = await this.getProjectUseCase.execute({
      projectId: id,
    });
    return project.toPrimitives();
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a project' })
  @ApiResponse({ status: 200, description: 'Project updated', type: ProjectResponseDto })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
  ): Promise<ProjectResponseDto> {
    // Usa el Input Port (Use Case)
    const project = await this.updateProjectUseCase.execute({
      projectId: id,
      name: dto.name,
      description: dto.description,
    });
    return project.toPrimitives();
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a project' })
  @ApiResponse({ status: 204, description: 'Project deleted' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async remove(@Param('id') id: string): Promise<void> {
    // Usa el Input Port (Use Case)
    await this.deleteProjectUseCase.execute({
      projectId: id,
    });
  }
}
