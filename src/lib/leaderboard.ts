import type { BenchmarkRun } from '@/types';

export interface LeaderboardEntry {
  modelId: string;
  callsign: string;
  provider: string;
  totalMissions: number;
  wins: number;
  avgSpartanIndex: number;
  avgQualityScore: number;
  avgLatencyMs: number;
  avgCostUsd: number | null;
  bestSpartanIndex: number;
  currentStreak: number;
  medals: MedalType[];
}

export type MedalType = 'VELOCIDAD' | 'PRECISION' | 'ECONOMIA' | 'VETERANO' | 'CAMPEON';

interface Accumulator {
  modelId: string;
  callsign: string;
  provider: string;
  totalMissions: number;
  wins: number;
  sumSpartanIndex: number;
  sumQualityScore: number;
  sumLatencyMs: number;
  sumCostUsd: number;
  hasCost: boolean;
  bestSpartanIndex: number;
  // timestamps of runs in order, so we can compute streak
  runWinFlags: boolean[]; // indexed by run insertion order
}

export function computeLeaderboard(history: BenchmarkRun[]): LeaderboardEntry[] {
  if (history.length === 0) return [];

  // Sort history chronologically (oldest first) so streak can be computed correctly
  const sorted = [...history].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  const accMap = new Map<string, Accumulator>();

  for (const run of sorted) {
    // Determine winner(s) for this run (highest spartanIndex among non-errored models)
    const valid = run.results.filter((r) => !r.error);
    let winnerModelId: string | null = null;
    if (valid.length > 0) {
      const best = valid.reduce((a, b) => (a.spartanIndex > b.spartanIndex ? a : b));
      winnerModelId = best.modelId;
    }

    for (const result of run.results) {
      if (!accMap.has(result.modelId)) {
        accMap.set(result.modelId, {
          modelId: result.modelId,
          callsign: result.callsign,
          provider: inferProvider(result.modelId),
          totalMissions: 0,
          wins: 0,
          sumSpartanIndex: 0,
          sumQualityScore: 0,
          sumLatencyMs: 0,
          sumCostUsd: 0,
          hasCost: false,
          bestSpartanIndex: 0,
          runWinFlags: [],
        });
      }

      const acc = accMap.get(result.modelId)!;
      acc.totalMissions += 1;
      acc.sumSpartanIndex += result.spartanIndex;
      acc.sumQualityScore += result.qualityScore;
      acc.sumLatencyMs += result.latencyMs;
      if (result.estimatedCostUsd !== null) {
        acc.hasCost = true;
        acc.sumCostUsd += result.estimatedCostUsd;
      }
      if (result.spartanIndex > acc.bestSpartanIndex) {
        acc.bestSpartanIndex = result.spartanIndex;
      }
      const isWin = winnerModelId === result.modelId;
      if (isWin) acc.wins += 1;
      acc.runWinFlags.push(isWin);
    }
  }

  const entries: LeaderboardEntry[] = [];

  for (const acc of accMap.values()) {
    const avgSpartanIndex = acc.totalMissions > 0 ? acc.sumSpartanIndex / acc.totalMissions : 0;
    const avgQualityScore = acc.totalMissions > 0 ? acc.sumQualityScore / acc.totalMissions : 0;
    const avgLatencyMs = acc.totalMissions > 0 ? acc.sumLatencyMs / acc.totalMissions : 0;
    const avgCostUsd = acc.hasCost ? acc.sumCostUsd / acc.totalMissions : null;

    // Streak: count consecutive wins from the most recent run backwards
    let streak = 0;
    for (let i = acc.runWinFlags.length - 1; i >= 0; i--) {
      if (acc.runWinFlags[i]) {
        streak += 1;
      } else {
        break;
      }
    }

    // Medals
    const medals: MedalType[] = [];
    if (avgLatencyMs < 3000) medals.push('VELOCIDAD');
    if (avgQualityScore >= 90) medals.push('PRECISION');
    if (avgCostUsd === null || avgCostUsd < 0.0001) medals.push('ECONOMIA');
    if (acc.totalMissions >= 5) medals.push('VETERANO');
    if (acc.wins >= 3) medals.push('CAMPEON');

    entries.push({
      modelId: acc.modelId,
      callsign: acc.callsign,
      provider: acc.provider,
      totalMissions: acc.totalMissions,
      wins: acc.wins,
      avgSpartanIndex,
      avgQualityScore,
      avgLatencyMs,
      avgCostUsd,
      bestSpartanIndex: acc.bestSpartanIndex,
      currentStreak: streak,
      medals,
    });
  }

  return entries.sort((a, b) => b.avgSpartanIndex - a.avgSpartanIndex);
}

function inferProvider(modelId: string): string {
  const lower = modelId.toLowerCase();
  if (lower.includes('gpt') || lower.includes('openai')) return 'OpenAI';
  if (lower.includes('claude') || lower.includes('anthropic')) return 'Anthropic';
  if (lower.includes('gemini') || lower.includes('google')) return 'Google';
  if (lower.includes('llama') || lower.includes('meta')) return 'Meta';
  if (lower.includes('mistral')) return 'Mistral';
  if (lower.includes('qwen')) return 'Alibaba';
  if (lower.includes('deepseek')) return 'DeepSeek';
  if (lower.includes('grok') || lower.includes('xai')) return 'xAI';
  if (lower.includes('cohere')) return 'Cohere';
  if (lower.includes('phi') || lower.includes('microsoft')) return 'Microsoft';
  // OpenRouter compound IDs: "provider/model"
  const slash = modelId.indexOf('/');
  if (slash > 0) return modelId.slice(0, slash);
  return 'Unknown';
}
