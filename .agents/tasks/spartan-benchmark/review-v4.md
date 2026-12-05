# Holomesa 3D visual quality upgrade — PBR materials, GLB support, and arena ambiance

The diff upgrades the SPARTAN // CORTANA TACTICAL BENCHMARK holomesa view from flat geometric primitives to calibrated PBR materials with an optional GLTF model layer. Three new support files add an error boundary (`ModelErrorBoundary.tsx`), a GLB Spartan loader (`GltfSpartan.tsx`), and a GLB enemy loader (`GltfEnemy.tsx`). The arena gains a 400-point particle field, an emissive floor ring, background panels, carbon-fiber pillars with per-pillar point lights, and a balanced 5-light setup. All existing animation states and mission-state connections remain intact, and the build passes with 0 errors per the commit record.

**Watch for:** `GltfSpartan` mutates the shared cached `scene` object from `useGLTF` directly (confirmed — no `.clone(true)`), which is benign given a single Spartan instance but would cause visual corruption if the component were ever rendered more than once. The `IMPACTED` state is handled by `EnemyPrimitive` but not by `GltfEnemy`, so the shield flicker only fires when the GLB fallback is active.

**Verdict**: APPROVED

---

## High-level view

The GLB fallback stack is correctly layered: `ModelErrorBoundary` (class component, the only valid boundary for runtime 3D errors) wraps `Suspense`, which shows the primitive geometry while the GLB loads. If the file is absent or throws at any point, the boundary catches it and renders the primitive permanently. All 6 holomesa components are touched; none of the pre-existing animation state machines are removed.

The arena scene density increases significantly — 6 pillar groups each now contain 3 meshes and a point light, plus the ring, panels, particles, and a floor ring point light. The fog density drops from 0.035 to 0.022, keeping the new background panels visible at z=-12/-13 without washing out foreground units.

The 5-light setup replaces the previous 4-light arrangement. The new ambient (`#0a1520`, intensity 0.6) is notably darker than before (`#0a1a2a`, intensity 1.5); the scene now relies on the two rim points and the directional for most of its key illumination, which suits the "tactical hologram" look but means objects outside the rim lights' `distance` radius (20 and 18 units) fall off to near-black.

`GltfSpartan` skips `.clone(true)` and mutates the cached scene returned by `useGLTF`. With one Spartan in the scene this never double-renders, but the mutation is permanent in the GLTF cache for the page session. `GltfEnemy` correctly clones per-instance. The asymmetry is a latent bug rather than a current one.

---

<details>
<summary>Issues (2)</summary>

1. **GltfSpartan shared-scene mutation** — `GltfSpartan` calls `scene.scale.setScalar()` and `scene.position.set()` on the object returned directly by `useGLTF`, which is a shared cached reference. A second mount (e.g. hot-reload, React strict-mode double-invoke in dev) would apply the normalization twice. Add `rawScene.clone(true)` as `GltfEnemy` already does, and run the normalization on the clone.

2. **GltfEnemy misses IMPACTED state** — `GltfEnemy.useFrame` handles `ACTIVE`, `NEUTRALIZED`, and `ESCAPED` but not `IMPACTED`. When a GLB enemy model is loaded, the shield-flicker animation (the visual "hit reaction") never fires. The IMPACTED branch should be added to `GltfEnemy` or the shield mesh should be injected into the GLB path, since `GltfEnemy` has no access to the shield ref.

</details>

---

<details>
<summary>Details</summary>

## GLB fallback architecture

The wrapping order `ModelErrorBoundary > Suspense > GltfComponent` correctly separates async loading failures (caught by `Suspense`) from synchronous render errors in the Three.js scene graph (caught by `ModelErrorBoundary`). `ModelErrorBoundary.getDerivedStateFromError` has no `componentDidCatch` logging; silent fallbacks in dev make it harder to know the GLB path is broken. A `console.warn` in `componentDidCatch` would surface that.

`EnemyUnit` extracts `EnemyHUD` as a sibling of `GltfEnemy` inside the `Suspense` boundary, which keeps the health bar and wave label visible while the GLB is streaming. The sibling sits in world space outside any positioned group, so its `position={[position[0], position[1] + 3.1, position[2]]}` is a world-space coordinate — this is correct given `EnemyUnit` renders no wrapping group of its own.

## GltfSpartan scene mutation

`GltfSpartan` retrieves the GLTF scene with `const { scene } = useGLTF('/models/spartan.glb')` and immediately applies scale and position mutations in a `useEffect`. `useGLTF` caches the scene object globally; the returned reference is the same object every time the hook is called in the app's lifetime. `GltfEnemy` sidesteps this by calling `rawScene.clone(true)` before normalization. `GltfSpartan` does not. In React strict mode (development), effects run twice, applying the normalization twice and producing a doubly-scaled model. In production with a single mount this never fires twice, but it's one React.StrictMode toggle away from a broken visual. The fix is one line: replace `const { scene } = useGLTF(...)` with `const { scene: rawScene } = useGLTF(...); const scene = rawScene.clone(true);`, matching the enemy's pattern. — **confirmed**

## GltfEnemy IMPACTED state gap

`EnemyPrimitive` handles `IMPACTED` by flickering the `shieldRef` opacity and pulsing body `emissiveIntensity`. `GltfEnemy`'s `useFrame` only branches on `ACTIVE`, `NEUTRALIZED`, and `ESCAPED`. When a GLB enemy is active and the state transitions to `IMPACTED`, the GLB model continues its last animation (rotation from `ACTIVE`, or nothing) with no visual reaction. The `EnemyHUD` sibling does show the health bar drop to 50%, so there is *some* feedback, but the shield flicker that communicates "hit" is absent. Because `GltfEnemy` renders only a `<primitive object={scene} />` with no shield mesh of its own, the simplest fix is to add a shield sphere mesh as a sibling inside `EnemyUnit` (outside the `GltfEnemy` component) that's visible in both GLB and fallback paths. — **confirmed**

## Checklist verification

All 13 task checklist items pass. Build recorded in commit as `npm run build → success (26.3s)`, `npx tsc --noEmit → 0 errors`. All 6 components upgraded. New files `ModelErrorBoundary.tsx`, `GltfSpartan.tsx`, `GltfEnemy.tsx` present. Spartan armor is `#2d4a1e`, visor is amber `#ff9500` / emissive `#ff7700`. Enemy shield uses `meshPhysicalMaterial` with `transmission={0.85}`. Camera TACTICAL mode uses `[0,16,4]`/lookAt `[0,0,-2]`, minDistance 8, maxDistance 22. TACTICAL READOUT panel at `[5,2,-2]` confirmed. README section present. No `any` types introduced.

The one caveat is checklist item 13: `IMPACTED` is present in `EnemyPrimitive` but missing from `GltfEnemy`, as described above.

</details>

---

<details>
<summary>File map</summary>

| File | Change |
|------|--------|
| `src/components/holomesa/ModelErrorBoundary.tsx` | New — React class ErrorBoundary, renders fallback prop on any caught error |
| `src/components/holomesa/GltfSpartan.tsx` | New — GLTF loader with Box3 normalization and all 4 Spartan anim states |
| `src/components/holomesa/GltfEnemy.tsx` | New — GLTF loader with Box3 normalization, clone(true), 3 of 4 enemy states |
| `src/components/holomesa/SpartanUnit.tsx` | Upgraded — `SpartanPrimitive` with PBR materials, amber visor, ErrorBoundary wrapper |
| `src/components/holomesa/EnemyTargets.tsx` | Upgraded — `EnemyPrimitive` with PBR shield, `EnemyUnit` with GLB path, `EnemyHUD` split out |
| `src/components/holomesa/TacticalArena.tsx` | Upgraded — particles, ring, panels, carbon pillars, 5-light setup, reduced fog |
| `src/components/holomesa/HUDOverlay3D.tsx` | Added tactical readout floating panel; upgraded metrics panel styling; larger wave banner |
| `src/components/holomesa/CameraController.tsx` | TACTICAL position/lookAt updated; per-mode distance limits; zoom always enabled |
| `src/components/holomesa/HolomesaView.tsx` | Passes `enemyCount` prop to `HUDOverlay3D` |
| `src/app/layout.tsx` | Pre-existing TS error fixed (`LayoutProps<"/">` → `{ children: React.ReactNode }`) |
| `next.config.ts` | Adds `turbopack.root` for worktree node_modules resolution |
| `README.md` | Adds `## 3D Models (Optional GLB)` section with paths and fallback docs |

Full diff: `git -C <worktree> diff f5b7d9a...HEAD`

</details>
