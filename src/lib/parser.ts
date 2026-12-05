import type { TacticalFields } from '@/types';

// Strips markdown bold/italic markers and colons so labels like
// **THREAT PRIORITY:** or *RECOMMENDED WEAPON/ACTION:* still match.
function cleanLabel(text: string): string {
  return text.replace(/\*+/g, '').replace(/_+/g, '');
}

export function parseTacticalFields(text: string): TacticalFields {
  const clean = cleanLabel(text);

  const threatMatch = clean.match(/THREAT\s+PRIORITY[:\s]+(\d+(?:\.\d+)?)/i);
  let threatPriority: number | null = null;
  if (threatMatch) {
    const val = parseFloat(threatMatch[1]);
    threatPriority = Math.min(10, Math.max(1, Math.round(val)));
  }

  // Match "RECOMMENDED WEAPON/ACTION:" or "RECOMMENDED WEAPON:" or "RECOMMENDED ACTION:"
  const weaponMatch = clean.match(/RECOMMENDED\s+(?:WEAPON(?:\s*\/\s*ACTION)?|ACTION)[:\s]+(.+)/i);
  const recommendedWeapon: string | null = weaponMatch
    ? weaponMatch[1].replace(/\*+/g, '').trim()
    : null;

  const coverMatch = clean.match(/COVER\s+PROTOCOL[:\s]+(.+)/i);
  const coverProtocol: string | null = coverMatch
    ? coverMatch[1].replace(/\*+/g, '').trim()
    : null;

  const confidenceMatch = clean.match(/CONFIDENCE\s+LEVEL[:\s]+(\d+(?:\.\d+)?)\s*%?/i);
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
