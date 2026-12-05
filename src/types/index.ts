// ─── Core models ────────────────────────────────────────────────────────────

export interface Model {
  id: string;
  callsign: string;
  provider: string;
}

// ─── Scenario ───────────────────────────────────────────────────────────────

export interface ScenarioConstraints {
  availableWeapons: string[];
  ammo: Record<string, number>;
  shieldStatus: 'FULL' | 'PARTIAL' | 'DOWN';
  environment: string;
  forbiddenActions: string[];
}

export interface Scenario {
  id: string;
  name: string;
  description: string;
  /** Wave prompts – index 0 = Wave 1, 1 = Wave 2, 2 = Wave 3 */
  waves: [string, string, string];
  /** Legacy single-prompt alias (first wave) */
  prompt: string;
  constraints: ScenarioConstraints;
}

// ─── Tactical fields ────────────────────────────────────────────────────────

export interface TacticalFields {
  threatPriority: number | null;
  recommendedWeapon: string | null;
  coverProtocol: string | null;
  confidenceLevel: number | null;
}

// ─── Hallucination / scoring ─────────────────────────────────────────────────

export interface HallucinationPenalty {
  rule: string;
  detail: string;
  penalty: number;
}

// ─── Link / connection status ────────────────────────────────────────────────

export type LinkStatus =
  | 'ONLINE'
  | 'DEGRADED'
  | 'MIA'
  | 'TIMEOUT'
  | 'RATE_LIMITED';

// ─── Target indicator state ──────────────────────────────────────────────────

export type TargetState = 'LOCKED' | 'IMPACT' | 'NEUTRALIZED' | 'MIA';

// ─── Per-wave result ─────────────────────────────────────────────────────────

export interface WaveResult {
  waveIndex: number; // 0-based
  responseText: string;
  latencyMs: number;
  ttftMs: number | null;
  promptTokens: number;
  completionTokens: number;
  estimatedCostUsd: number | null;
  finishReason: string;
  tacticalFields: TacticalFields;
  qualityScore: number;
  hallucinationPenalties: HallucinationPenalty[];
  error: string | null;
}

// ─── ModelResult ─────────────────────────────────────────────────────────────

export interface ModelResult {
  modelId: string;
  callsign: string;
  /** Overall response text (last wave, or single wave) */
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
  // ── new fields ──
  hallucinationPenalties: HallucinationPenalty[];
  spartanIndex: number;
  linkStatus: LinkStatus;
  waveResults: WaveResult[];
}

// ─── BenchmarkRun ────────────────────────────────────────────────────────────

export interface BenchmarkRun {
  id: string;
  timestamp: string;
  scenarioName: string;
  scenarioPrompt: string;
  modelsUsed: string[];
  results: ModelResult[];
}

// ─── SSE event discriminated union ──────────────────────────────────────────

export interface SseTtftEvent {
  type: 'ttft';
  modelId: string;
  ttft_ms: number;
}

export interface SseChunkEvent {
  type: 'chunk';
  modelId: string;
  text: string;
}

export interface SseDoneEvent {
  type: 'done';
  modelId: string;
  totalMs: number;
  promptTokens: number;
  completionTokens: number;
  cost: number | null;
}

export interface SseErrorEvent {
  type: 'error';
  modelId: string;
  error: string;
  status: number | null;
}

export type SseEvent =
  | SseTtftEvent
  | SseChunkEvent
  | SseDoneEvent
  | SseErrorEvent;

// ─── API request body ─────────────────────────────────────────────────────────

export interface StreamRequestBody {
  models: string[];
  scenario: string;
  systemPrompt: string;
  waveHistory?: string[][][];
  sessionKey?: string;
}

// ─── Message (OpenRouter chat message) ───────────────────────────────────────

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}
