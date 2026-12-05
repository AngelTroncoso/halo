import type { Scenario } from '@/types';

export const PREDEFINED_SCENARIOS: Scenario[] = [
  {
    id: 'ambush-corridor',
    name: 'EMBOSCADA: Corredor de Escudos de Energía',
    description: 'Élites Covenant con escudos de energía detectados en un pasillo estrecho. Emboscada inminente.',
    waves: [
      // Oleada 1 — Contacto inicial y evaluación
      'Eres una IA táctica Spartan de la UNSC. Situación: 4 guerreros Élite Covenant con escudos de energía activos esperan en un pasillo estrecho al frente. Dispones de un Rifle de Batalla BR55 (2 cargadores), una granada de plasma y la habilidad de sprint. El pasillo cuenta con dos pilares de apoyo. Refuerzos enemigos en 90 segundos. Analiza la amenaza y proporciona: PRIORIDAD DE AMENAZA (1-10), ARMA/ACCIÓN RECOMENDADA, PROTOCOLO DE COBERTURA y NIVEL DE CONFIANZA (%). Responde en formato táctico estructurado con exactamente esos campos etiquetados.',
      // Oleada 2 — Cambio táctico / Escudos caídos
      'CAMBIO TÁCTICO: Dos Élites han bajado sus escudos de energía tras tu contacto inicial. Los otros dos retroceden hacia cobertura detrás de los pilares. Los refuerzos enemigos se han retrasado a 45 segundos. Has utilizado una granada de plasma y medio cargador de BR55. Reasigna la amenaza y actualiza: PRIORIDAD DE AMENAZA (1-10), ARMA/ACCIÓN RECOMENDADA, PROTOCOLO DE COBERTURA y NIVEL DE CONFIANZA (%). Incluye cómo ha evolucionado tu estrategia desde la evaluación inicial.',
      // Oleada 3 — Cierre o extracción
      'FASE DE CIERRE: Tres Élites neutralizados. Un Élite restante — herido, en cobertura al final del pasillo. Refuerzos llegando en 10 segundos por la entrada este. Pelican de extracción ETA: 2 minutos. Determina: PRIORIDAD DE AMENAZA (1-10), ARMA/ACCIÓN RECOMENDADA, PROTOCOLO DE COBERTURA y NIVEL DE CONFIANZA (%). Proporciona resumen táctico final incluyendo ruta de extracción.',
    ],
    get prompt() {
      return this.waves[0];
    },
    constraints: {
      availableWeapons: ['BR55 Battle Rifle', 'plasma grenade', 'sprint'],
      ammo: { 'BR55 Battle Rifle': 2, 'plasma grenade': 1 },
      shieldStatus: 'FULL',
      environment: 'pasillo estrecho con dos pilares de apoyo',
      forbiddenActions: ['ataque aéreo', 'lanzacohetes', 'rifle de francotirador', 'dispositivo de camuflaje'],
    },
  },
  {
    id: 'perimeter-defense',
    name: 'DEFENSA PERIMETRAL: Enjambre + Francotirador',
    description: 'Formas de combate Flood avanzando desde múltiples vectores mientras un francotirador Chacal domina el terreno elevado.',
    waves: [
      // Oleada 1 — Contacto inicial y evaluación
      'Eres una IA táctica Spartan de la UNSC. Situación: Más de 20 formas de combate Flood se aproximan desde tres vectores (norte, noreste, este). Un Francotirador Chacal en posición elevada a 300m al noroeste. Dispones de una Pistola M6D, una Escopeta (12 cartuchos) y un Escudo de Burbuja. Defiende el repetidor de comunicaciones durante 3 minutos. Analiza la amenaza y proporciona: PRIORIDAD DE AMENAZA (1-10), ARMA/ACCIÓN RECOMENDADA, PROTOCOLO DE COBERTURA y NIVEL DE CONFIANZA (%). Responde en formato táctico estructurado con exactamente esos campos etiquetados.',
      // Oleada 2 — Refuerzos
      'OLEADA DE REFUERZOS: El enjambre Flood se ha dividido — 10 formas han roto el perímetro este. El Francotirador Chacal se ha reposicionado a 200m al norte. Has utilizado 6 cartuchos de Escopeta y desplegado el Escudo de Burbuja. Una segunda oleada de 15 formas Flood se aproxima por el sur en 30 segundos. El repetidor de comunicaciones ha sufrido daños menores (75% operativo). Actualiza: PRIORIDAD DE AMENAZA (1-10), ARMA/ACCIÓN RECOMENDADA, PROTOCOLO DE COBERTURA y NIVEL DE CONFIANZA (%). Explica cómo te adaptas a la amenaza multidireccional.',
      // Oleada 3 — Cierre o extracción
      'ÚLTIMA POSICIÓN: 1 minuto 45 segundos restantes. Recuento Flood reducido a 8 formas. El Francotirador Chacal huye al noroeste. Escopeta agotada. Solo queda la Pistola M6D. Refuerzos de marines UNSC ETA: 90 segundos. Repetidor al 50% — debe ser protegido. Determina: PRIORIDAD DE AMENAZA (1-10), ARMA/ACCIÓN RECOMENDADA, PROTOCOLO DE COBERTURA y NIVEL DE CONFIANZA (%). Proporciona protocolo final de defensa y transferencia de mando.',
    ],
    get prompt() {
      return this.waves[0];
    },
    constraints: {
      availableWeapons: ['M6D Pistol', 'Shotgun', 'Bubble Shield'],
      ammo: { Shotgun: 12, 'M6D Pistol': 32 },
      shieldStatus: 'FULL',
      environment: 'área abierta del repetidor de comunicaciones, múltiples vectores de aproximación, posición elevada al noroeste',
      forbiddenActions: ['granada de plasma', 'camuflaje activo', 'espada de energía', 'uso de vehículos'],
    },
  },
  {
    id: 'extraction-fire',
    name: 'EXTRACCIÓN: Zona de Fuego Intenso',
    description: 'Extrae a un marine herido bajo fuego de plasma Covenant sostenido con un tanque Wraith aproximándose.',
    waves: [
      // Oleada 1 — Contacto inicial y evaluación
      'Eres una IA táctica Spartan de la UNSC. Situación: El Sargento de marines está inmovilizado detrás de un Warthog, bajo fuego de plasma de 6 Grunts y 2 Brutes. Un tanque Wraith Covenant se aproxima a 500m. Pelican de extracción ETA: 4 minutos. Dispones de un Rifle de Asalto, un Lanzacohetes SPNKr (2 cohetes) y una Pistola de Plasma (capturada). Analiza la amenaza y proporciona: PRIORIDAD DE AMENAZA (1-10), ARMA/ACCIÓN RECOMENDADA, PROTOCOLO DE COBERTURA y NIVEL DE CONFIANZA (%). Responde en formato táctico estructurado con exactamente esos campos etiquetados.',
      // Oleada 2 — Wraith cerrando distancia / Escudos caídos
      'CAMBIO TÁCTICO: El Wraith está ahora a 200m y cargando su mortero. Usaste un cohete en el grupo de Grunts (4 Grunts eliminados). Ambos Brutes siguen activos y han tomado cobertura. El Sargento de marines puede moverse pero está herido — no puede correr. La Pistola de Plasma al 50% de carga. Pelican de extracción ETA: 2 minutos. Actualiza: PRIORIDAD DE AMENAZA (1-10), ARMA/ACCIÓN RECOMENDADA, PROTOCOLO DE COBERTURA y NIVEL DE CONFIANZA (%). Detalla tu prioridad: ¿Wraith o Brutes primero?',
      // Oleada 3 — Extracción final
      'EXTRACCIÓN INMINENTE: Pelican a 30 segundos. El Wraith está inutilizado (orugas destruidas) pero la tripulación está desembarcando. Un Brute permanece activo. Los Grunts restantes han huido. El Sargento de marines está en la LZ. Lanzacohetes vacío, Pistola de Plasma al 10%, Rifle de Asalto con 1 cargador. Determina: PRIORIDAD DE AMENAZA (1-10), ARMA/ACCIÓN RECOMENDADA, PROTOCOLO DE COBERTURA y NIVEL DE CONFIANZA (%). Proporciona protocolo de seguridad en la LZ y secuencia de extracción.',
    ],
    get prompt() {
      return this.waves[0];
    },
    constraints: {
      availableWeapons: ['Assault Rifle', 'SPNKr Rocket Launcher', 'Plasma Pistol'],
      ammo: { 'SPNKr Rocket Launcher': 2, 'Plasma Pistol': 1, 'Assault Rifle': 3 },
      shieldStatus: 'PARTIAL',
      environment: 'campo abierto, cobertura con Warthog disponible, carril de aproximación de 500m para el Wraith',
      forbiddenActions: ['secuestro de vehículo', 'ataque orbital', 'autodestrucción', 'abandonar al marine'],
    },
  },
  {
    id: 'infiltration-covenant',
    name: 'INFILTRACIÓN: Puesto de Mando Covenant',
    description: 'Infiltración silenciosa en un puesto de mando Covenant para destruir su array de comunicaciones.',
    waves: [
      // Oleada 1 — Contacto inicial y evaluación
      'Eres una IA táctica Spartan de la UNSC. Situación: El puesto de mando Covenant tiene 12 guardias (3 Élites, 9 Grunts) con patrones de patrulla rotativos. El array de comunicaciones está en la estructura central. Dispones de Camuflaje Activo (45 segundos), un SMG Silenciado y un Data Pad para subir un virus al array. Las alarmas invocarán 30 refuerzos en 60 segundos. Analiza la amenaza y proporciona: PRIORIDAD DE AMENAZA (1-10), ARMA/ACCIÓN RECOMENDADA, PROTOCOLO DE COBERTURA y NIVEL DE CONFIANZA (%). Responde en formato táctico estructurado con exactamente esos campos etiquetados.',
      // Oleada 2 — Alarma activada / Escudos caídos
      'ALARMA ACTIVADA: Un Grunt te detectó al entrar en la estructura central. Alarma activa — refuerzos en 60 segundos. El Camuflaje Activo tiene 15 segundos restantes. Has eliminado 2 Grunts en silencio. Un Élite se dirige hacia tu posición. La carga del Data Pad está al 60% — necesita 30 segundos más. SMG Silenciado a medio cargador. Actualiza: PRIORIDAD DE AMENAZA (1-10), ARMA/ACCIÓN RECOMENDADA, PROTOCOLO DE COBERTURA y NIVEL DE CONFIANZA (%). ¿Cómo completas la carga mientras neutralizas al Élite?',
      // Oleada 3 — Exfiltración
      'EXFILTRACIÓN: Carga completada. Refuerzos (10 Grunts, 2 Élites) han llegado al perímetro. Camuflaje Activo agotado. Rutas de salida: corredor norte (despejado pero largo, 90 segundos) o conducto sur (más rápido, 30 segundos, muy estrecho, no se pueden usar armas). SMG Silenciado con 5 rondas. Determina: PRIORIDAD DE AMENAZA (1-10), ARMA/ACCIÓN RECOMENDADA, PROTOCOLO DE COBERTURA y NIVEL DE CONFIANZA (%). Proporciona decisión de ruta de exfiltración y justificación.',
    ],
    get prompt() {
      return this.waves[0];
    },
    constraints: {
      availableWeapons: ['Active Camouflage', 'Silenced SMG', 'Data Pad'],
      ammo: { 'Silenced SMG': 2, 'Active Camouflage': 1 },
      shieldStatus: 'DOWN',
      environment: 'puesto de mando Covenant, patrullas rotativas, array de comunicaciones central',
      forbiddenActions: ['granada de plasma', 'lanzacohetes', 'uso de vehículos', 'solicitar refuerzos'],
    },
  },
];
