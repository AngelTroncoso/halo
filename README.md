# ⚔️ SPARTAN // CORTANA TACTICAL BENCHMARK

```
╔══════════════════════════════════════════════════════════════════╗
║  UNSC TACTICAL AI INTERFACE — CLASIFICACIÓN: ULTRA SECRETO      ║
║  CORTANA v4.0 — INTERFAZ DE EVALUACIÓN DE UNIDADES DE IA        ║
║  "Si el índice es bajo, el Spartan muere. Sin excepciones."      ║
╚══════════════════════════════════════════════════════════════════╝
```

Plataforma de benchmarking táctica para comparar modelos de lenguaje (LLMs) en escenarios de combate contra fuerzas Covenant. Construida con **Next.js 16 App Router**, **TypeScript**, **Tailwind CSS**, **Recharts** y **Three.js (R3F)**. Integración directa con la API de **OpenRouter**.

> *"He analizado 1,2 millones de simulaciones de combate. Solo en esta aplicación, los modelos de IA fallan el 40% de las veces en identificar la amenaza correcta. Tú decides cuál pilota al Spartan."*
> — **CORTANA**, IA Clase Smart, UNSC Infinity

---

## 📡 ESTADO DEL SISTEMA

| Módulo | Estado |
|--------|--------|
| Streaming SSE en tiempo real | 🟢 OPERATIVO |
| Análisis táctico multi-oleada | 🟢 OPERATIVO |
| Vista 3D HOLOMESA | 🟢 OPERATIVO |
| Validación anti-alucinaciones | 🟢 OPERATIVO |
| Cortana Intel Report | 🟢 OPERATIVO |
| Despliegue Vercel | 🟢 OPERATIVO |

---

## 🛡️ CARACTERÍSTICAS TÁCTICAS

### 1 — Streaming SSE Real + TTFT Auténtico

La ruta `/api/stream` abre una conexión de streaming hacia OpenRouter (`stream: true`) para todos los modelos seleccionados en paralelo. Cada modelo emite eventos SSE tipados:

| Evento | Payload |
|--------|---------|
| `ttft` | `{ modelId, ttft_ms }` — dispara al primer token recibido |
| `chunk` | `{ modelId, text }` — cada fragmento de texto en tiempo real |
| `done` | `{ modelId, totalMs, promptTokens, completionTokens, cost }` |
| `error` | `{ modelId, error, status }` — error HTTP, timeout o JSON inválido |

El **TTFT (Time to First Token)** es la diferencia entre el primer delta no vacío y el inicio de la solicitud. Cada `ResultCard` muestra el texto construyéndose token a token, un temporizador en vivo y el badge TTFT en el instante en que llega.

---

### 2 — BYOK: Trae Tu Propia Clave

Haz clic en **🔑 API KEY** en la cabecera para abrir el modal de clave. Tu clave se guarda **únicamente en `sessionStorage`** — se borra al cerrar la pestaña, jamás en `localStorage` ni en el servidor.

Cada llamada a la API lee la clave de sesión y la envía como header `x-openrouter-key`. El servidor la prioriza sobre la variable de entorno. Si ninguna está disponible, la API responde `401`.

> ⚠️ **Protocolo de seguridad:** La clave nunca se registra en logs, no se envía a ningún servidor fuera de `openrouter.ai` y no aparece en ningún commit del repositorio.

---

### 3 — Combate Multi-Oleada (3 Oleadas Dinámicas)

Cada escenario predefinido ejecuta **3 oleadas consecutivas** con contexto acumulado:

| Oleada | Descripción |
|--------|-------------|
| **Oleada 1** | Contacto inicial y evaluación de amenaza |
| **Oleada 2** | Cambio táctico — escudos caídos o refuerzos Covenant |
| **Oleada 3** | Cierre de combate o extracción bajo fuego |

La respuesta de cada modelo en la Oleada 1 se incluye como historial en la Oleada 2, y así sucesivamente. Esto evalúa **consistencia estratégica** y **adaptación bajo presión**. Los escenarios personalizados se ejecutan como misión de oleada única.

---

### 4 — Validación Determinista + Informe Cortana

Cada escenario define restricciones explícitas:

```typescript
constraints: {
  availableWeapons: string[]        // Armamento disponible
  ammo: Record<string, number>      // Munición por arma
  shieldStatus: 'FULL' | 'PARTIAL' | 'DOWN'
  environment: string               // Entorno de combate
  forbiddenActions: string[]        // Acciones prohibidas
}
```

El motor de puntuación aplica penalizaciones automáticas por **alucinaciones**:

| Regla de penalización | Puntos |
|----------------------|--------|
| Arma recomendada fuera del inventario | −20 pts |
| Contradicción con estado de escudos | −15 pts |
| Cada acción prohibida detectada en la respuesta | −10 pts |

Tras completar una misión, el botón **🤖 CORTANA ANALYSIS** envía todas las respuestas al modelo `google/gemini-2.0-flash-001` para una auditoría IA que identifica inconsistencias, alucinaciones y corona al MVP táctico en el panel **CORTANA INTEL REPORT**.

---

### 5 — Simulación Visual Kill-Time (HUD)

Cada tarjeta de modelo muestra un `TargetIndicator` con cuatro estados:

| Estado | Disparador | Visual |
|--------|-----------|--------|
| `LOCKED` | En espera | Ámbar pulsante `⊕` |
| `IMPACT` | Primer token recibido | Rojo destellante `✦` + TTFT |
| `NEUTRALIZED` | Respuesta completa válida | Verde estable `✓` + tiempo total |
| `MIA` | Error / sin respuesta | Rojo fijo `✗` |

Los tiempos se muestran como `⚡ {ttft_ms}ms primer impacto` y `☠ {total_ms}ms neutralizado`.

---

### 6 — Presets de Escuadrón + Spartan Index

Cuatro botones de selección rápida en el selector de modelos:

| Preset | Unidades |
|--------|---------|
| ⚡ ESCUADRÓN VELOCIDAD | `gpt-4o-mini`, `gemini-2.0-flash`, `llama-3.1-8b` |
| 🧠 RAZONAMIENTO PESADO | `claude-3.5-sonnet`, `gpt-4o`, `gemini-2.5-pro` |
| 💰 BAJO COSTO | `llama-3.1-8b`, `mistral-7b`, `gemini-2.0-flash` |
| 🏆 TOP FRONTIER | `claude-3.5-sonnet`, `gpt-4o`, `gemini-2.5-pro`, `llama-3.1-70b` |

**Fórmula del Spartan Index** — índice ponderado de rendimiento táctico:

```
spartanIndex = (calidadTáctica × 0.40) + (velocidad × 0.35) + (eficienciaCosto × 0.25)

velocidad        = 100 × (1 − latenciaModelo / latenciaMaxRonda)
eficienciaCosto  = 100 × (1 − costoModelo / costoMaxRonda)
```

El modelo con mayor Spartan Index recibe la insignia **👑 MVP** en su tarjeta y en la tabla comparativa.

---

### 7 — Telemetría de Estabilidad + Reintento Selectivo

Cada llamada a modelo está protegida por un timeout de 30 segundos (`AbortController`). Estados de enlace:

| Estado | Condición |
|--------|-----------|
| `ONLINE` | Completado con éxito, latencia ≤ 10 s |
| `DEGRADED` | Completado con latencia > 10 s |
| `MIA` | Error de red o sin respuesta |
| `TIMEOUT` | Superó los 30 segundos |
| `RATE_LIMITED` | HTTP 429 — límite de tasa alcanzado |

Si algún modelo falla, aparece el botón **🔁 REINTENTAR UNIDADES FALLIDAS** — solo relanza los modelos con error, sin volver a ejecutar ni cobrar las unidades que ya completaron correctamente.

---

### 8 — Vista 3D HOLOMESA / GAMIFICATION VIEW

Alterna entre **⬛ HUD TABLE** (dashboard táctico) y **🔮 3D COMBAT SIM** (simulación holográfica 3D). La vista 3D se carga de forma diferida (`ssr: false`) para no afectar el rendimiento inicial.

**La arena táctica incluye:**
- Suelo PBR reflectante con grid cian animado y anillo de borde luminoso
- Spartan construido con geometría Three.js: armadura verde oliva, visor ámbar (`MeshPhysicalMaterial`)
- 3 enemigos Covenant con escudos de cristal translúcido (`transmission: 0.85`)
- 5 luces calibradas: ambiental + direccional con sombras 2048 px + 2 rim lights cian/azul + relleno
- Campo de 400 partículas de fondo, paneles de datos y niebla exponencial suave
- Proyectil animado del Spartan al objetivo al recibir el primer token

**Estados de animación conectados a misiones reales:**

| Evento de misión | Animación 3D |
|-----------------|-------------|
| Inicio de misión / oleada | Enemigos ACTIVOS, Spartan en posición de APUNTADO |
| TTFT recibido | Spartan DISPARA, proyectil en vuelo, enemigo IMPACTADO |
| Respuesta completa (calidad > 60) | Enemigo NEUTRALIZADO — cae, se desatura |
| MIA / TIMEOUT | Enemigo ESCAPA, Spartan en estado ALERTA (rojo pulsante) |
| Penalización por alucinación | Banner rojo `⚠ TACTICAL HALLUCINATION DETECTED` |

**Controles de cámara:**
- 🌐 **ORBIT** — cámara libre con arrastre orbital
- 🗺️ **TACTICAL** — vista isométrica elevada, estilo holomesa

---

## ⚙️ INSTALACIÓN Y CONFIGURACIÓN

### Requisitos previos

- **Node.js 18+**
- Cuenta en [OpenRouter](https://openrouter.ai) con una API key activa (`sk-or-...`)

### Desarrollo local

```bash
git clone https://github.com/AngelTroncoso/halo.git
cd halo
npm install
```

Crea el archivo `.env.local` en la raíz del proyecto:

```env
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

---

## 🚀 DESPLIEGUE EN VERCEL

```
╔═══════════════════════════════════════════════════════╗
║  PROTOCOLO DE DESPLIEGUE — SERVIDOR UNSC INFINITY     ║
╚═══════════════════════════════════════════════════════╝
```

1. Sube el repositorio a GitHub (ya está en `AngelTroncoso/halo`).
2. Entra a [vercel.com/new](https://vercel.com/new) e importa el repositorio.
3. En **Settings → Environment Variables**, añade:
   ```
   OPENROUTER_API_KEY = sk-or-v1-xxxxxxxx
   ```
4. Haz clic en **Deploy**.

Cada `git push` a `main` dispara un redeploy automático. La única variable de entorno requerida es `OPENROUTER_API_KEY`.

---

## 🔫 MODELOS 3D OPCIONALES (.GLB)

La vista 3D funciona de inmediato con geometría primitiva integrada. Puedes reemplazarla con modelos `.glb` reales:

| Archivo | Ruta en el proyecto | Función |
|---------|-------------------|---------|
| `spartan.glb` | `public/models/spartan.glb` | Reemplaza la unidad Spartan geométrica |
| `enemy.glb` | `public/models/enemy.glb` | Reemplaza cada objetivo Covenant Elite |

**Fallback automático:** Cada modelo GLB está envuelto en `Suspense` + `ModelErrorBoundary`. Si el archivo no existe, falla al cargar o lanza cualquier error en tiempo de ejecución, la escena vuelve automáticamente a las primitivas geométricas — sin errores 404, sin pantallas en blanco, sin fallos de build.

**Normalización:** Los modelos se centran automáticamente con `Box3` y se escalan para que el Spartan mida ~3 unidades y cada enemigo ~2.5 unidades, posicionados sobre el suelo de la arena (`y=0`). Para mejores resultados, exporta tus modelos orientados hacia `+Z`, con la base de los pies en `y=0` y altura aproximada de 1 m antes de exportar.

**Fuentes recomendadas:** Modelos gratuitos CC0 estilo Halo disponibles en [Sketchfab](https://sketchfab.com). Normaliza a ~1 m de altura en Blender antes de exportar como `.glb`.

---

## 🗂️ ESTRUCTURA DEL PROYECTO

```
halo/
├── public/
│   └── models/              # Modelos .glb opcionales (spartan.glb, enemy.glb)
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── benchmark/        # Benchmark sin streaming (fallback / reintento)
    │   │   ├── stream/           # Endpoint SSE con streaming real
    │   │   └── cortana-analysis/ # Auditoría IA — Cortana Intel Report
    │   ├── layout.tsx
    │   └── page.tsx              # Página principal del cliente
    ├── components/
    │   ├── holomesa/
    │   │   ├── HolomesaToggle.tsx    # Botón HUD TABLE / 3D COMBAT SIM
    │   │   ├── HolomesaView.tsx      # Canvas R3F principal
    │   │   ├── TacticalArena.tsx     # Suelo, pilares, luces, partículas
    │   │   ├── SpartanUnit.tsx       # Spartan de primitivas + animaciones
    │   │   ├── EnemyTargets.tsx      # Enemigos Covenant + escudos
    │   │   ├── Projectile.tsx        # Proyectil animado
    │   │   ├── HUDOverlay3D.tsx      # Métricas flotantes Html de Drei
    │   │   ├── CameraController.tsx  # OrbitControls ORBIT / TACTICAL
    │   │   ├── GltfSpartan.tsx       # Loader GLB Spartan (con fallback)
    │   │   ├── GltfEnemy.tsx         # Loader GLB Enemigo (con fallback)
    │   │   └── ModelErrorBoundary.tsx # ErrorBoundary para GLB
    │   ├── BenchmarkCharts.tsx       # Gráficos comparativos (Recharts)
    │   ├── ComparisonTable.tsx       # Tabla ordenable + Spartan Index
    │   ├── KeyModal.tsx              # Modal BYOK
    │   ├── MissionHistory.tsx        # Historial + exportación JSON/CSV
    │   ├── ModelSelector.tsx         # Selector + presets de escuadrón
    │   ├── ResultCard.tsx            # Tarjeta de resultado por modelo
    │   ├── ScenarioPanel.tsx         # Panel de escenarios predefinidos/custom
    │   └── TargetIndicator.tsx       # Kill-time HUD widget
    ├── lib/
    │   ├── models.ts        # Catálogo de modelos OpenRouter disponibles
    │   ├── parser.ts        # Extractor de campos tácticos estructurados
    │   ├── scenarios.ts     # Escenarios + oleadas + restricciones
    │   └── scoring.ts       # Motor de puntuación + Spartan Index
    └── types/
        └── index.ts         # Sistema de tipos completo — sin `any`
```

---

## 🎖️ CRÉDITOS

```
╔══════════════════════════════════════════════════════════════════╗
║  DESARROLLADO BAJO DIRECTIVA UNSC-INFINITY-7749                 ║
║  Stack: Next.js · TypeScript · Tailwind · Three.js · Recharts   ║
║  API: OpenRouter — acceso unificado a modelos frontier          ║
║  Clasificación: PROYECTO SPARTAN — USO TÁCTICO AUTORIZADO       ║
╚══════════════════════════════════════════════════════════════════╝
```

> *"Termina la tarea."*
> — **John-117**, Jefe Maestro, SPARTAN-II
