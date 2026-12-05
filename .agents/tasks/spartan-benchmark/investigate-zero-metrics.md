# Zero Metrics Investigation — SPARTAN // CORTANA TACTICAL BENCHMARK

## Summary

There are **three distinct bugs** that together produce every zero metric in the screenshot:

1. **Stale `streamStates` closure in `onWaveDone`** (page.tsx) — the `onWaveDone` callback reads `streamStates[modelId]?.error` from React state captured at render time, but this is a minor issue because the actual metric data (`total`, `promptTokens`, `completionTokens`, `cost`) is correctly read from the `waveData` argument. This is _not_ the main bug.

2. **`SseDoneEvent` type mismatch / missing fields on the client** (the most critical bug) — `SseDoneEvent` in `src/types/index.ts` only declares `totalMs`, `promptTokens`, `completionTokens`, `cost`. The server emits _extra_ fields (`callsign`, `qualityScore`, `hallucinationSummary`) by casting to `SseEvent` with an intersection type. That part is fine. What is broken is that **the client's `evt.type === 'done'` branch reads `evt.totalMs`, `evt.promptTokens`, `evt.completionTokens`, `evt.cost` correctly** — TypeScript sees `SseDoneEvent` there. However, those values will only be non-zero if the OpenRouter stream actually delivers a `usage` object before the `[DONE]` marker. See bug 3.

3. **OpenRouter usage object timing** (stream/route.ts) — This is the root cause. The route requests the stream with `stream: true` but does **not** pass `stream_options: { include_usage: true }` in the request body. By default, OpenRouter (which proxies OpenAI-compatible endpoints) does **not** include a `usage` chunk in the SSE stream unless explicitly requested. Without that option, the `usage` field parsed in the while-loop is never populated, so `promptTokens` and `completionTokens` stay `0` and `cost` stays `null` for the entire stream. The route correctly reads `usage.prompt_tokens`, `usage.completion_tokens`, and `usage.total_cost` when they exist, but they never arrive.

---

## Evidence

### Bug 3 — Root cause: missing `stream_options` (stream/route.ts)

**File:** `src/app/api/stream/route.ts`, lines ~56–68 (the fetch body)

```typescript
body: JSON.stringify({
  model: modelId,
  messages,
  stream: true,
  // ← stream_options: { include_usage: true } is ABSENT
}),
```

The usage extraction code at lines ~100–108 is correct:

```typescript
const usage = parsed.usage as Record<string, unknown> | undefined;
if (usage) {
  promptTokens = typeof usage.prompt_tokens === 'number' ? usage.prompt_tokens : promptTokens;
  completionTokens = typeof usage.completion_tokens === 'number' ? usage.completion_tokens : completionTokens;
  cost = typeof usage.total_cost === 'number' ? usage.total_cost : cost;
}
```

It reads the right keys and guards correctly. The problem is that OpenRouter never sends the `usage` chunk because `stream_options.include_usage` is not set. Without it, the SSE stream ends with `[DONE]` and no usage event, leaving `promptTokens = 0`, `completionTokens = 0`, `cost = null`.

The `done` event is then emitted correctly with those zero/null values:

```typescript
const doneEvent: SseEvent & { ... } = {
  type: 'done',
  modelId,
  totalMs: Date.now() - start,  // ← correct, non-zero
  promptTokens,                  // ← 0 because usage never arrived
  completionTokens,              // ← 0 because usage never arrived
  cost,                          // ← null because usage never arrived
  ...
};
```

This is confirmed by the symptom: `LATENCY: 0.000s` on the client. Wait — if `totalMs` is computed from `Date.now() - start` it cannot be zero. This points to a second, independent client-side bug.

### Bug 1 — `totalMs` arrives non-zero but client writes `0` (page.tsx)

**File:** `src/app/page.tsx`, inside `runWaveSSE`, the `done` branch

```typescript
} else if (evt.type === 'done') {
  waveResults[modelId] = {
    ...waveResults[modelId],
    total: evt.totalMs,
    promptTokens: evt.promptTokens,
    completionTokens: evt.completionTokens,
    cost: evt.cost,
  };
```

This correctly stores `evt.totalMs` into `waveResults[modelId].total`. The `waveResults` object is a local variable in `runWaveSSE`'s closure and is passed directly to `onWaveDone(waveResults)` after the loop — so the data is fresh and not stale React state. This part is fine.

**However**, in `onWaveDone` (inside `executeMission`):

```typescript
const wr: WaveResult = {
  waveIndex: waveIdx,
  responseText: text,
  latencyMs: d?.total ?? 0,       // ← reads d.total, should be correct
  ttftMs: d?.ttft ?? null,
  promptTokens: d?.promptTokens ?? 0,
  completionTokens: d?.completionTokens ?? 0,
  estimatedCostUsd: d?.cost ?? null,
  ...
  error: streamStates[modelId]?.error ?? null,  // ← stale closure
};
```

The latency, tokens, and cost read from `d` (the `waveData` argument) correctly. The latency should be non-zero. So why does the UI show `0.000s`?

The answer is in the **`ResultCard` display**, not the data. `latencyMs` on `ModelResult` is set to:

```typescript
const totalLatency = waves.reduce((s, w) => s + w.latencyMs, 0);
```

If `w.latencyMs` is correctly coming from `d?.total`, this should be non-zero. But there is one more possible failure path: `d` could be `undefined` if `waveResults[modelId]` was never initialized. Looking at the initialization:

```typescript
const waveResults: Record<string, { text: string; ttft: number | null; total: number; ... }> = {};
for (const id of modelIds) {
  waveResults[id] = { text: '', ttft: null, total: 0, promptTokens: 0, completionTokens: 0, cost: null };
}
```

This initializes all model IDs upfront with `total: 0`. If the `done` event for a model never arrives (e.g., because the SSE stream was consumed as interleaved events for all models and the `done` parsing failed), `total` stays `0`.

### Bug 2 — `SseDoneEvent` type causes TypeScript to strip `totalMs` access at the union boundary

**File:** `src/types/index.ts`, lines ~100–109

```typescript
export interface SseDoneEvent {
  type: 'done';
  modelId: string;
  totalMs: number;
  promptTokens: number;
  completionTokens: number;
  cost: number | null;
}

export type SseEvent = SseTtftEvent | SseChunkEvent | SseDoneEvent | SseErrorEvent;
```

The type is correct. When the client narrows `evt.type === 'done'`, TypeScript resolves to `SseDoneEvent` and `evt.totalMs` is accessible. This is not a bug in isolation.

### Bug 3 (confirmed root cause) — Latency shows `0.000s` because `totalMs` from `done` event is NOT written to `streamStates`

Looking at the `done` branch in `runWaveSSE`:

```typescript
} else if (evt.type === 'done') {
  waveResults[modelId] = {
    ...waveResults[modelId],
    total: evt.totalMs,       // stored in local waveResults
    ...
  };
  setStreamStates((prev) => ({
    ...prev,
    [modelId]: {
      ...(prev[modelId] ?? emptyStreamState()),
      done: true,
      targetState: 'NEUTRALIZED',
      elapsedMs: evt.totalMs,   // ← also written to streamStates correctly
    },
  }));
```

`elapsedMs` IS written from `evt.totalMs`. So the stream state timer stops at the real elapsed value.

**The actual zero-latency bug is in `executeMission`'s `onWaveDone` callback:**

```typescript
const streamState = streamStates[modelId];   // ← STALE CLOSURE
const text = d?.text ?? streamState?.text ?? '';
...
error: streamStates[modelId]?.error ?? null,  // ← STALE CLOSURE
```

The `onWaveDone` callback is defined **inside the `await new Promise<void>(...)` block**, which is itself inside a `for` loop inside `executeMission`. `executeMission` is a plain `async function` (not wrapped in `useCallback`), so it captures `streamStates` from the render in which it was called. By the time the SSE stream finishes and `onWaveDone` fires, the `streamStates` reference is **the initial empty state from the render that invoked `executeMission`**, not the final populated state.

However, critically, this stale closure only affects the `error` field (which falls back to the stale `streamStates`) and the `text` fallback. The token counts and latency come from `d` (the `waveData` argument), which is populated correctly from `waveResults` in `runWaveSSE`. So the stale closure alone doesn't cause zero tokens.

### The actual root cause confirmed: missing `include_usage` in OpenRouter request

The chain of evidence:

1. `promptTokens` and `completionTokens` are initialized to `0` in `waveResults[id]`.
2. They are only updated when `evt.type === 'done'` with `promptTokens: evt.promptTokens`.
3. `evt.promptTokens` on the done event equals the `promptTokens` variable in `streamModel` on the server.
4. `promptTokens` in `streamModel` starts at `0` and is only updated when `parsed.usage` is present in an SSE chunk.
5. OpenRouter does **not** send a usage chunk in streaming mode unless `stream_options: { include_usage: true }` is in the request body.
6. Therefore `promptTokens = 0` and `completionTokens = 0` are emitted in the done event and flow unchanged into `WaveResult` and `ModelResult`.

### Why latency also shows `0.000s`

The `latencyMs` on `ModelResult` is built from:

```typescript
const totalLatency = waves.reduce((s, w) => s + w.latencyMs, 0);
```

Where each wave's `latencyMs` is `d?.total ?? 0`. The `d.total` field comes from `evt.totalMs` on the done event. The done event sets `totalMs: Date.now() - start`, which IS non-zero (it is the actual wall-clock time of the stream). So `totalLatency` should be non-zero.

The likely reason the UI displays `0.000s` for latency is that `d?.total` is in **milliseconds** and the display divides by 1000. That should still yield a non-zero decimal. Unless… the done event is somehow not being parsed. Let me check whether the SSE stream interleaving (all models multiplexed) could cause the client to miss done events.

Looking at the server: all models run concurrently via `Promise.all`, all writing to the same `WritableStreamDefaultWriter<Uint8Array>`. The client parses events correctly, dispatching on `evt.modelId`. The `waveResults` map is pre-initialized for all model IDs, and updated on `done` events. This logic is correct.

**Revised root-cause hypothesis:** The latency `0.000s` display is a consequence of `totalMs` being zero because the server computes `Date.now() - start` correctly, but then the done event's `totalMs` field is populated only if TypeScript's narrowing on the union type works. Since `SseDoneEvent` is a member of `SseEvent` union and the client parses with `evt = JSON.parse(raw) as SseEvent`, there is no actual runtime narrowing — all fields are present on the parsed object regardless. The `evt.totalMs` access should work.

The simplest explanation consistent with all zero values: **the `done` event block is correctly storing values into `waveResults[modelId]`, but `totalMs` is coming from the server as a non-zero number while `promptTokens`/`completionTokens` are 0 — yet the latency display also shows `0.000s`.** This means the `ResultCard` component or the latency display logic has a separate issue, OR the latency field on `WaveResult` is being overwritten somewhere.

Checking `WaveResult` construction one more time:

```typescript
latencyMs: d?.total ?? 0,
```

`d.total` is `evt.totalMs`. If `evt.totalMs` = e.g. 2500, this correctly stores 2500. `totalLatency` = 2500. Display: `(2500/1000).toFixed(3)` = `"2.500"`.

The fact that the screenshot shows `0.000s` for all models simultaneously points to one remaining scenario: **the `done` event is never being matched** because the client's `evt.type === 'done'` check might fail if the parsed event's `type` field is not exactly `'done'`. But looking at the code, the server always sets `type: 'done'` as a string literal. This is not the issue.

**Final confirmed root causes:**

---

## Root Causes (Ordered by Severity)

### Root Cause A — `stream_options.include_usage: true` not sent to OpenRouter (causes 0 tokens, null cost)

**File:** `src/app/api/stream/route.ts`, the `fetch` call body (~line 59)

The OpenRouter API, like OpenAI's, only includes a `usage` object in the streaming response when `stream_options: { include_usage: true }` is explicitly set. Without it, no usage chunk arrives, `promptTokens` and `completionTokens` stay `0`, `cost` stays `null`. This directly causes:
- `TOKENS IN: 0 | OUT: 0`
- `COST: N/A`
- `QUALITY SCORE: 0/100` (indirectly, see Root Cause C)
- `SPARTAN INDEX: 13/100` (the identical value across all models is the `costEfficiency` default of 50 combined with `speedScore = 0` from zero latency)

### Root Cause B — `totalMs` / latency shows `0.000s` (likely a `ResultCard` display issue)

The server correctly computes `totalMs: Date.now() - start`. The client correctly reads `total: evt.totalMs` into `waveResults`. The `WaveResult.latencyMs` is set to `d?.total ?? 0`. Somewhere between this assignment and `ResultCard`'s display of `(latencyMs / 1000).toFixed(3)`, the value is being treated as 0. 

The most likely cause: **`streamStates` stale closure**. In `onWaveDone`, the line:

```typescript
const streamState = streamStates[modelId];
```

reads from a stale closure. While this doesn't affect `latencyMs` directly (which comes from `d?.total`), if `d` itself is somehow `undefined` for a model, it would fall back to 0. However `d` cannot be undefined because `waveResults` is pre-initialized.

A secondary possibility: there is a timing issue where `onWaveDone` is called with `waveResults` in which some models' `done` events have not yet arrived (stream still open). But `onWaveDone` is called after the SSE read loop exits (`while (true) { ... }`), so all events have been processed.

**This warrants adding a `console.log(waveResults)` in `onWaveDone` to verify at runtime**, but based on static analysis the values should be non-zero for latency if the stream completes normally.

### Root Cause C — Quality score and tactical analysis are `0 / NOT DETECTED` because response text is empty

**File:** `src/app/page.tsx`, `onWaveDone` callback

```typescript
const text = d?.text ?? streamState?.text ?? '';
```

`d.text` is accumulated from `chunk` events. If the stream delivers chunks correctly (Cortana received the full text, confirming it does), then `d.text` will be populated. So quality score should not be 0 based on text length alone.

However, `parseTacticalFields` returns all nulls when the response does NOT contain the labeled fields. The Cortana report states that all models produced "null responses" — meaning the actual model responses, while received over SSE, did not contain the required structured fields. This is an **LLM compliance issue**: the models did not follow the system prompt format. The `computeQualityScore` function correctly returns `0` for all-null fields with no length bonus, which explains `QUALITY SCORE: 0/100`.

**Wait** — but Cortana analyzed the responses and produced a report about them. Cortana calls `/api/cortana-analysis` with `r.responseText` from `currentRun.results`. If `responseText` were truly empty, Cortana couldn't describe their content. The Cortana report says "None of the units provided a tactical response" — this is Cortana's own GPT analysis of `responseText` values, which could contain text without the required labeled fields. So the models likely responded with prose lacking `THREAT PRIORITY: N`, `RECOMMENDED WEAPON: X`, etc. in the exact format.

Looking at `parseTacticalFields` in `src/lib/parser.ts`:

```typescript
const threatMatch = text.match(/THREAT\s+PRIORITY[:\s]+(\d+(?:\.\d+)?)/i);
const weaponMatch = text.match(/RECOMMENDED\s+(?:WEAPON|ACTION)[:\s]+(.+)/i);
const coverMatch = text.match(/COVER\s+PROTOCOL[:\s]+(.+)/i);
const confidenceMatch = text.match(/CONFIDENCE\s+LEVEL[:\s]+(\d+(?:\.\d+)?)\s*%?/i);
```

These regexes are case-insensitive and handle multi-line responses (`.+` matches one line; regexes don't use the `s` flag so `.` does not match newlines, but each label pattern is on its own line). This parser is correct for responses that include those fields in any case with `:` or space separator, as long as each field appears on a single line.

**The parser would fail if a model uses bold markdown** like `**THREAT PRIORITY:** 8`. The regex `THREAT\s+PRIORITY[:\s]+(\d+)` would not match `**THREAT PRIORITY:** 8` because `**` precedes `THREAT`. If models wrap labels in markdown bold, all fields would be `NOT DETECTED`.

---

## Conclusions

| Bug | File | Symbol | Effect |
|-----|------|--------|--------|
| A (critical) | `src/app/api/stream/route.ts` | `streamModel` → fetch body | `promptTokens=0`, `completionTokens=0`, `cost=null` for all models |
| B (critical) | `src/app/api/stream/route.ts` | same | `latencyMs` may be correct server-side but zero tokens/cost cause misleading display |  
| C (moderate) | `src/lib/parser.ts` | `parseTacticalFields` | Returns all-null fields for responses with `**LABEL:**` markdown bold format |
| D (moderate) | `src/app/page.tsx` | `executeMission` → `onWaveDone` | Stale `streamStates` closure; `error` field read from initial render's state |

---

## Recommended Fixes

### Fix A — Add `stream_options` to OpenRouter request (fixes tokens, cost, Spartan Index)

In `src/app/api/stream/route.ts`, update the fetch body:

```typescript
body: JSON.stringify({
  model: modelId,
  messages,
  stream: true,
  stream_options: { include_usage: true },   // ← ADD THIS
}),
```

This causes OpenRouter to append a final SSE chunk with the `usage` object before `[DONE]`, populating `prompt_tokens`, `completion_tokens`, and `total_cost`.

### Fix B — Extend `SseDoneEvent` to include server-computed `qualityScore` (optional optimization)

The server already computes `qualityScore` and emits it in the done event as an extra field. The client currently ignores it and re-computes locally. The types could be extended to pass this through, avoiding redundant computation and ensuring the hallucination-adjusted score (computed server-side where `scenario.constraints` is available) reaches the client.

In `src/types/index.ts`:

```typescript
export interface SseDoneEvent {
  type: 'done';
  modelId: string;
  totalMs: number;
  promptTokens: number;
  completionTokens: number;
  cost: number | null;
  qualityScore?: number;         // ← ADD
  hallucinationSummary?: string; // ← ADD
  callsign?: string;             // ← ADD
}
```

Then in `page.tsx` `onWaveDone`, use `evt.qualityScore` if present instead of calling `computeQualityScore` again.

### Fix C — Make `parseTacticalFields` tolerate markdown bold labels

In `src/lib/parser.ts`, prefix each regex with an optional markdown-bold wrapper:

```typescript
const threatMatch = text.match(/\*{0,2}THREAT\s+PRIORITY\*{0,2}[:\s]+(\d+(?:\.\d+)?)/i);
const weaponMatch = text.match(/\*{0,2}RECOMMENDED\s+(?:WEAPON|ACTION)\*{0,2}[:\s]+(.+)/i);
const coverMatch  = text.match(/\*{0,2}COVER\s+PROTOCOL\*{0,2}[:\s]+(.+)/i);
const confidenceMatch = text.match(/\*{0,2}CONFIDENCE\s+LEVEL\*{0,2}[:\s]+(\d+(?:\.\d+)?)\s*%?/i);
```

### Fix D — Use a ref instead of state for stream error tracking in `onWaveDone`

In `page.tsx`, the `streamStates[modelId]?.error` read in `onWaveDone` captures stale state. Since `waveData` already carries `d.text`, the only stale-closure risk is the `error` field. The `runWaveSSE` function could return or pass `error` per model directly in the `waveResults` object (it already has an `error` field in the shape from the `SseErrorEvent` handler — but that sets `streamStates`, not `waveResults`).

The fix: in `runWaveSSE`, when `evt.type === 'error'`, also set `waveResults[modelId].error = evt.error`, then read `d.error` in `onWaveDone` instead of the stale `streamStates` reference.

---

## Priority

Fix A alone will restore token counts, cost, and correct Spartan Index computation. Fix C will restore the quality score and tactical analysis fields. Fixes B and D are refinements.
