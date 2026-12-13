import { BalancingStepName } from "./step-names";

export interface BalancingStep<TDesignTargets, TInput, TOutput> {
  readonly name: BalancingStepName;
  readonly designTargets: TDesignTargets;
  compute(input: TInput): TOutput;
}
