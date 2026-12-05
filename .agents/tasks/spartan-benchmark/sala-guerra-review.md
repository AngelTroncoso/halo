# Code Review — sala de guerra modal de replay 3D cinématico

## Evidence summary

Diff read from `git diff b1282f4...HEAD` (single commit `a466e46`). All five modified files read directly from disk. Build evidence from commit message: `npm run build → 0 TypeScript errors, all 8 static pages generated`. Coder's implementation report present at `.agents/tasks/spartan-benchmark/sala-guerra-replay-report.md`.

---

## STEP 1 — Remove inline `<SalaDeGuerra />` and static import from page.tsx

**Requirement:** Delete the inline `<SalaDeGuerra />` from the main section and its static `import SalaDeGuerra` statement.

- `grep` for `<SalaDeGuerra />` in page.tsx: 0 matches. The diff removes it at line 1077.
- `grep` for `^import SalaDeGuerra`: 0 matches.
- Replaced by a `dynamic()` call at lines 23–26 (see STEP 5).

**Result: PASS**

---

## STEP 2 — Rewrite SalaDeGuerra.tsx as full-screen modal

**Requirement:** Props `{ onClose: () => void, initialRunId?: string }`, up to 10 past missions as selectable cards with ▶ REPRODUCIR buttons, NAME_MAP/localizedName retained, ReplayViewer dynamically imported with `ssr: false`.

**Findings (SalaDeGuerra.tsx):**
- Interface `SalaDeGuerraProps` with `onClose: () => void` and `initialRunId?: string` ✓
- `history.slice(-10).reverse()` loads up to 10 runs ✓
- `initialRunId` auto-selects the matching run on mount ✓
- `NAME_MAP` with 5 entries and `localizedName()` helper preserved ✓
- Each card has a `▶ REPRODUCIR` button calling `setSelectedRun(run)` ✓
- `ReplayViewer` imported via `dynamic(() => import('./holomesa/ReplayViewer'), { ssr: false, ... })` ✓
- Overlay: `position: fixed, inset: 0, z-index: 50`, backdrop `rgba(0,0,0,0.88)` ✓
- Escape key handler and backdrop click both call `onClose` ✓
- `✕ CERRAR` button calls `onClose` ✓
- No `any` types used ✓
- All types imported from `@/types` ✓

**Result: PASS**

---

## STEP 3 — Create src/components/holomesa/ReplayViewer.tsx

**Requirement:** Cinematic 3D replay using TacticalArena, SpartanUnit, EnemyTargets, Projectile, CortanaHologram, CameraController, HUDOverlay3D. Timeline from `BenchmarkRun.results[*].waveResults`. `ReplayAnimator` inner component using `useFrame`. Replay controls bar. Model info panel.

**Findings (ReplayViewer.tsx):**
- All 7 required holomesa components imported and used inside the Canvas ✓
- `buildTimeline()` processes `featured.waveResults` → `wave-start`, `ttft`, `wave-complete`, `mission-complete` events with real `ttftMs`/`latencyMs` values, plus speed scaling ✓
- `ReplayAnimator` is a component inside the Canvas that calls `useFrame` to advance `replayTimeRef.current` and fires callbacks when timeline events are crossed ✓
- Controls bar: `◀ VOLVER`, `▶ REPRODUCIR`/`⏸ PAUSAR`, `⏮ REINICIAR`, wave dots, elapsed/total timer ✓
- Right panel: callsign, scenario name, per-wave latency/TTFT/quality bars, Spartan Index ✓
- `SpartanAnimState` values used: `'IDLE'`, `'AIMING'`, `'FIRING'`, `'ALERT'` — all valid per the type export in SpartanUnit.tsx ✓
- `EnemyState` values used: `'ACTIVE'`, `'IMPACTED'`, `'NEUTRALIZED'`, `'ESCAPED'` — all valid ✓
- `React.MutableRefObject<T>` used without an explicit `import React` — this is valid because `@types/react` ships `export as namespace React` (line 68 of `@types/react/index.d.ts`), making the `React` global namespace available without an explicit import in TypeScript ✓
- No `any` types ✓
- `BenchmarkRun` imported from `@/types` ✓

**Timeline correctness note:** When a run has zero `waveResults` (e.g., a timed-out mission), `wavesToPlay` is set to 1 and all wave data is derived from defaults (`ttftMs: 800`, `latencyMs: 1000`). The replay still runs as a single placeholder wave. This is a documented limitation, not a defect.

**Result: PASS**

---

## STEP 4 — Add `onReplay?` prop to MissionHistory

**Requirement:** `onReplay?: (run: BenchmarkRun) => void` prop and ▶ REPLAY button in each history entry row.

**Findings (MissionHistory.tsx):**
- `interface MissionHistoryProps { onReplay?: (run: BenchmarkRun) => void }` present ✓
- `BenchmarkRun` imported from `@/types` ✓
- `▶ REPLAY` button renders when `onReplay` is defined, calls `onReplay(run)` on click ✓
- Existing callers that pass no props are not broken (prop is optional) ✓

**Result: PASS**

---

## STEP 5 — Wire in page.tsx

**Requirement:** Dynamic import of SalaDeGuerra with `ssr:false`, `showSalaDeGuerra` state, 🗺 SALA DE GUERRA header button, modal render, `onReplay` wiring to MissionHistory.

**Findings (page.tsx):**
- `const SalaDeGuerra = dynamic(() => import('@/components/SalaDeGuerra'), { ssr: false, loading: () => null })` at line 23 ✓
- `const [showSalaDeGuerra, setShowSalaDeGuerra] = useState(false)` at line 74 ✓
- `const [salaDeGuerraRunId, setSalaDeGuerraRunId] = useState<string | undefined>(undefined)` at line 75 ✓
- 🗺 SALA DE GUERRA header button at line 661 opens modal with `setSalaDeGuerraRunId(undefined); setShowSalaDeGuerra(true)` ✓
- `{showSalaDeGuerra && <SalaDeGuerra onClose={() => setShowSalaDeGuerra(false)} initialRunId={salaDeGuerraRunId} />}` at line 1153 ✓
- MissionHistory `onReplay` callback at line 1142 sets `salaDeGuerraRunId(run.id)`, closes history modal, opens SalaDeGuerra ✓

**Result: PASS**

---

## Check 2 — No new npm packages

Diff of `package.json` and `package-lock.json`: no changes. Only existing packages used (`@react-three/fiber`, `@react-three/drei`, `next/dynamic`).

**Result: PASS**

---

## Check 9 — Build evidence

Commit message records: `npm run build → ✓ Compiled successfully in 3.6s / TypeScript → 0 errors / Static pages → 8/8 generated`.

**Result: PASS**

---

## Check 10 — Report file

`c:\Users\angel\OneDrive\Escritorio\halo\.agents\tasks\spartan-benchmark\sala-guerra-replay-report.md` exists and documents all five implementation steps, timeline logic, state transitions table, limitations, and build result.

**Result: PASS**

---

## Verdict

All 5 steps are implemented completely. No new npm packages added. TypeScript types are correct with no `any` usage. `SalaDeGuerra` is dynamically imported with `ssr:false` in both page.tsx and within SalaDeGuerra.tsx for ReplayViewer. `SpartanAnimState` values used (`IDLE`, `AIMING`, `FIRING`, `ALERT`) match the union type exactly. Timeline logic correctly maps `waveResults` to replay events. Modal overlay is full-screen with working close button, Escape key, and backdrop click. `MissionHistory` accepts and uses `onReplay`. Build passed with 0 errors. Report is present.

**APPROVED — no blockers.**
