# SPARTAN // CORTANA TACTICAL BENCHMARK

A Next.js tactical HUD application for benchmarking multiple LLMs via OpenRouter API, themed as a Spartan/Master Chief combat interface from the Halo universe.

![Screenshot placeholder](docs/screenshot.png)

## Prerequisites
- Node.js 18+
- An OpenRouter account and API key (https://openrouter.ai)

## Local Setup
1. Clone the repository
2. `npm install`
3. Create `.env.local` in the project root:
```
OPENROUTER_API_KEY=sk-or-your-key-here
```
4. `npm run dev` → open http://localhost:3000

## Deploying to Vercel
1. Push the repository to GitHub
2. Import the GitHub repo in Vercel (https://vercel.com/new)
3. In Vercel project settings → Environment Variables, add:
   - Name: `OPENROUTER_API_KEY`
   - Value: your OpenRouter API key
4. Deploy

## Project Structure
```
src/
  app/
    api/benchmark/route.ts   # Server-side OpenRouter proxy
    page.tsx                  # Main HUD page
    globals.css               # Global styles + scanlines
  components/
    ModelSelector.tsx
    ScenarioPanel.tsx
    ResultCard.tsx
    ComparisonTable.tsx
    BenchmarkCharts.tsx
    MissionHistory.tsx
  lib/
    models.ts                 # Available model definitions
    scenarios.ts              # Predefined combat scenarios
    parser.ts                 # Tactical field extractor + quality scorer
  types/
    index.ts                  # TypeScript interfaces
```

## Adding Models
Edit `src/lib/models.ts` and add an entry to the `AVAILABLE_MODELS` array with the OpenRouter model ID.

## Adding Scenarios
Edit `src/lib/scenarios.ts` and add an entry to the `PREDEFINED_SCENARIOS` array.
