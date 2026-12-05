# Strategy Simulation Suite

Eight strategy simulators in one web app, with one sign-in, a live dashboard, an AI board memo and a professional PDF report.
Designed by Dr. Kamran Hameed, Director CETA, HSM, UMT.

| # | Module | Framework | Built from repo |
|---|--------|-----------|-----------------|
| 1 | Vision & Mission Compass | Vision traits, 9 mission components | vision-compass |
| 2 | PESTLE Radar | PESTLE | pestle-vision-ai |
| 3 | 5C Situation Analysis | Customers, Context, Company, Collaborators, Competitors + launch simulation | new |
| 4 | Competitive Advantage Lab | RBV, Dynamic Capabilities, CAS | v0-simulator-documentation |
| 5 | Value Chain Simulator | Porter's Value Chain | chain-evolve-game |
| 6 | Strategic Position Analyzer | IFE, EFE, CPM | v0-strategic-analysis-app |
| 7 | Strategy Matrix Lab | SWOT, IFE, EFE, CPM, BCG, SPACE, QSPM | matrix-guide-ai |
| 8 | Strategic Thinking Simulator | Scan, complexity, decision, shock | v0-strategic-thinking-simulator |

## Case library

`/cases` holds 13 one-page fictional cases, one per tool: Vision & Mission, PESTLE, 5C, RBV/DC/CAS, Value Chain, Strategic Thinking, SWOT, IFE, EFE, CPM, BCG, SPACE and QSPM.
Each case has its own link (e.g. `/cases/ife`), a one-page PDF, and, where it applies, a **Load case data** button that fills the simulator.
IFE, EFE, CPM and QSPM follow one company (Meher Textiles); the IFE, EFE and CPM cases also load into the Position Analyzer.
Edit or add cases in `lib/suite/cases.ts`.

## Reports

- Every simulator: **Reports** menu (top bar) -> complete simulator report, or any single section.
- Section buttons also appear inside the simulators (e.g. each Matrix Lab tool, each PESTLE dimension, each Strategic Thinking round).
- Dashboard: full PDF across all eight simulators plus the AI board memo.

## Deploy (GitHub -> Vercel)

1. Create a new GitHub repository, e.g. `strategy-simulation-suite`.
2. Upload in two rounds (GitHub takes 100 files per upload): first drag the `modules` folder, commit; then drag everything else, commit. Drag folders, do not use the file picker.
3. On vercel.com: Add New -> Project -> Import the repository. Vercel detects **Next.js** automatically. Leave the build settings as they are and click **Deploy**.

## Turn on full AI (optional, free)

Without a key, every module still works and uses the built-in analyst.
For real AI analysis, get a free key at https://aistudio.google.com/apikey, then in Vercel:
Project -> Settings -> Environment Variables -> add `GEMINI_API_KEY` = your key -> Redeploy.
(Alternative: `GROQ_API_KEY` from https://console.groq.com/keys.)
Keys stay on the server and never reach the browser. Check status at `/api/ai`.

## Login

Default username and password: `kamran` / `kamran`.
To change them, add `NEXT_PUBLIC_SUITE_USER` and `NEXT_PUBLIC_SUITE_PASSWORD` in Vercel (Settings -> Environment Variables) and redeploy.
After the login, each participant enters their own name and organisation, which appear on their reports.
Note: this is a simple classroom gate checked in the browser, not bank-grade security.

## How data works

Each participant's progress and results are saved in their own browser. They hand in work by downloading the PDF (dashboard -> Download full PDF report, or Report on any module).

## Run locally

```
npm install
npm run dev
```
Open http://localhost:3000

## Structure

- `app/` pages: sign-in (`/`), dashboard (`/dashboard`), modules (`/sim/...`), AI endpoint (`/api/ai`)
- `modules/` the eight simulators
- `lib/suite/` module list, saved progress, AI client and prompts, PDF report engine
- `components/suite/` shared shell (top bar, journey rail, sign-in gate)
