import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/infrastructure';
import { Project } from '../../domain/aggregates/project.aggregate';
import { IProjectRepository } from '../../application/ports';
import { ProjectStatusEnum } from '../../domain/value-objects';

/**
 * SECONDARY ADAPTER: Prisma Repository
 *
 * En arquitectura hexagonal, este es un "Driven Adapter" o "Secondary Adapter".
 *
 * Responsabilidades:
 * - Implementa el Output Port (IProjectRepository)
 * - Traduce operaciones de dominio a operaciones de Prisma
 * - Transforma datos de BD a entidades de dominio
 *
 * El dominio NO sabe que existe Prisma. Solo conoce la interfaz IProjectRepository.
 * Si mañana queremos usar MongoDB, creamos MongoProjectRepository sin tocar el dominio.
 */
@Injectable()
export class PrismaProjectRepository implements IProjectRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(project: Project): Promise<void> {
    const data = project.toPrimitives();

    await this.prisma.project.upsert({
      where: { id: data.id },
      create: {
        id: data.id,
        name: data.name,
        description: data.description,
        status: data.status,
        ownerId: data.ownerId,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      },
      update: {
        name: data.name,
        description: data.description,
        status: data.status,
        updatedAt: data.updatedAt,
      },
    });
  }

  async findById(id: string): Promise<Project | null> {
    const record = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!record) return null;

    return this.toDomain(record);
  }

  async findAll(filters?: { ownerId?: string; status?: string }): Promise<Project[]> {
    const records = await this.prisma.project.findMany({
      where: {
        ...(filters?.ownerId && { ownerId: filters.ownerId }),
        ...(filters?.status && { status: filters.status as ProjectStatusEnum }),
      },
      orderBy: { createdAt: 'desc' },
    });

    return records.map((record) => this.toDomain(record));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.project.delete({
      where: { id },
    });
  }

  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.project.count({
      where: { id },
    });
    return count > 0;
  }

  /**
   * Transforma un registro de base de datos en una entidad de dominio.
   * Encapsula la lógica de "hidratación" del dominio.
   */
  private toDomain(record: {
    id: string;
    name: string;
    description: string | null;
    status: string;
    ownerId: string;
    createdAt: Date;
    updatedAt: Date;
  }): Project {
    return Project.reconstitute({
      id: record.id,
      name: record.name,
      description: record.description,
      status: record.status as ProjectStatusEnum,
      ownerId: record.ownerId,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }
}
