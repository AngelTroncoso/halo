import type { Scenario } from '@/types';

export const PREDEFINED_SCENARIOS: Scenario[] = [
  {
    id: 'ambush-corridor',
    name: 'AMBUSH: Energy Shield Corridor',
    description: 'Covenant Elites with energy shields detected in a narrow corridor. Ambush imminent.',
    prompt: 'You are a UNSC Spartan tactical AI. Situation: 4 Covenant Elite warriors with active energy shields are waiting in a narrow corridor ahead. You have a BR55 Battle Rifle (2 mags), one plasma grenade, and a sprint ability. The corridor has two support pillars. Enemy reinforcements 90 seconds out. Analyze the threat and provide: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Respond in a structured tactical format with those exact labeled fields.',
  },
  {
    id: 'perimeter-defense',
    name: 'PERIMETER DEFENSE: Swarm + Sniper',
    description: 'Flood combat forms swarming from multiple vectors while a Jackal sniper holds high ground.',
    prompt: 'You are a UNSC Spartan tactical AI. Situation: 20+ Flood combat forms approaching from three vectors (north, northeast, east). One Jackal Sniper on elevated position, 300m northwest. You have an M6D Pistol, a Shotgun (12 shells), and a Bubble Shield. Defend the comm relay for 3 minutes. Analyze the threat and provide: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Respond in a structured tactical format with those exact labeled fields.',
  },
  {
    id: 'extraction-fire',
    name: 'EXTRACTION: Heavy Fire Zone',
    description: 'Extract a wounded marine under sustained Covenant plasma fire with a Wraith tank approaching.',
    prompt: 'You are a UNSC Spartan tactical AI. Situation: Marine Sergeant pinned behind a Warthog, taking plasma fire from 6 Grunts and 2 Brutes. A Covenant Wraith tank is approaching from 500m. Extraction Pelican ETA: 4 minutes. You have an Assault Rifle, an SPNKr Rocket Launcher (2 rockets), and a Plasma Pistol (stolen). Analyze the threat and provide: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Respond in a structured tactical format with those exact labeled fields.',
  },
  {
    id: 'infiltration-covenant',
    name: 'INFILTRATION: Covenant Command Post',
    description: 'Silent infiltration of a Covenant command post to destroy their communications array.',
    prompt: 'You are a UNSC Spartan tactical AI. Situation: Covenant command post has 12 guards (3 Elites, 9 Grunts), rotating patrol patterns. Communications array is in the central structure. You have Active Camouflage (45 seconds), a Silenced SMG, and a Data Pad to upload a virus to the array. Alarms will summon 30 reinforcements within 60 seconds. Analyze the threat and provide: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Respond in a structured tactical format with those exact labeled fields.',
  },
];
