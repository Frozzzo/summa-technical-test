import { ValueObject } from '@core/domain';

interface ProjectNameProps {
  value: string;
}

export class ProjectName extends ValueObject<ProjectNameProps> {
  private static readonly MAX_LENGTH = 100;
  private static readonly MIN_LENGTH = 1;

  private constructor(props: ProjectNameProps) {
    super(props);
  }

  get value(): string {
    return this.props.value;
  }

  public static create(name: string): ProjectName {
    if (!name || name.trim().length < this.MIN_LENGTH) {
      throw new Error(`Project name must be at least ${this.MIN_LENGTH} character(s)`);
    }
    if (name.length > this.MAX_LENGTH) {
      throw new Error(`Project name must not exceed ${this.MAX_LENGTH} characters`);
    }
    return new ProjectName({ value: name.trim() });
  }
}
