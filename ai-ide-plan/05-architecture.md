# 5. Technical Architecture

## Layers

```
Layer 1  Experience        UI/UX shell, panels, themes, animations
Layer 2  Developer Tools   Editor, terminal, git, browser preview
Layer 3  AI Platform       Architect agent, test agent, memory, agent orchestration
Layer 4  Services          Database tooling, auth, deploy integrations, MCP servers
Layer 5  Core Engine       Filesystem, workspace state, process management, extension host
```

Keep these layers actually decoupled in code — Layer 3 (AI) should talk to
Layer 4/5 through defined interfaces, not reach into UI state directly.
That's what lets you swap AI providers or add new agents later without
rewriting the shell.

## Realistic build blocks (don't build from scratch)

- **Editor core**: Monaco Editor (what VS Code itself uses) — don't write a
  text editor from scratch.
- **Extension compatibility**: build on the existing VS Code extension API
  where feasible, or an Electron + Monaco base, so the existing extension
  ecosystem is usable day one instead of needing to be rebuilt.
- **Desktop shell**: Electron (or Tauri if you want a lighter footprint and
  are OK with more native integration work).
- **MCP**: use the existing Model Context Protocol spec/servers rather than
  inventing a new plugin protocol — this is exactly what your MCP Center
  (hero feature 3) should be a UI on top of.
- **Browser automation** (for AI Test Pilot): Playwright or Puppeteer,
  not a custom browser driver.
- **AI agent orchestration**: this is genuinely custom work — the
  "architect agent," "test agent," and "memory" system are your actual
  product, not something to outsource.

## The two hardest engineering problems, honestly assessed

1. **AI Test Pilot** (autonomous browser QA with root-cause diagnosis) —
   this requires reliable browser automation + log/error correlation + a
   model that can map a stack trace back to "what a user would call this."
   Budget real time for this; it's not a weekend feature.
2. **Design → App** (Figma/screenshot → working code) — vision-based UI
   parsing plus code generation that produces *maintainable* output (not
   just pixel-matched markup) is a hard, ongoing R&D problem, not a
   one-time build. Scope the first version narrowly (e.g., one target
   framework, common component patterns only).

## Data the product needs to own

- **Project memory / decision log** — structured store (not just chat
  history) of: architecture decisions, why, alternatives considered, when.
  This underlies "Decision History" (catalog section A) and "Project DNA"
  — build the schema for this early since other features depend on it.
- **Project health state** — build status, test status, security findings,
  dependency status — this feeds the Project Control Center (hero feature
  4) and should be a single internal data model, not four separate ones.

## Sequencing implication

Because the Control Center and Architect agent both depend on a shared
"project state" model, build that shared model *before* building the pretty
dashboards on top of it. See [roadmap](06-roadmap.md) Milestone 1.
