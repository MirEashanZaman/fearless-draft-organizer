# Fearless Draft Organizer

Standalone Bo3/Bo5 League of Legends Fearless Draft organizer built for coaches, analysts, and esports broadcast rooms.

**Live Demo:** [https://fearless-draft-organizer.vercel.app](https://fearless-draft-organizer.vercel.app)

## Features

- **20-Step Tournament Draft Order:** Authentic LoL esports draft flow (`Ban 1 → Pick 1 → Ban 2 → Pick 2`) with live active-slot highlighting and step tracking.
- **SOFT & HARD Fearless Draft Rules:**
  - **HARD Fearless (Global):** Champions picked by either team in prior games are locked from being picked again for both sides while remaining bannable.
  - **SOFT Fearless (Team-Scoped):** Champions picked by a team in prior games are locked from being picked again by that same team while remaining available to ban or for the opponent to pick.
- **Instant Champion Filtering:** Real-time search bar, role filter pills (`All`, `Top`, `Jg`, `Mid`, `Bot`, `Sup`), and clear visual states distinguishing Available, Banned, Picked, and Fearless Pick-Locked champions.
- **Composition Balance & Coach Notes:** Live Blue vs. Red damage split (`AD`, `AP`, `Hybrid`, `Tank`), engage count, and per-game tactical notes persisted locally.
- **1-Click Demo Bo5:** Jump directly to Game 4 of a realistic pro Bo5 series with 30 Fearless-locked champions already drafted across Games 1–3.
- **Undo / Redo & JSON Portability:** Full history stack plus validated JSON series export and import.

## Architecture

```text
             Next.js Application
                     |
          +----------+----------+
          |                     |
      React UI             Zustand Store
          |                     |
   Draft Components       Draft Engine
   Champion Grid          Fearless Rules
   Composition            Undo / Redo
   Tactical Notes          JSON Validation
          |                     |
          +----------+----------+
                     |
                 localStorage
```

- **Framework:** Next.js App Router (`src/app/page.tsx`, `src/app/layout.tsx`) with React 19 and TypeScript strict mode.
- **State & Persistence:** Zustand (`src/store/useDraftStore.ts`) with `localStorage` persistence (`fearless-draft-organizer-series`), undo/redo snapshots, and pure Fearless lockout selectors.
- **Domain Types & Static Data:**
  - `src/types/draft.ts` — `Champion`, `DraftAction`, `GameState`, `SeriesState`, and the 20-step `DRAFT_ORDER`.
  - `src/data/champions.ts` — 52 meta pro-play champions indexed by `CHAMPION_BY_ID`.
- **Champion Assets:** Champion portraits load directly from **Riot Data Dragon CDN `14.24.1`** (`https://ddragon.leagueoflegends.com/cdn/14.24.1/img/champion/{Key}.png`).
- **UI & Motion:** Modular components (`DraftBoard`, `ChampionGrid`, `SeriesCompStrip`) styled with Tailwind CSS v4 and subtle Framer Motion transitions.

## Client-Side Security Model

All draft state lives client-side in `localStorage` with zero backend attack surface. Imported JSON payloads are hardened in `importSeriesJson`:

- Payloads larger than **100 KB** are rejected before `JSON.parse`.
- Strict schema validation verifies `format` (`Bo3` / `Bo5`), `fearlessMode` (`SOFT` / `HARD`), `games` length, and in-bounds `currentGameIndex`.
- Every ban and pick slot is validated against `CHAMPION_BY_ID`, rejecting unknown champion IDs and per-game duplicates.
- Slot occupancy is verified against `DRAFT_ORDER.slice(0, stepIndex)` so empty slots before `stepIndex` or populated slots beyond `stepIndex` are rejected without mutating existing state.
- Coach notes are clamped to **2000 characters**, and unexpected keys are stripped before committing to state or `localStorage`.

## Local Development & Testing

```bash
npm install
npm run dev
```

Run the full verification suite (`npm test` runs all 9 Vitest regression tests):

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

## JetBrains AI Workflow

This project was structured and hardened using an iterative AI-assisted engineering workflow compatible with JetBrains IDEs (WebStorm / IntelliJ IDEA + JetBrains AI Assistant / Junie):

1. **Typed Core First:** Lock down domain types (`src/types/draft.ts`), static pro-play metadata (`src/data/champions.ts`), and Zustand state transitions (`src/store/useDraftStore.ts`) before building UI components.
2. **Component Composition:** Wire presentation components directly to narrow Zustand selectors to minimize re-renders and keep draft state deterministic.
3. **Audit & Regression Loop:** Audited `src/store/useDraftStore.ts`, `src/types/draft.ts`, and `src/store/useDraftStore.test.ts` in WebStorm with Junie, expanding the Vitest suite to 9 regression tests covering `BAN_2`/`PICK_2` transitions, `Bo5 → Bo3` undo/redo restoration, exact `100 KB` multi-byte UTF-8 import boundaries, cross-slot duplicates, and prototype-key rejection alongside TypeScript strict checks, ESLint, and production Next.js builds.

## License

MIT — see [LICENSE](./LICENSE).
