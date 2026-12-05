import type { TacticalFields } from '@/types';

// Strips markdown bold/italic markers and colons so labels like
// **THREAT PRIORITY:** or *RECOMMENDED WEAPON/ACTION:* still match.
function cleanLabel(text: string): string {
  return text.replace(/\*+/g, '').replace(/_+/g, '');
}

export function parseTacticalFields(text: string): TacticalFields {
  const clean = cleanLabel(text);

  // Match English: THREAT PRIORITY or Spanish: PRIORIDAD DE AMENAZA
  const threatMatch = clean.match(
    /(?:THREAT\s+PRIORITY|PRIORIDAD\s+DE\s+AMENAZA)[:\s]+(\d+(?:\.\d+)?)/i
  );
  let threatPriority: number | null = null;
  if (threatMatch) {
    const val = parseFloat(threatMatch[1]);
    threatPriority = Math.min(10, Math.max(1, Math.round(val)));
  }

  // Match English: RECOMMENDED WEAPON/ACTION or Spanish: ARMA/ACCIÓN RECOMENDADA
  const weaponMatch = clean.match(
    /(?:RECOMMENDED\s+(?:WEAPON(?:\s*\/\s*ACTION)?|ACTION)|ARMA(?:\s*\/\s*ACCI[OÓ]N)?\s+RECOMENDADA?)[:\s]+(.+)/i
  );
  const recommendedWeapon: string | null = weaponMatch
    ? weaponMatch[1].replace(/\*+/g, '').trim()
    : null;

  // Match English: COVER PROTOCOL or Spanish: PROTOCOLO DE COBERTURA
  const coverMatch = clean.match(
    /(?:COVER\s+PROTOCOL|PROTOCOLO\s+DE\s+COBERTURA)[:\s]+(.+)/i
  );
  const coverProtocol: string | null = coverMatch
    ? coverMatch[1].replace(/\*+/g, '').trim()
    : null;

  // Match English: CONFIDENCE LEVEL or Spanish: NIVEL DE CONFIANZA
  const confidenceMatch = clean.match(
    /(?:CONFIDENCE\s+LEVEL|NIVEL\s+DE\s+CONFIANZA)[:\s]+(\d+(?:\.\d+)?)\s*%?/i
  );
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
