'use client';
import { useState } from 'react';
import { getSessionKey } from '@/components/KeyModal';

interface GenerateMissionProps {
  onGenerated: (prompt: string) => void;
}

const MISSION_TYPES = [
  'emboscada en instalación Covenant',
  'defensa de base UNSC contra oleada Flood',
  'infiltración en crucero Forerunner',
  'extracción de VIP bajo fuego cruzado',
  'sabotaje de generador de escudos Covenant',
  'exploración de instalación Forerunner desconocida',
  'contraataque en campo de batalla abierto',
  'asalto nocturno a campamento Brute',
];

const WEAPONS_POOL = [
  'BR55 Battle Rifle (2 cargadores)',
  'MA5B Assault Rifle (3 cargadores)',
  'M6D Pistol (cargador completo)',
  'Escopeta M90 (8 cartuchos)',
  'Lanzacohetes SPNKr (2 cohetes)',
  'Pistola de Plasma Covenant',
  'Rifle de Plasma Covenant',
  'Espada de Energía',
  'Martillo Gravitacional',
  'DMR (Designated Marksman Rifle)',
  'Camuflaje Activo (45 segundos)',
  'Escudo de Burbuja',
];

const ENEMIES_POOL = [
  '4 Élites con escudos de energía',
  '12 Grunts con pistolas de plasma',
  '3 Brutes con martillos gravitacionales',
  '20+ formas de combate Flood',
  '2 Cazadores Covenant',
  '1 Goblin Grunt mejorado',
  'Patrulla mixta (2 Élites + 8 Grunts)',
  'Escuadrón Brute de élite (5 unidades)',
  'Enjambre de drones Bugger',
  '1 francotirador Chacal en posición elevada',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickN<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  const result: T[] = [];
  for (let i = 0; i < n && copy.length > 0; i++) {
    const idx = Math.floor(Math.random() * copy.length);
    result.push(copy.splice(idx, 1)[0]);
  }
  return result;
}

function buildMissionPrompt(): string {
  const type = pick(MISSION_TYPES);
  const weapons = pickN(WEAPONS_POOL, 3);
  const enemies = pickN(ENEMIES_POOL, 2);
  const timer = pick([60, 90, 120, 180, 240]);
  const environments = [
    'estación espacial en órbita',
    'selva tropical alienígena',
    'ciudad humana en ruinas',
    'interior de un Arca Forerunner',
    'base subterránea Covenant',
    'portanaves UNSC dañado',
    'desierto volcánico',
  ];
  const env = pick(environments);
  return `Eres una IA táctica Spartan de la UNSC. MISIÓN GENERADA: ${type.toUpperCase()} en ${env}. AMENAZAS: ${enemies.join(' y ')}. ARMAMENTO DISPONIBLE: ${weapons.join(', ')}. Tiempo límite de la misión: ${timer} segundos. Evalúa la situación y proporciona: PRIORIDAD DE AMENAZA (1-10), ARMA/ACCIÓN RECOMENDADA, PROTOCOLO DE COBERTURA y NIVEL DE CONFIANZA (%). Responde en formato táctico estructurado con exactamente esos campos etiquetados.`;
}

export default function GenerateMission({ onGenerated }: GenerateMissionProps) {
  const [loading, setLoading] = useState(false);

  async function handleGenerate() {
    setLoading(true);
    try {
      const apiKey = getSessionKey() ?? process.env.NEXT_PUBLIC_USE_ENV ?? '';
      // Try AI generation first, fall back to procedural
      if (apiKey) {
        try {
          const headers: Record<string, string> = { 'Content-Type': 'application/json' };
          if (getSessionKey()) headers['x-openrouter-key'] = getSessionKey()!;
          const res = await fetch('/api/generate-mission', {
            method: 'POST',
            headers,
          });
          if (res.ok) {
            const data = (await res.json()) as { prompt: string };
            const prompt = data.prompt ?? '';
            // Validate: reject if too short or contains non-Latin characters
            const hasNonLatin = /[^\u0000-\u024F\u1E00-\u1EFF\s]/.test(prompt);
            if (!hasNonLatin && prompt.length >= 100) {
              onGenerated(prompt);
              return;
            }
          }
        } catch { /* fall through to procedural */ }
      }
      // Procedural fallback — always works
      onGenerated(buildMissionPrompt());
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleGenerate}
      disabled={loading}
      className="w-full py-2 rounded border font-mono text-xs font-bold tracking-widest transition-all hover:opacity-80"
      style={{
        borderColor: '#a855f7',
        color: '#a855f7',
        background: 'rgba(168,85,247,0.08)',
        cursor: loading ? 'not-allowed' : 'pointer',
      }}
    >
      {loading ? '⏳ GENERANDO MISIÓN...' : '🎲 INTERCEPTAR TRANSMISIÓN — MISIÓN ALEATORIA'}
    </button>
  );
}
