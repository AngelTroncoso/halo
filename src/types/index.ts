export interface Model {
  id: string;
  callsign: string;
  provider: string;
}

export interface Scenario {
  id: string;
  name: string;
  description: string;
  prompt: string;
}

export interface TacticalFields {
  threatPriority: number | null;
  recommendedWeapon: string | null;
  coverProtocol: string | null;
  confidenceLevel: number | null;
}

export interface ModelResult {
  modelId: string;
  callsign: string;
  responseText: string;
  latencyMs: number;
  ttftMs: number | null;
  promptTokens: number;
  completionTokens: number;
  estimatedCostUsd: number | null;
  finishReason: string;
  tacticalFields: TacticalFields;
  qualityScore: number;
  error: string | null;
}

export interface BenchmarkRun {
  id: string;
  timestamp: string;
  scenarioName: string;
  scenarioPrompt: string;
  modelsUsed: string[];
  results: ModelResult[];
}
