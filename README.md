# Strategy Simulation Suite

Seven strategy simulators in one web app, with one sign-in, a live dashboard, an AI board memo and a professional PDF report.
Designed by Dr. Kamran Hameed, Director CETA, HSM, UMT.

| # | Module | Framework | Built from repo |
|---|--------|-----------|-----------------|
| 1 | Vision & Mission Compass | Vision traits, 9 mission components | vision-compass |
| 2 | PESTLE Radar | PESTLE | pestle-vision-ai |
| 3 | Competitive Advantage Lab | RBV, Dynamic Capabilities, CAS | v0-simulator-documentation |
| 4 | Value Chain Simulator | Porter's Value Chain | chain-evolve-game |
| 5 | Strategic Position Analyzer | IFE, EFE, CPM | v0-strategic-analysis-app |
| 6 | Strategy Matrix Lab | SWOT, IFE, EFE, CPM, BCG, SPACE, QSPM | matrix-guide-ai |
| 7 | Strategic Thinking Simulator | Scan, complexity, decision, shock | v0-strategic-thinking-simulator |

## Deploy (GitHub -> Vercel)

1. Create a new GitHub repository, e.g. `strategy-simulation-suite`.
2. Upload every file in this folder (Add file -> Upload files), then Commit. Do not upload `node_modules` or `.next`.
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
- `modules/` the seven simulators
- `lib/suite/` module list, saved progress, AI client and prompts, PDF report engine
- `components/suite/` shared shell (top bar, journey rail, sign-in gate)
