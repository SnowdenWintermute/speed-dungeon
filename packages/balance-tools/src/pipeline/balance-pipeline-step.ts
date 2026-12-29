export interface BalancingStep<TDesignTargets, TInput, TOutput> {
  readonly designTargets: TDesignTargets;
  compute(input: TInput): TOutput;
}
