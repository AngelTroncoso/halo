# ⚔️ SPARTAN // CORTANA TACTICAL BENCHMARK

```
╔══════════════════════════════════════════════════════════════════════════════╗
║  UNSC TACTICAL AI INTERFACE v4.0 — CLASIFICACIÓN: ULTRA SECRETO            ║
║  CORTANA — IA CLASE SMART, UNSC INFINITY                                   ║
║  "Evalúa. Compara. Domina. — El benchmark de IAs en el universo Halo."     ║
╚══════════════════════════════════════════════════════════════════════════════╝
```

Plataforma de benchmarking táctica para comparar modelos de lenguaje (LLMs) en escenarios de combate contra fuerzas Covenant. Construida con **Next.js 16 App Router**, **TypeScript**, **Tailwind CSS**, **Recharts** y **Three.js (R3F)**. Integración directa con la API de **OpenRouter**.

> *"He analizado 1,2 millones de simulaciones. Solo en esta plataforma los modelos de IA fallan el 40% de las veces en identificar la amenaza correcta. Tú decides cuál pilota al Spartan."*  
> — **CORTANA**, IA Clase Smart, UNSC Infinity

---

## 🚀 DEMO EN VIVO

**[spartan-benchmark.vercel.app](https://spartan-benchmark.vercel.app)** ← desplegado en Vercel

---

## 📡 ESTADO DEL SISTEMA

| Módulo | Estado |
|---|---|
| Hero cinematico + Feature Cards | 🟢 OPERATIVO |
| Streaming SSE en tiempo real | 🟢 OPERATIVO |
| Análisis táctico multi-oleada (3 oleadas) | 🟢 OPERATIVO |
| Vista 3D HOLOMESA (Three.js R3F) | 🟢 OPERATIVO |
| Holograma de Cortana en 3D | 🟢 OPERATIVO |
| Validación anti-alucinaciones | 🟢 OPERATIVO |
| Cortana Intel Report automático | 🟢 OPERATIVO |
| Clases Spartan (II / III / IV) | 🟢 OPERATIVO |
| Leaderboard global + medallas | 🟢 OPERATIVO |
| Audio UNSC procedural | 🟢 OPERATIVO |
| Misión generativa con IA | 🟢 OPERATIVO |
| Sala de Guerra — Replay 3D | 🟢 OPERATIVO |
| Contrarreloj táctico | 🟢 OPERATIVO |
| Tour guiado onboarding | 🟢 OPERATIVO |
| Despliegue Vercel | 🟢 OPERATIVO |

---

## 🛡️ CARACTERÍSTICAS TÁCTICAS

### 1 — Streaming SSE Real + TTFT Auténtico
La ruta `/api/stream` abre conexiones de streaming hacia OpenRouter para todos los modelos en paralelo. Eventos SSE tipados: `ttft`, `chunk`, `done`, `error`. El TTFT (Time to First Token) se mide en milisegundos exactos. Cada tarjeta muestra el texto construyéndose token a token con un temporizador en vivo.

### 2 — BYOK: Trae Tu Propia Clave
Botón **🔑 API KEY** en la cabecera. La clave se guarda solo en `sessionStorage` — nunca en servidor ni código. Se envía como header `x-openrouter-key`. Si no se provee, usa `OPENROUTER_API_KEY` del entorno.

### 3 — Combate Multi-Oleada (3 Oleadas)
Cada escenario ejecuta 3 oleadas consecutivas con historial de conversación acumulado por modelo. Evalúa consistencia estratégica y adaptación bajo presión.

### 4 — Validación Anti-Alucinaciones + Cortana Analysis
Penalizaciones automáticas por alucinaciones (arma no disponible: −20, contradicción de escudos: −15, acción prohibida: −10). Al terminar la misión, **Cortana genera automáticamente** un informe de auditoría en español que detecta errores, inconsistencias y corona al MVP táctico.

### 5 — Kill-Time HUD (TargetIndicator)
Estados visuales por modelo: LOCKED → IMPACT (TTFT) → NEUTRALIZED → MIA, con tiempos exactos.

### 6 — Clases Spartan
Selector de clase antes de cada misión:

| Clase | Escudos | Movilidad | Fuerza | Acceso Tec | Color Armadura |
|---|---|---|---|---|---|
| SPARTAN-II (CLASE JOHN-117) | 10 | 6 | 10 | 8 | Verde oliva |
| SPARTAN-III (CLASE NOBLE) | 6 | 10 | 7 | 7 | Bronce |
| SPARTAN-IV (CLASE INFINITY) | 7 | 8 | 7 | 10 | Azul oscuro |

Cada clase modifica el system prompt enviado a los modelos y el color de la armadura en la vista 3D.

### 7 — Presets de Escuadrón + Spartan Index™

| Preset | Modelos |
|---|---|
| ⚡ ESCUADRÓN VELOCIDAD | `gpt-4o-mini`, `gemini-2.5-flash`, `llama-3.1-8b` |
| 🧠 RAZONAMIENTO PESADO | `claude-sonnet-4`, `gpt-4o`, `gemini-2.5-pro` |
| 💰 BAJO COSTO | `nemotron-550b:free`, `llama-3.1-8b`, `mistral-nemo` |
| 🏆 TOP FRONTIER | `claude-sonnet-4`, `gpt-4o`, `gemini-2.5-pro`, `deepseek-r1` |

**Fórmula Spartan Index™:**
```
SI = (Calidad × 0.40) + (Velocidad × 0.35) + (Eficiencia × 0.25)
```

### 8 — Telemetría + Reintento Selectivo
Timeout de 30s por modelo. Estados: ONLINE / DEGRADED / MIA / TIMEOUT / RATE_LIMITED. Botón **🔁 REINTENTAR UNIDADES FALLIDAS** para reejecutar solo los modelos con error.

### 9 — Vista 3D HOLOMESA (Three.js R3F)
Arena táctica permanentemente visible bajo el dashboard:
- Spartan MJOLNIR con armadura PBR (verde oliva, visor ámbar `MeshPhysicalMaterial`)
- 3 enemigos Covenant con escudos de cristal translúcido
- Holograma de Cortana animado (respiración, gesticulación, anillos orbitales)
- 5 luces calibradas + campo de partículas + anillo de borde cian
- Proyectil animado sincronizado con TTFT real
- Modos de cámara: 🌐 ORBIT (libre) / 🗺 TACTICAL (top-down)
- Soporte opcional de modelos `.glb` en `/public/models/`

### 10 — Leaderboard Global 🏆
Tabla acumulada de todas las misiones con ranking por SI promedio, victorias, rachas y medallas: ⚡ VELOCIDAD, ◈ PRECISIÓN, 💰 ECONOMÍA, 🎖 VETERANO, 🏆 CAMPEÓN.

### 11 — Audio UNSC Procedural
Sonidos generados con Web Audio API (sin archivos externos): pitido al iniciar misión, disparo al TTFT, neutralización, Cortana activándose.

### 12 — Misión Generativa 🎲
Botón **INTERCEPTAR TRANSMISIÓN** genera escenarios únicos con IA (`gpt-4o-mini`) o fallback procedural. Nunca la misma misión dos veces.

### 13 — Sala de Guerra — Replay 3D Cinematico
Botón **🗺 SALA DE GUERRA** abre el historial de misiones. Cada misión tiene **▶ REPRODUCIR** que lanza un replay 3D de ~12 segundos: el Spartan dispara en el tiempo exacto del TTFT guardado, los enemigos caen en el tiempo exacto de latencia. Controles: reproducir / pausar / reiniciar.

### 14 — Contrarreloj Táctico ⏱
Timer configurable (30/60/90s). Si un modelo no responde antes de expirar, queda marcado **KIA — TIEMPO AGOTADO**.

### 15 — Tour Onboarding
Botón flotante **◈ GUÍA** con tour de 3 pasos. Se abre automáticamente en la primera visita.

---

## ⚙️ INSTALACIÓN Y CONFIGURACIÓN

### Requisitos
- **Node.js 18+**
- Cuenta en [OpenRouter](https://openrouter.ai) con API key activa (`sk-or-...`)

### Desarrollo local
```bash
git clone https://github.com/AngelTroncoso/halo.git
cd halo
npm install
```

Crea `.env.local`:
```env
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

```bash
npm run dev
```
Abre [http://localhost:3000](http://localhost:3000)

---

## 🚀 DESPLIEGUE EN VERCEL

```
╔══════════════════════════════════════════════════════╗
║  PROTOCOLO DE DESPLIEGUE — SERVIDOR UNSC INFINITY   ║
╚══════════════════════════════════════════════════════╝
```

1. Sube a GitHub (ya en `AngelTroncoso/halo`)
2. Importa en [vercel.com/new](https://vercel.com/new)
3. En **Settings → Environment Variables**:
   ```
   OPENROUTER_API_KEY = sk-or-v1-xxxxxxxx
   ```
4. **Deploy** — Vercel detecta Next.js automáticamente

Cada `git push` a `main` redespliega automáticamente.

---

## 🔫 MODELOS 3D OPCIONALES (.GLB)

La vista 3D funciona con geometría primitiva integrada. Para reemplazar con modelos reales:

| Archivo | Ruta | Función |
|---|---|---|
| `spartan.glb` | `public/models/spartan.glb` | Spartan con armadura real |
| `enemy.glb` | `public/models/enemy.glb` | Covenant Elite real |

Fallback automático si los archivos no existen — sin errores, sin pantallas en blanco.

**Fuentes recomendadas:** [Sketchfab](https://sketchfab.com) — modelos CC0. Normaliza a ~1m de altura en Blender antes de exportar.

---

## 🗂️ ESTRUCTURA DEL PROYECTO

```
halo/
├── public/
│   └── models/              # .glb opcionales
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── benchmark/        # Benchmark sin streaming
    │   │   ├── stream/           # SSE streaming real
    │   │   ├── cortana-analysis/ # Auditoría IA automática
    │   │   └── generate-mission/ # Generador de misiones IA
    │   ├── layout.tsx
    │   └── page.tsx              # Página principal
    ├── components/
    │   ├── holomesa/
    │   │   ├── HolomesaView.tsx      # Canvas R3F principal
    │   │   ├── TacticalArena.tsx     # Arena, luces, partículas
    │   │   ├── SpartanUnit.tsx       # Spartan PBR + animaciones
    │   │   ├── EnemyTargets.tsx      # Covenant + escudos
    │   │   ├── CortanaHologram.tsx   # Holograma Cortana 3D
    │   │   ├── Projectile.tsx        # Proyectil animado
    │   │   ├── HUDOverlay3D.tsx      # Métricas flotantes
    │   │   ├── CameraController.tsx  # ORBIT / TACTICAL
    │   │   ├── ReplayViewer.tsx      # Replay cinematico
    │   │   ├── GltfSpartan.tsx       # Loader GLB Spartan
    │   │   ├── GltfEnemy.tsx         # Loader GLB Enemigo
    │   │   └── ModelErrorBoundary.tsx
    │   ├── HeroSection.tsx       # Hero full-viewport
    │   ├── FeatureCards.tsx      # 6 tarjetas de capacidades
    │   ├── Footer.tsx            # Footer épico UNSC
    │   ├── BenchmarkCharts.tsx   # Gráficos Recharts
    │   ├── ComparisonTable.tsx   # Tabla comparativa
    │   ├── Contrarreloj.tsx      # Timer táctico
    │   ├── GenerateMission.tsx   # Misión aleatoria
    │   ├── KeyModal.tsx          # BYOK modal
    │   ├── Leaderboard.tsx       # Hall of Fame
    │   ├── MissionHistory.tsx    # Historial + exportación
    │   ├── ModelSelector.tsx     # Selector + presets
    │   ├── OnboardingTour.tsx    # Tour 3 pasos
    │   ├── ResultCard.tsx        # Tarjeta por modelo
    │   ├── SalaDeGuerra.tsx      # Modal replay 3D
    │   ├── ScenarioPanel.tsx     # Panel de escenarios
    │   ├── SpartanClassSelector.tsx # Clases SPARTAN
    │   ├── AudioToggle.tsx       # Toggle audio
    │   └── TargetIndicator.tsx   # Kill-time HUD
    ├── lib/
    │   ├── audioUnsc.ts      # Motor de audio UNSC
    │   ├── leaderboard.ts    # Cálculo de ranking
    │   ├── models.ts         # Catálogo de modelos
    │   ├── parser.ts         # Parser bilingüe de campos
    │   ├── scenarios.ts      # Escenarios + oleadas + restricciones
    │   ├── scoring.ts        # Spartan Index + penalizaciones
    │   └── spartanClasses.ts # Clases Spartan
    └── types/
        └── index.ts          # Sistema de tipos completo
```

---

## 🎖️ CRÉDITOS

```
╔══════════════════════════════════════════════════════════════════════════╗
║  DESARROLLADO BAJO DIRECTIVA UNSC-INFINITY-7749                        ║
║  Stack: Next.js 16 · TypeScript · Tailwind · Three.js R3F · Recharts  ║
║  API: OpenRouter — acceso unificado a modelos frontier                 ║
║  Inspirado en: Halo™ — Microsoft / 343 Industries                      ║
║  Clasificación: PROYECTO SPARTAN — USO TÁCTICO AUTORIZADO              ║
╚══════════════════════════════════════════════════════════════════════════╝
```

> *"Termina la tarea."*  
> — **John-117**, Jefe Maestro, SPARTAN-II

---

*Este proyecto no está afiliado con Microsoft ni 343 Industries. Halo™ es marca registrada de Microsoft Corporation.*
