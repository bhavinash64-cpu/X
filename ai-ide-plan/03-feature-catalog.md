# 3. Full Feature Catalog

Every idea from the source chat, deduplicated and grouped. Tiers:

- **T0** — supports a hero feature directly, consider for MVP
- **T1** — high value, realistic post-MVP addition
- **T2** — good idea, later / polish phase
- **T3** — cut or defer indefinitely (marketing fluff, huge scope for little payoff, or redundant with something else on this list)

## A. Planning & Architecture (feeds Hero Feature 1)

| Idea | Tier | Note |
|---|---|---|
| Requirement generator (functional/non-functional reqs, user stories, edge cases) | T0 | Same feature as AI Architect, just the input stage |
| Alternative stack comparison (budget/startup/enterprise/offline-first) | T0 | |
| Database designer + ER diagram from a text prompt | T0 | Overlaps with Database Studio (section C) |
| Cost estimator (hosting/DB/storage/AI API, monthly) | T0 | |
| Feature priority engine (Must/Should/Could/Future) | T1 | |
| Scalability forecast (100 → 1M users, what changes) | T1 | |
| Decision history log ("why Postgres" with pros/cons, revisitable months later) | T1 | This is genuinely useful and cheap to build — just structured notes tied to decisions |
| Architecture self-critique / score (security, performance, scalability %) | T1 | |
| Competitor analysis, monetization advice, "business advisor" | T2 | Valuable but is a different product surface (market research), not core IDE work — could be a thin AI-search wrapper later |
| "Project Evolution" stage-aware interface (idea→planning→dev→scale changes the UI) | T2 | Interesting but adds real UI complexity; revisit after MVP proves the core loop |

## B. Testing & QA (feeds Hero Feature 2)

| Idea | Tier | Note |
|---|---|---|
| One-click start app + open browser + run through main flows | T0 | Core of AI Test Pilot |
| Failure reports with root cause + suggested fix | T0 | |
| Live checklist UI during test run | T0 | |
| Screen recording of test run + replay on failure | T1 | |
| Visual checks (alignment, overflow, broken images, layout shift) | T1 | |
| Accessibility checks (keyboard nav, contrast, ARIA) | T1 | |
| Security probes (SQLi, XSS, CSRF, exposed secrets) | T1 | Be careful: scope this to the user's own app only, not external targets |
| Persona-based simulation (Beginner/Power/Malicious/Slow-network/First-time) | T1 | The most original idea in this section — keep it |
| Cross-browser matrix (Chrome/Edge/Firefox/Safari) | T2 | Real engineering cost (browser automation infra); defer |
| Device lab (phone/tablet/foldable/ultrawide) | T2 | |
| Performance testing (load time, bundle size, memory/CPU) | T2 | |

## C. Database Tooling

| Idea | Tier | Note |
|---|---|---|
| Natural-language → schema generator (tables, relations, indexes, migrations, seed data) | T0 | |
| Visual ER diagram, click a table to inspect | T0 | |
| Safe migrations (backup → preview → rollback available) | T0 | Non-negotiable once this exists — no silent destructive changes |
| Natural-language query ("show students who haven't paid") | T1 | |
| Import/export (SQL, CSV, Excel, JSON, dumps) | T1 | |
| Performance/index advisor | T1 | |
| Delete-confirmation with impact preview ("this deletes 18,000 rows — archive instead?") | T1 | Cheap, high trust payoff |
| Auto CRUD API generator from a table | T1 | |
| Schema version history / point-in-time restore | T2 | |
| Database security scanner (public tables, weak permissions) | T2 | |

## D. IDE Shell / Navigation / Search

| Idea | Tier | Note |
|---|---|---|
| Universal search (Ctrl+K) across files, settings, git, AI chats, DB, docs | T0 | Table-stakes for feeling "fast"; do this early |
| Adaptive sidebar (panels change based on current task) | T1 | |
| Right panel as "AI Workspace" (chat, notes, tasks, memory, docs, architecture, security) tabs | T0 | This is the connective UI for hero features 1 & 4 |
| Project Control Center / health dashboard | T0 | Hero feature 4 |
| Breadcrumbs in plain language instead of raw paths | T2 | |
| Command palette-style quick actions (Build/Fix/Explain/Deploy) | T1 | |
| Workspace layouts saved per task (coding/testing/deploy) | T2 | |
| Focus/Flow mode (hide distractions, auto-open relevant tools) | T2 | Good idea, but low priority vs. core loop |
| Session/crash restore (tabs, terminals, AI chats, unsaved state) | T1 | Reliability feature, do before public launch |

## E. Security

| Idea | Tier | Note |
|---|---|---|
| Secret scanning (warn on exposed API keys) | T0 | Cheap, high value, should exist from day one |
| Dependency vulnerability scanning | T0 | Can literally shell out to `npm audit`/`osv-scanner` initially |
| Permission prompts for MCP/extensions (Allow once/Always/Never) | T0 | Needed as soon as MCP Center exists |
| AI refuses clearly bad security decisions (plaintext passwords, no auth) with explanation | T1 | Guardrail, not a UI feature — implement as a system prompt/policy layer |
| Security score dashboard | T1 | |
| Encrypted local secret storage | T1 | |
| Audit logs, signed extensions | T2 | Needed once there's a marketplace/team mode, not before |

## F. Deployment & DevOps

| Idea | Tier | Note |
|---|---|---|
| Deploy checklist before shipping (tests pass, secrets set, build clean) | T1 | |
| Hosting comparison (cost/free tier/scaling) across providers | T1 | |
| One-click deploy pipeline view (GitHub → CI → host → DB → monitoring) | T2 | |
| Cost dashboard (live monthly estimate) | T2 | |
| Overnight/background builder (runs tests, fixes lint, updates docs while idle) | T2 | Cool but needs the core agent loop to be very reliable first — do this late |

## G. Extensions / Marketplace / Ecosystem

| Idea | Tier | Note |
|---|---|---|
| VS Code extension compatibility | T1 | Huge leverage — don't rebuild an extension ecosystem from scratch |
| MCP marketplace with ratings/security score | T1 | Part of hero feature 3 |
| Plugin health (fast/slow/unsafe/outdated/unused) | T2 | |
| AI-assisted plugin/extension creation | T3 | Cute, low near-term demand |

## H. Mobile / "App Forge" (design → app)

| Idea | Tier | Note |
|---|---|---|
| Figma/screenshot → working UI code (RN/Flutter/native) | T1 | Hero feature 5, but scope down: start with one target framework |
| Design system extraction from a Figma file (colors, type, spacing, tokens) | T1 | |
| Device preview matrix | T2 | |
| App store checklist / publish pipeline | T2 | |
| Reverse-engineer APK/screenshots into a fresh implementation | T3 | Legally/ethically murkier and technically heavy — cut unless there's a clear licensed-use case |

## I. Project Management / Progress

| Idea | Tier | Note |
|---|---|---|
| Smart checklist auto-updated from code state | T1 | |
| Progress % per area (frontend/backend/testing/deploy) | T2 | Hard to make this number honest/meaningful — treat as directional, not literal |
| Dependency graph visualization | T2 | |
| README/docs that regenerate automatically from project state | T1 | High value, moderate effort |

## J. Personalization / Modes

| Idea | Tier | Note |
|---|---|---|
| Beginner vs Pro mode (more/less hand-holding, same underlying product) | T1 | |
| Startup vs Enterprise mode (hide/show compliance & scale features) | T2 | |
| "Workspace DNA" — IDE learns your stack/style preferences over time and defaults to them | T2 | Nice differentiator, needs usage data to be worth building — do after there are real users |
| Theme engine (a few premium themes, not 100) | T2 | |

## K. Team / Collaboration

| Idea | Tier | Note |
|---|---|---|
| Team AI memory (shared decision history, "who changed auth and why") | T2 | Needs multi-user backend — bigger lift, defer until there's a team-tier product |
| See what teammates/agents are working on | T2 | |
| Shared prompt library | T3 | |

## L. Cut entirely (or explicitly out of scope for now)

- "Never hackable" as a claim — reframe as defense-in-depth (see [vision](01-vision.md))
- Voice coding — cute demo, not a workflow driver; revisit only if requested by users later
- Sound effects / celebratory animations — low priority polish
- Reverse-engineering competitor APKs — see note in section H

## M. Found on re-check (missed in the first pass)

Doing a second pass against the original chat turned up a few items that
didn't make it into sections A-L the first time. Added here for completeness:

| Idea | Tier | Note |
|---|---|---|
| Context panel: click a file, see related APIs/DB tables/tests/docs/past AI chats | T1 | Genuinely useful, moderate effort once the project-state model (see [architecture](05-architecture.md)) exists |
| AI Mentor: explanation depth adapts to declared skill level (beginner/intermediate/advanced) | T1 | Directly relevant to you as a first-time builder — worth prioritizing over generic "beginner mode" |
| AI Learning Center: hovering an unfamiliar library/pattern surfaces a short explainer + docs link | T2 | Pairs with AI Mentor above |
| Smart Dependency Manager (flags unused packages, estimates savings) + Auto Cleaner (dead code/unused imports/duplicate files) | T1 | Cheap to build on top of existing lint/dependency-analysis tools |
| Pre-commit AI code review (bugs/security/optimization found before commit) | T1 | Natural extension of the security scanning in section E |
| Code map: visual graph of components/APIs/services/DB, click to jump to code | T2 | Nice-to-have visualization once the project-state model exists |
| Daily productivity summary ("5 features shipped, 12 bugs fixed today") | T3 | Pure polish, no functional value — only worth it once the product is stable |
| New-project templates (React/Node/Python/Flutter/etc. starting points) | T0 | Should exist from the very first version — this is the concrete input to Hero Feature 1 |
| Ongoing code-quality score (not just the one-time architecture score in section A) | T2 | Same underlying scoring engine as the architecture self-critique — reuse it, don't build a second one |

**Answer to "did you add everything": mostly yes on the first pass, and yes
now.** Nothing from your original chat was silently dropped — items either
appear in sections A-L, or in this section M (the genuine gaps found on
re-check). The only things marked "cut" (section L) are ones I'm
recommending you skip, with a stated reason each — not things I hid.
