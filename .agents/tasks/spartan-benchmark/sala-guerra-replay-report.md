# Sala de Guerra — Modal de Replay 3D Cinématico: Implementation Report

## Files Modified

| File | Action | Description |
|------|--------|-------------|
| `src/app/page.tsx` | Modified | Replaced static `import SalaDeGuerra` with dynamic import (ssr:false); added `showSalaDeGuerra` and `salaDeGuerraRunId` state; added 🗺 SALA DE GUERRA header button; removed inline `<SalaDeGuerra />` from main; added modal rendering; wired `onReplay` in MissionHistory modal |
| `src/components/SalaDeGuerra.tsx` | Rewritten | Full-screen dark modal overlay, mission card list (up to 10 runs), ▶ REPRODUCIR per card, dynamic ReplayViewer import, `initialRunId` auto-select on mount |
| `src/components/MissionHistory.tsx` | Modified | Added optional `onReplay?: (run: BenchmarkRun) => void` prop; added cyan ▶ REPLAY button to each history entry row |
| `src/components/holomesa/ReplayViewer.tsx` | Created | New cinematic 3D replay component |

## Build Result

```
npm run build → ✓ Compiled successfully in 3.6s
TypeScript → 0 errors
Static pages → 8/8 generated
```

Commit: `a466e46` — pushed to `origin/main`.

## Replay System Description

### Architecture

**SalaDeGuerra** is now a full-screen modal (`position: fixed, inset: 0, z-index: 50`) with a cyan HUD border. It opens from either:
- The 🗺 SALA DE GUERRA button in the header (shows mission list)
- The ▶ REPLAY button in any MissionHistory entry (auto-selects that run and opens its replay)

**ReplayViewer** is a Two-panel layout:
- **Left (70%)**: Three.js Canvas with all existing holomesa components + controls bar
- **Right (30%)**: Model info panel with per-wave stats

### Timeline Engine

`buildTimeline()` extracts replay events from a `BenchmarkRun`:
1. For each wave: `wave-start` → `ttft` (at real `ttftMs`, or 800ms default) → `wave-complete` (at real `latencyMs`, minimum 1000ms for drama)
2. Final `mission-complete` event
3. Total replay scales to ≤12 seconds via a `speedFactor` divisor

**ReplayAnimator** runs inside the Canvas via `useFrame` from `@react-three/fiber`. It advances `replayTimeRef.current` each frame and fires callbacks as timeline events are crossed, using an `eventIndexRef` to avoid re-firing.

### State Transitions

| Event | Spartan | Enemy[i] | Label |
|-------|---------|----------|-------|
| wave-start | AIMING | ACTIVE | OLEADA N/3 |
| ttft | FIRING | IMPACTED | — |
| wave-complete (quality>60) | IDLE | NEUTRALIZED | — |
| wave-complete (quality≤60) | ALERT | ESCAPED | — |
| mission-complete | IDLE | — | ✓ MISIÓN COMPLETADA |

### Controls

`◀ VOLVER` / `▶ REPRODUCIR` / `⏸ PAUSAR` / `⏮ REINICIAR` bar below the canvas, with wave dot indicators and elapsed/total timer.

## Caveats and Limitations

1. **Custom scenarios with 1 wave**: Only wave 0 plays back; the other two enemies remain in `ACTIVE` state (they were never engaged in the original mission).
2. **Speed scaling**: Missions with very fast models (e.g., all latencies <200ms) have their timeline padded by the 1000ms minimum wave duration, so replay always takes at least 3+ seconds.
3. **No actual audio replay**: The replay is purely visual. The existing audio system (`playTTFT`, `playNeutralized`) is not wired into the replay — it only fires during live missions.
4. **MVP selection**: The featured model in the replay is the one with the highest `spartanIndex`. If multiple models tie, the first in the array wins.
5. **No new npm packages**: All Three.js components are reused from the existing holomesa folder. The `dynamic()` import ensures ReplayViewer is never SSR'd.
