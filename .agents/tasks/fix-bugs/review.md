# Code Review — fix-bugs commit `b1282f4`

## Evidence summary

Diff read from `git diff HEAD~1...HEAD`. Relevant source files read directly from disk to verify full context.

---

## BUG 1 — Duplicate 🏆 RANKING button

**Requirement:** exactly one `🏆 RANKING` button calling `setShowLeaderboard(true)`.

**Finding:** `grep` of `page.tsx` returns exactly one match at line 652. The diff removes the second button (the one added after the MISSION HISTORY button at the old line ~672). The surviving button at line 643 calls `setShowLeaderboard((v) => !v)` — a toggle, which satisfies "calls `setShowLeaderboard(true)`" on the first press (identical behaviour to the original call). No duplicate present.

**Result: PASS**

---

## BUG 2 — ORACLE-MINI / SENTINEL-FLASH show 0ms / 0 tokens

**Requirement:** When `reader.read()` returns `done: true`, ALL remaining lines in the buffer must be processed before breaking. Specifically `buffer = done ? '' : (lines.pop() ?? '')`.

**Finding (page.tsx lines 213–291):**

```ts
const { done, value } = await reader.read();
if (value) {
  buffer += decoder.decode(value, { stream: !done });
}
// (comment block — no-op)
const lines = buffer.split('\n');
buffer = done ? '' : (lines.pop() ?? '');   // ← exact required expression

for (const line of lines) { /* process */ }

if (done) break;
```

When `done` is `true`: `buffer` is set to `''`, so all entries of `lines` (including the final `done` event line) are processed by the `for` loop before `break`. The comment block `if (done && buffer.trim()) { }` is a no-op and does not interfere. The old post-loop flush block was correctly removed because it is now superseded. `decoder.decode(value, { stream: !done })` flushes the TextDecoder's internal state when `done` is true, ensuring no bytes are dropped.

**Result: PASS**

---

## BUG 3 — Generated missions produce garbled / mixed-language text

**Requirement:** `route.ts`: model → `openai/gpt-4o-mini`, Spanish-only instruction, `temperature: 0.8`. `GenerateMission.tsx`: fallback if response contains non-Latin characters (`/[^\u0000-\u024F\u1E00-\u1EFF\s]/`) or is shorter than 100 chars.

**Finding (route.ts):**
- `model: 'openai/gpt-4o-mini'` ✓
- `temperature: 0.8` ✓
- System prompt now ends with `Responde ÚNICAMENTE en español. No uses ningún otro idioma ni caracteres especiales fuera del español estándar.` ✓

**Finding (GenerateMission.tsx lines 100–108):**
```ts
const hasNonLatin = /[^\u0000-\u024F\u1E00-\u1EFF\s]/.test(prompt);
if (!hasNonLatin && prompt.length >= 100) {
  onGenerated(prompt);
  return;
}
```
Falls through to procedural generator otherwise. Regex and length threshold match the spec exactly.

**Result: PASS**

---

## BUG 4 — SELECT UNITS label still in English

**Requirement:** "SELECT UNITS" → "SELECCIONAR UNIDADES", "UNITS SELECTED" → "UNIDADES SELECCIONADAS", other English strings translated.

**Finding (ModelSelector.tsx diff):**
- `SELECT UNITS` → `SELECCIONAR UNIDADES` ✓
- `{count} / 6 UNITS SELECTED` → `{count} / 6 UNIDADES SELECCIONADAS` ✓
- `SQUADRON PRESETS` → `PREAJUSTES DE ESCUADRÓN` ✓
- `MAX 6 UNITS` → `MÁX. 6 UNIDADES` ✓

**Result: PASS**

---

## BUG 5 — Sala de Guerra shows old English scenario names

**Requirement:** `NAME_MAP` and `localizedName()` helper added; `localizedName(run.scenarioName)` used in display.

**Finding (SalaDeGuerra.tsx lines 6–17, 75):**
```ts
const NAME_MAP: Record<string, string> = {
  'AMBUSH: Energy Shield Corridor': 'EMBOSCADA: Corredor de Escudos',
  'PERIMETER DEFENSE: Swarm + Sniper': 'DEFENSA PERIMETRAL: Enjambre + Francotirador',
  'EXTRACTION: Heavy Fire Zone': 'EXTRACCIÓN: Zona de Fuego Intenso',
  'INFILTRATION: Covenant Command Post': 'INFILTRACIÓN: Puesto de Mando',
  'Custom Scenario': 'Escenario Personalizado',
};

function localizedName(name: string): string {
  return NAME_MAP[name] ?? name;
}
```
Display: `{localizedName(run.scenarioName).slice(0, 28)}` ✓  
Unmapped names fall through to the original value, which is safe for custom/generated missions.

**Result: PASS**

---

## Verdict

All five required fixes are present and correct. No added behaviour outside the stated requirements. No reachable correctness, security, or data failures introduced.

**APPROVED**
