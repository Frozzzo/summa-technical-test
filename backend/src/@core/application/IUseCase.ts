export interface IUseCase<TInput, TOutput> {
  execute(input: TInput): Promise<TOutput>;
}

export interface ICommand<TInput = void, TOutput = void> {
  execute(input: TInput): Promise<TOutput>;
}

export interface IQuery<TInput = void, TOutput = void> {
  execute(input: TInput): Promise<TOutput>;
}
