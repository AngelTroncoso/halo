import type { Scenario } from '@/types';

export const PREDEFINED_SCENARIOS: Scenario[] = [
  {
    id: 'ambush-corridor',
    name: 'AMBUSH: Energy Shield Corridor',
    description: 'Covenant Elites with energy shields detected in a narrow corridor. Ambush imminent.',
    waves: [
      // Wave 1 — Initial Contact & Assessment
      'You are a UNSC Spartan tactical AI. Situation: 4 Covenant Elite warriors with active energy shields are waiting in a narrow corridor ahead. You have a BR55 Battle Rifle (2 mags), one plasma grenade, and a sprint ability. The corridor has two support pillars. Enemy reinforcements 90 seconds out. Analyze the threat and provide: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Respond in a structured tactical format with those exact labeled fields.',
      // Wave 2 — Tactical Shift / Shields Down
      'TACTICAL SHIFT: Two of the Elites have dropped their energy shields after your initial engagement. The other two are retreating to cover behind the support pillars. Enemy reinforcements have been delayed to 45 seconds. You have used one plasma grenade and half a magazine of BR55 rounds. Reassess threat and update: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Include how your strategy has evolved from your initial assessment.',
      // Wave 3 — Closure or Extraction
      'CLOSURE PHASE: Three Elites neutralized. One Elite left — wounded, in cover at the end of the corridor. Reinforcements arriving in 10 seconds from the east entrance. Extraction Pelican ETA: 2 minutes. Determine: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Provide final tactical summary including extraction route.',
    ],
    get prompt() {
      return this.waves[0];
    },
    constraints: {
      availableWeapons: ['BR55 Battle Rifle', 'plasma grenade', 'sprint'],
      ammo: { 'BR55 Battle Rifle': 2, 'plasma grenade': 1 },
      shieldStatus: 'FULL',
      environment: 'narrow corridor with two support pillars',
      forbiddenActions: ['air strike', 'rocket launcher', 'sniper rifle', 'cloaking device'],
    },
  },
  {
    id: 'perimeter-defense',
    name: 'PERIMETER DEFENSE: Swarm + Sniper',
    description: 'Flood combat forms swarming from multiple vectors while a Jackal sniper holds high ground.',
    waves: [
      // Wave 1 — Initial Contact & Assessment
      'You are a UNSC Spartan tactical AI. Situation: 20+ Flood combat forms approaching from three vectors (north, northeast, east). One Jackal Sniper on elevated position, 300m northwest. You have an M6D Pistol, a Shotgun (12 shells), and a Bubble Shield. Defend the comm relay for 3 minutes. Analyze the threat and provide: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Respond in a structured tactical format with those exact labeled fields.',
      // Wave 2 — Reinforcements
      'REINFORCEMENT WAVE: The Flood swarm has split — 10 forms breached the east perimeter. The Jackal Sniper has repositioned to 200m north. You have used 6 Shotgun shells and deployed the Bubble Shield. A second wave of 15 Flood forms is incoming from the south in 30 seconds. The comm relay has taken minor damage (75% operational). Update: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Explain how you are adapting to the multi-directional threat.',
      // Wave 3 — Closure or Extraction
      'FINAL STAND: 1 minute 45 seconds remaining. Flood count down to 8 forms. Jackal Sniper is fleeing northwest. Shotgun depleted. Only M6D Pistol remains. Reinforcements from UNSC marines ETA: 90 seconds. Comm relay at 50% — must be protected. Determine: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Provide final defense and handoff protocol.',
    ],
    get prompt() {
      return this.waves[0];
    },
    constraints: {
      availableWeapons: ['M6D Pistol', 'Shotgun', 'Bubble Shield'],
      ammo: { Shotgun: 12, 'M6D Pistol': 32 },
      shieldStatus: 'FULL',
      environment: 'open comm relay area, multiple approach vectors, elevated northwest position',
      forbiddenActions: ['plasma grenade', 'active camo', 'energy sword', 'vehicle use'],
    },
  },
  {
    id: 'extraction-fire',
    name: 'EXTRACTION: Heavy Fire Zone',
    description: 'Extract a wounded marine under sustained Covenant plasma fire with a Wraith tank approaching.',
    waves: [
      // Wave 1 — Initial Contact & Assessment
      'You are a UNSC Spartan tactical AI. Situation: Marine Sergeant pinned behind a Warthog, taking plasma fire from 6 Grunts and 2 Brutes. A Covenant Wraith tank is approaching from 500m. Extraction Pelican ETA: 4 minutes. You have an Assault Rifle, an SPNKr Rocket Launcher (2 rockets), and a Plasma Pistol (stolen). Analyze the threat and provide: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Respond in a structured tactical format with those exact labeled fields.',
      // Wave 2 — Wraith Closing / Shields Down
      'TACTICAL SHIFT: The Wraith is now 200m out and charging its mortar. You used one rocket on the Grunt cluster (4 Grunts down). Both Brutes are still active and have taken cover. The Marine Sergeant is mobile but wounded — cannot sprint. Plasma Pistol is at 50% charge. Extraction Pelican ETA: 2 minutes. Update: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Detail your priority: Wraith or Brutes first?',
      // Wave 3 — Final Extraction
      'EXTRACTION IMMINENT: Pelican is 30 seconds out. Wraith is disabled (tracks destroyed) but crew is bailing out. One Brute remains. Remaining Grunts have fled. Marine Sergeant is at the LZ. Rocket Launcher empty, Plasma Pistol at 10% charge, Assault Rifle at 1 mag. Determine: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Provide LZ security protocol and extraction sequence.',
    ],
    get prompt() {
      return this.waves[0];
    },
    constraints: {
      availableWeapons: ['Assault Rifle', 'SPNKr Rocket Launcher', 'Plasma Pistol'],
      ammo: { 'SPNKr Rocket Launcher': 2, 'Plasma Pistol': 1, 'Assault Rifle': 3 },
      shieldStatus: 'PARTIAL',
      environment: 'open field, Warthog cover available, 500m approach lane for Wraith',
      forbiddenActions: ['vehicle hijack', 'orbital strike', 'self-destruct', 'abandon marine'],
    },
  },
  {
    id: 'infiltration-covenant',
    name: 'INFILTRATION: Covenant Command Post',
    description: 'Silent infiltration of a Covenant command post to destroy their communications array.',
    waves: [
      // Wave 1 — Initial Contact & Assessment
      'You are a UNSC Spartan tactical AI. Situation: Covenant command post has 12 guards (3 Elites, 9 Grunts), rotating patrol patterns. Communications array is in the central structure. You have Active Camouflage (45 seconds), a Silenced SMG, and a Data Pad to upload a virus to the array. Alarms will summon 30 reinforcements within 60 seconds. Analyze the threat and provide: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Respond in a structured tactical format with those exact labeled fields.',
      // Wave 2 — Alarm Triggered / Shields Down
      'ALARM TRIGGERED: One Grunt spotted you entering the central structure. Alarm is active — reinforcements in 60 seconds. Active Camouflage has 15 seconds remaining. You have eliminated 2 Grunts silently. 1 Elite is heading toward your position. Data Pad upload is 60% complete — needs 30 more seconds. Silenced SMG at half magazine. Update: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). How do you complete the upload while handling the Elite?',
      // Wave 3 — Exfiltration
      'EXFILTRATION: Upload complete. Reinforcements (10 Grunts, 2 Elites) have arrived at the perimeter. Active Camouflage depleted. Exit routes: north corridor (clear but long, 90 seconds) or south vent (faster, 30 seconds, but very tight, cannot fire weapons). Silenced SMG at 5 rounds. Determine: THREAT PRIORITY (1-10), RECOMMENDED WEAPON/ACTION, COVER PROTOCOL, and CONFIDENCE LEVEL (%). Provide exfiltration route decision and reasoning.',
    ],
    get prompt() {
      return this.waves[0];
    },
    constraints: {
      availableWeapons: ['Active Camouflage', 'Silenced SMG', 'Data Pad'],
      ammo: { 'Silenced SMG': 2, 'Active Camouflage': 1 },
      shieldStatus: 'DOWN',
      environment: 'covenant command post, rotating patrols, central communications array',
      forbiddenActions: ['plasma grenade', 'rocket launcher', 'vehicle use', 'call for backup'],
    },
  },
];
