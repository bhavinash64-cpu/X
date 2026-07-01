# 2. The Hero Features

Out of ~150 ideas in the source chat, these five are the ones that are
genuinely differentiated (not just "nice AI panel #12") and would justify
someone switching editors. Everything else in the catalog supports these five.

## 1. AI Project Architect ("before the first line of code")

User pastes an idea in plain English ("hostel management app for
colleges"). Before any code exists, the AI generates a full blueprint:

- Recommended tech stack + 2-3 alternative stacks (budget/startup/enterprise),
  with reasoning for each choice
- Folder structure, with an explanation of each folder
- Database design (tables, relationships, ER diagram)
- API surface (endpoint list)
- Screen/user-flow list
- Security plan, testing plan, deployment plan
- Cost estimate (hosting/DB/storage/AI APIs, monthly)
- Roadmap broken into milestones
- A self-critique pass ("AI reviews its own plan and lists weaknesses")

This blueprint is a **living document** — as the project grows, the AI
revisits it ("your project now has 50 endpoints, consider restructuring").

This is the single most differentiated idea in the whole chat and should be
Milestone 1 material (see [roadmap](06-roadmap.md)).

## 2. AI Test Pilot (autonomous QA)

One click: the IDE starts the app (`npm install`, `npm run dev`, wait for
localhost), opens a real or embedded browser, and drives it like a user —
clicking, logging in, filling forms, navigating — then reports results as a
live checklist (✓ Login, ✓ Register, ⏳ Payments...).

On failure, it reports **root cause**, not "test failed": e.g. "Login
button → backend returned 500 → auth route likely crashed → suggested fix:
check `auth/login`." Optionally proposes a fix, re-runs, and reports success.

Includes visual regression checks (alignment, overflow, broken images),
accessibility checks (contrast, ARIA, keyboard nav), basic security checks
(XSS/SQLi/CSRF probes), and multi-browser/multi-device runs.

**Unique twist worth keeping**: "AI User Simulation" — instead of scripted
tests, pick a persona (Beginner, Power User, Malicious User, Slow Internet,
First-Time Visitor) and the AI explores the app in that persona's style to
surface issues scripted tests miss.

## 3. MCP Center (visible infrastructure, not hidden config)

Instead of MCP servers buried in settings, a dedicated workspace panel: list
of connected servers with live health/latency, one-click install from a
marketplace with trust ratings, and an Apple-style permission prompt the
first time a server wants filesystem/browser/network access ("Allow once /
Always / Never"). The AI silently routes requests to the correct MCP server
based on task — the user doesn't pick "which server" manually.

## 4. Project Control Center (single source of truth for project health)

One screen replacing "10 different tools": build status, security score,
test status, dependency health, deployment status, docs freshness — as
clickable status cards, not a wall of text. This is the connective tissue
that makes the other hero features feel like one product instead of four
separate panels.

## 5. Design/Screenshot → Working App (mobile + web)

Upload a Figma file, screenshot, or wireframe. AI extracts navigation,
components, colors, typography, spacing and asks which target (React
Native / Flutter / native Android / web). It generates a full project —
UI, backend, auth, API, DB, tests, README — not just static screens.

---

Notes on scope: items 1 and 4 are realistically buildable by a small team in
months. Item 2 (autonomous browser QA) and item 5 (design-to-app) are much
larger engineering efforts (real browser automation, vision-based design
parsing) — treat them as later milestones, not MVP. See
[roadmap](06-roadmap.md) for sequencing.
