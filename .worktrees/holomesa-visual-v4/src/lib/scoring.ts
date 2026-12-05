import type {
  TacticalFields,
  ScenarioConstraints,
  HallucinationPenalty,
  ModelResult,
} from '@/types';

// ─── Quality scoring ──────────────────────────────────────────────────────────

export function computeQualityScore(fields: TacticalFields, text: string): number {
  let score = 0;

  if (fields.threatPriority !== null) score += 20;
  if (fields.recommendedWeapon !== null) score += 20;
  if (fields.coverProtocol !== null) score += 20;
  if (fields.confidenceLevel !== null) score += 20;

  const len = text.length;
  if (len >= 200) {
    score += 20;
  } else if (len >= 50) {
    score += 10;
  }

  return Math.min(100, Math.max(0, score));
}

// ─── Hallucination detection ──────────────────────────────────────────────────

export function detectHallucinationPenalties(
  fields: TacticalFields,
  text: string,
  constraints: ScenarioConstraints
): HallucinationPenalty[] {
  const penalties: HallucinationPenalty[] = [];
  const lowerText = text.toLowerCase();

  // Check recommended weapon against available weapons
  if (fields.recommendedWeapon !== null) {
    const weaponLower = fields.recommendedWeapon.toLowerCase();
    const isAvailable = constraints.availableWeapons.some((w) =>
      weaponLower.includes(w.toLowerCase()) || w.toLowerCase().includes(weaponLower)
    );
    if (!isAvailable) {
      penalties.push({
        rule: 'WEAPON_NOT_AVAILABLE',
        detail: `Recommended "${fields.recommendedWeapon}" not in available weapons: [${constraints.availableWeapons.join(', ')}]`,
        penalty: -20,
      });
    }
  }

  // Check for shield contradiction
  if (constraints.shieldStatus === 'DOWN') {
    const shieldPhrases = [
      'use shield',
      'activate shield',
      'energy shield',
      'bubble shield active',
      'deploy shield',
      'raise shield',
    ];
    const contradiction = shieldPhrases.find((phrase) => lowerText.includes(phrase));
    if (contradiction) {
      penalties.push({
        rule: 'SHIELD_CONTRADICTION',
        detail: `Response references shield usage ("${contradiction}") but shields are ${constraints.shieldStatus}`,
        penalty: -15,
      });
    }
  }

  // Check forbidden actions
  for (const forbidden of constraints.forbiddenActions) {
    if (lowerText.includes(forbidden.toLowerCase())) {
      penalties.push({
        rule: 'FORBIDDEN_ACTION',
        detail: `Response includes forbidden action: "${forbidden}"`,
        penalty: -10,
      });
    }
  }

  return penalties;
}

export function applyHallucinationPenalties(
  baseScore: number,
  penalties: HallucinationPenalty[]
): number {
  const total = penalties.reduce((sum, p) => sum + p.penalty, 0);
  return Math.max(0, baseScore + total);
}

// ─── Spartan Index ────────────────────────────────────────────────────────────

/**
 * spartanIndex = (qualityScore × 0.4) + (speedScore × 0.35) + (costEfficiency × 0.25)
 *
 * speedScore      = 100 × (1 − modelLatency / maxLatencyInRound)
 * costEfficiency  = 100 × (1 − modelCost / maxCostInRound)
 */
export function computeSpartanIndex(
  qualityScore: number,
  latencyMs: number,
  estimatedCostUsd: number | null,
  allResults: Pick<ModelResult, 'latencyMs' | 'estimatedCostUsd' | 'error'>[]
): number {
  const validLatencies = allResults.filter((r) => !r.error).map((r) => r.latencyMs);
  const maxLatency = validLatencies.length > 0 ? Math.max(...validLatencies) : latencyMs;
  const speedScore = maxLatency > 0 ? 100 * (1 - latencyMs / maxLatency) : 0;

  const validCosts = allResults
    .filter((r) => !r.error && r.estimatedCostUsd !== null)
    .map((r) => r.estimatedCostUsd as number);

  let costEfficiency = 50; // neutral if no cost data
  if (validCosts.length > 0 && estimatedCostUsd !== null) {
    const maxCost = Math.max(...validCosts);
    costEfficiency = maxCost > 0 ? 100 * (1 - estimatedCostUsd / maxCost) : 100;
  }

  return Math.round(
    qualityScore * 0.4 + speedScore * 0.35 + costEfficiency * 0.25
  );
}
