# 6. Roadmap / Milestones

Sized for a small team (or solo + AI pair-programming), not a funded 50-person
startup. Each milestone should be independently demoable.

## Milestone 1 — Skeleton + AI Architect

Goal: prove the core differentiator (idea → blueprint) works and feels good,
inside a minimally usable shell.

- Basic IDE shell: file explorer, Monaco-based editor, terminal, git panel
- Right-panel "AI Workspace" with just two tabs: Chat, Architecture
- **AI Project Architect** (hero feature 1): text prompt → stack
  recommendation + folder structure + DB schema sketch + roadmap + cost
  estimate, shown as a reviewable document, not auto-applied
- Shared "project state" data model (from [architecture](05-architecture.md)) underlying the above
- Universal search (Ctrl+K) across files at minimum

**Demo**: paste an app idea, get a real blueprint, generate the scaffolded
project from it, open it in the editor.

## Milestone 2 — Project Control Center + Security basics

- Project Control Center dashboard (build/test/security/deps status as cards)
- Secret scanning + dependency vulnerability scanning (shell out to
  existing tools first, don't build scanners from scratch)
- Permission prompts for any MCP/extension access
- Decision log (structured "why we chose X") wired into the Architect output

**Demo**: open a project, see its health at a glance, see why past
decisions were made.

## Milestone 3 — Database Studio

- Natural-language schema generation + ER diagram
- Safe migrations (backup/preview/rollback)
- Delete-impact warnings

**Demo**: describe a schema in English, get tables + diagram + safe
migration flow.

## Milestone 4 — MCP Center

- Visible panel for connected MCP servers, health, permissions
- Basic marketplace/install flow
- AI auto-routes tasks to the right server without the user choosing manually

## Milestone 5 — AI Test Pilot (v1, scoped)

- One-click start app + open embedded browser
- Scripted walkthrough of major flows (login/signup/etc., defined by the
  user or inferred from routes)
- Root-cause failure reporting
- Defer: persona simulation, multi-browser matrix, visual/perf/security
  testing suites — add incrementally after v1 is solid

## Milestone 6 — Polish pass

- Apply the full [design system](04-design-system.md) treatment across all
  screens built so far (this is intentionally its own milestone — don't
  polish as you go, or you'll over-invest in screens that get reworked)
- Session/crash restore
- Theme set finalized

## Milestone 7 — Design → App (v1, one framework)

- Figma/screenshot import → design token extraction
- Code generation targeting exactly one framework end to end (pick React
  Native *or* Flutter *or* web first, not all three)

## Later / backlog (not sequenced yet)

Everything tagged T2/T3 in the [feature catalog](03-feature-catalog.md):
team mode, workspace personalization/DNA, overnight builder, extension
marketplace beyond MCP, mobile publish pipeline, cross-browser/device test
matrix, cost dashboard, competitor analysis.

## Explicit non-goals for now

- Multi-user/team backend (needed for Team AI Memory, collaboration) — real
  infra investment, don't start until there's a validated single-player
  product
- Voice coding, reverse-engineering competitor apps, sound design — cut per
  [feature catalog](03-feature-catalog.md) section L
