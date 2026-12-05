# HUD Redesign Report — SPARTAN // CORTANA TACTICAL BENCHMARK

**Commit:** `61b4145`  
**Branch:** `main`  
**Build:** `npm run build` — ✓ Compiled successfully, 0 TypeScript errors  

---

## Task A — Holomesa always visible below dashboard

**What changed:**

- Removed `HolomesaToggle` import and all usages from `page.tsx`.
- Removed `show3D` / `setShow3D` state.
- Removed the `show3D ? <HolomesaView> : <dashboard>` conditional — the dashboard now renders unconditionally.
- Added a `<section>` block after `</main>` with a full-width `◈ SIMULACIÓN DE COMBATE 3D — ARENA HOLOGRÁFICA` header and `HolomesaView` inside it.
- `holomesaModelId` / `setHolomesaModelId` state kept; `HolomesaView` still receives all mission props.

**HolomesaView (`src/components/holomesa/HolomesaView.tsx`):**

- Removed the `absolute top-2 right-2` controls bar overlapping the canvas.
- Added a controls bar **below** the canvas: `<div className="flex gap-2 mt-2 items-center justify-between font-mono text-xs">` with ORBIT/TACTICAL buttons and model dropdown.
- Canvas height: `min(70vh, 680px)`.

---

## Task B — Full HUD visual redesign

### `src/app/globals.css`

| Addition | Detail |
|---|---|
| `--hud-glow` CSS property | `0 0 20px rgba(0,212,255,0.15)` for card box-shadows |
| Scanlines | Kept at `0.04` opacity — visible but not distracting |
| Vignette | Added `::after` pseudo-element with radial-gradient darkening edges |
| `@keyframes hud-flicker` | 8s cycle, opacity 1→0.97→1 at 3% and 63% — very subtle |
| `@keyframes data-scroll` | 4s translateY(-1px) for telemetry bar |
| `@keyframes status-pulse` | 1.2s scale pulse for ONLINE dot |
| `@keyframes ring-pulse` | Outer ring expands from scale(1)→scale(2.5) and fades |
| `@keyframes mia-shake` | Horizontal shake for MIA/TIMEOUT badges |
| `@keyframes radar-ping` | Cyan box-shadow ring expand for TTFT badge |
| `@keyframes mvp-pulse` | Gold glow oscillation for MVP cards |

### `src/app/page.tsx`

- Title: `clamp(0.9rem, 2.5vw, 1.4rem)`, `textShadow: '0 0 20px rgba(0,212,255,0.6), 0 0 40px rgba(0,212,255,0.3)'`, `hud-flicker` animation.
- Thin cyan gradient underline below the title.
- Telemetry bar values wrapped in `[brackets]`, `data-scroll` animation applied.
- Status dot: inner `status-pulse` + outer expanding ring via `ring-pulse`.
- Dashboard cards get `boxShadow: 'var(--hud-glow)'`.
- Execute button glows cyan when active.
- `HolomesaToggle` removed from header entirely.

### `src/components/ModelSelector.tsx`

- Each card gets a **left border**: 3px cyan when selected, 3px `#1e3a5f` when not.
- Selected state: `linear-gradient(90deg, rgba(0,212,255,0.08) 0%, transparent 100%)` background.
- **Provider dot badge** in top-right: OpenAI=green, Anthropic=orange, Google=blue, Meta=purple, Mistral=red, DeepSeek=cyan, Qwen=yellow, Cohere=pink, NVIDIA=lime.
- Callsign in `uppercase tracking-wider font-bold`.
- Selected cards show `◉ ENLACE ACTIVO` in green.

### `src/components/ResultCard.tsx`

- **Rank watermark**: large `#rank` in top-right at `opacity 0.06`, `font-size: 3rem`.
- **Left border**: gold for MVP/rank-1-MVP, cyan for rank 1, blue for others.
- **MVP card**: `box-shadow: 0 0 30px rgba(255,215,0,0.2)` + `mvp-pulse` animation.
- **Metrics 2×2 grid**: each box has `borderTop: '1px solid var(--color-accent)'` and label above value.
- **Quality bar**: gradient fill with a glowing circular endpoint.
- **Latency coloring**: green `<3s`, yellow `<8s`, red `≥8s`.
- **Link status badge**: ONLINE gets `radar-ping` animation; MIA/TIMEOUT get `mia-shake`.

### `src/components/ScenarioPanel.tsx`

- Selected scenario cards get **corner bracket decorations** (four `<span>` corner pieces).
- Selected: 3px cyan left border + inner `box-shadow`.
- **CLASIFICACIÓN: ULTRA** amber badge in top-right of each predefined scenario.
- Textarea: terminal style — dark background, `caretColor: '#00d4ff'`, cyan text, inner glow when active.

### `src/components/ComparisonTable.tsx`

- Table header: `background: '#060e1a'`, `letterSpacing: '0.12em'`, `borderBottom: '1px solid #00d4ff33'`.
- Alternating rows: even `var(--color-surface-2)`, odd `#0d1626`.
- MVP row: gold left border + `rgba(255,215,0,0.04)` background tint.
- Sort indicator: shows `▲▼` on inactive columns, `▲` or `▼` on active.
- Latency values: color-coded green/amber/red at 3s/8s thresholds.

### `src/components/BenchmarkCharts.tsx`

- Section labels: `borderTop: '2px solid var(--color-accent)'` + `▸ LABEL` prefix.
- **Per-model color palette**: cyan → blue → purple → green → orange → red (cycles).
- `CartesianGrid` added with `stroke="#1e3a5f"` for subtle horizontal gridlines.

### `src/components/MissionHistory.tsx`

- **◫ ARCHIVO TÁCTICO** header with entry count, cyan bottom border.
- Export/clear buttons styled with `[ brackets ]` around text — UNSC action style.
- Each history entry: left cyan border, **timestamp column** (date + time), mission name, log index badge `LOG #001`.

---

## Files changed

| File | Change |
|---|---|
| `src/app/globals.css` | New keyframes, `--hud-glow`, vignette |
| `src/app/page.tsx` | Task A: 3D always below; Task B: header HUD |
| `src/components/holomesa/HolomesaView.tsx` | Controls below canvas, height 70vh |
| `src/components/ModelSelector.tsx` | UNSC dossier style |
| `src/components/ResultCard.tsx` | Full HUD readout redesign |
| `src/components/ScenarioPanel.tsx` | Tactical card style |
| `src/components/ComparisonTable.tsx` | Terminal table style |
| `src/components/BenchmarkCharts.tsx` | Per-model palette, gridlines |
| `src/components/MissionHistory.tsx` | ARCHIVO TÁCTICO log style |
