export type EvolutionStage = {
  stage: number;
  name: string;
  expNeeded: number;
};

export function parseEvolutionStages(config: string): EvolutionStage[] {
  try {
    const parsed = JSON.parse(config) as { stages?: EvolutionStage[] };
    return Array.isArray(parsed.stages) ? parsed.stages : [];
  } catch {
    return [];
  }
}

export function resolveGrowthStage(config: string, exp: number): number {
  const stages = parseEvolutionStages(config);
  if (stages.length === 0) {
    return 1;
  }

  let stage = stages[0].stage;
  for (const item of stages) {
    if (exp >= item.expNeeded) {
      stage = item.stage;
    }
  }
  return stage;
}

export function getGrowthStageName(config: string, stage: number): string {
  return (
    parseEvolutionStages(config).find((item) => item.stage === stage)?.name ??
    `阶段 ${stage}`
  );
}
