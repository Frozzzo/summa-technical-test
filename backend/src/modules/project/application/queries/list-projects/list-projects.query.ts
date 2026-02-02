export class ListProjectsQuery {
  constructor(
    public readonly ownerId?: string,
    public readonly status?: string,
  ) {}
}
