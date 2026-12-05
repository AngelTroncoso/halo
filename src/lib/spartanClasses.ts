export interface SpartanClass {
  id: 'spartan-ii' | 'spartan-iii' | 'spartan-iv'
  name: string
  codename: string
  description: string
  color: string
  stats: {
    shields: number
    mobility: number
    strength: number
    techAccess: number
  }
  promptBonus: string
  armorColor: string
}

export const SPARTAN_CLASSES: SpartanClass[] = [
  {
    id: 'spartan-ii',
    name: 'SPARTAN-II',
    codename: 'CLASE JOHN-117',
    description: 'Los Spartans más letales jamás creados. Aumentados genéticamente desde la infancia, con armadura MJOLNIR Gen2. Escudos de energía máximos, fuerza sobrehumana.',
    color: '#00d4ff',
    stats: { shields: 10, mobility: 6, strength: 10, techAccess: 8 },
    promptBonus: 'Eres un Spartan-II con armadura MJOLNIR Gen2. Tus escudos de energía son máximos (100%), tu fuerza es sobrehumana. Tienes acceso a munición adicional (+1 cargador extra) y tu armadura puede resistir un impacto directo de plasma antes de caer.',
    armorColor: '#2d4a1e',
  },
  {
    id: 'spartan-iii',
    name: 'SPARTAN-III',
    codename: 'CLASE NOBLE',
    description: 'Operativos de alto riesgo, desplegados en misiones suicidas. Armadura SPI más ligera, mayor movilidad táctica. Expertos en guerra de guerrillas.',
    color: '#f59e0b',
    stats: { shields: 6, mobility: 10, strength: 7, techAccess: 7 },
    promptBonus: 'Eres un Spartan-III con armadura SPI (Semi-Powered Infiltration). Tus escudos son parciales (60%), pero tu movilidad es máxima — puedes flanquear y reposicionarte el doble de rápido. Tienes acceso a camuflaje activo por 15 segundos adicionales si lo mencionas en tu estrategia.',
    armorColor: '#7c5a1e',
  },
  {
    id: 'spartan-iv',
    name: 'SPARTAN-IV',
    codename: 'CLASE INFINITY',
    description: 'Voluntarios adultos con tecnología MJOLNIR Gen2 avanzada. Acceso a sistemas de armas especializados y drones de reconocimiento. Versátiles y adaptables.',
    color: '#3b82f6',
    stats: { shields: 7, mobility: 8, strength: 7, techAccess: 10 },
    promptBonus: 'Eres un Spartan-IV con armadura MJOLNIR Gen2 personalizada. Tus escudos son altos (75%), tienes acceso a un dron de reconocimiento TRACKER (revela posiciones enemigas), un traje de visión mejorada y puedes solicitar un drop de munición una vez por misión.',
    armorColor: '#1a2a4a',
  },
]
