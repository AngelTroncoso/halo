import type { TacticalFields } from '@/types';

export function parseTacticalFields(text: string): TacticalFields {
  const threatMatch = text.match(/THREAT\s+PRIORITY[:\s]+(\d+(?:\.\d+)?)/i);
  let threatPriority: number | null = null;
  if (threatMatch) {
    const val = parseFloat(threatMatch[1]);
    threatPriority = Math.min(10, Math.max(1, Math.round(val)));
  }

  const weaponMatch = text.match(/RECOMMENDED\s+(?:WEAPON|ACTION)[:\s]+(.+)/i);
  const recommendedWeapon: string | null = weaponMatch ? weaponMatch[1].trim() : null;

  const coverMatch = text.match(/COVER\s+PROTOCOL[:\s]+(.+)/i);
  const coverProtocol: string | null = coverMatch ? coverMatch[1].trim() : null;

  const confidenceMatch = text.match(/CONFIDENCE\s+LEVEL[:\s]+(\d+(?:\.\d+)?)\s*%?/i);
  let confidenceLevel: number | null = null;
  if (confidenceMatch) {
    const val = parseFloat(confidenceMatch[1]);
    confidenceLevel = Math.min(100, Math.max(0, Math.round(val)));
  }

  return { threatPriority, recommendedWeapon, coverProtocol, confidenceLevel };
}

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
