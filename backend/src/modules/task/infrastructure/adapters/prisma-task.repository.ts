import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/infrastructure';
import { Task } from '../../domain/aggregates/task.aggregate';
import { ITaskRepository } from '../../application/ports';
import { TaskStatusEnum, TaskPriorityEnum } from '../../domain/value-objects';

/**
 * SECONDARY ADAPTER: Prisma Repository
 *
 * En arquitectura hexagonal, este es un "Driven Adapter" o "Secondary Adapter".
 *
 * Responsabilidades:
 * - Implementa el Output Port (ITaskRepository)
 * - Traduce operaciones de dominio a operaciones de Prisma
 * - Transforma datos de BD a entidades de dominio
 *
 * El dominio NO sabe que existe Prisma. Solo conoce la interfaz ITaskRepository.
 * Si mañana queremos usar MongoDB, creamos MongoTaskRepository sin tocar el dominio.
 */
@Injectable()
export class PrismaTaskRepository implements ITaskRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(task: Task): Promise<void> {
    const data = task.toPrimitives();

    await this.prisma.task.upsert({
      where: { id: data.id },
      create: {
        id: data.id,
        projectId: data.projectId,
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        assigneeId: data.assigneeId,
        dueDate: data.dueDate,
        position: data.position,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      },
      update: {
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        assigneeId: data.assigneeId,
        dueDate: data.dueDate,
        position: data.position,
        updatedAt: data.updatedAt,
      },
    });
  }

  async findById(id: string): Promise<Task | null> {
    const record = await this.prisma.task.findUnique({
      where: { id },
    });

    if (!record) return null;

    return this.toDomain(record);
  }

  async findByProjectId(projectId: string): Promise<Task[]> {
    const records = await this.prisma.task.findMany({
      where: { projectId },
      orderBy: [{ status: 'asc' }, { position: 'asc' }],
    });

    return records.map((record) => this.toDomain(record));
  }

  async findByStatus(projectId: string, status: string): Promise<Task[]> {
    const records = await this.prisma.task.findMany({
      where: { projectId, status: status as TaskStatusEnum },
      orderBy: { position: 'asc' },
    });

    return records.map((record) => this.toDomain(record));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.task.delete({
      where: { id },
    });
  }

  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.task.count({
      where: { id },
    });
    return count > 0;
  }

  async getMaxPosition(projectId: string, status: string): Promise<number> {
    const result = await this.prisma.task.aggregate({
      where: { projectId, status: status as TaskStatusEnum },
      _max: { position: true },
    });
    return result._max.position ?? 0;
  }

  /**
   * Transforma un registro de base de datos en una entidad de dominio.
   * Encapsula la lógica de "hidratación" del dominio.
   */
  private toDomain(record: {
    id: string;
    projectId: string;
    title: string;
    description: string | null;
    status: string;
    priority: string;
    assigneeId: string | null;
    dueDate: Date | null;
    position: number;
    createdAt: Date;
    updatedAt: Date;
  }): Task {
    return Task.reconstitute({
      id: record.id,
      projectId: record.projectId,
      title: record.title,
      description: record.description,
      status: record.status as TaskStatusEnum,
      priority: record.priority as TaskPriorityEnum,
      assigneeId: record.assigneeId,
      dueDate: record.dueDate,
      position: record.position,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }
}
