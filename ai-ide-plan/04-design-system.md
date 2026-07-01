# 4. UI/UX & Design System

## Layout

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Top Bar: Project · Universal Search (Ctrl+K) · Branch · AI status · User │
├───────────┬────────────────────────────────────────────┬─────────────────┤
│ Left Bar  │              Main Workspace                │   Right Panel   │
│ (nav)     │              (task surface)                │  (AI Workspace) │
│           │                                            │                 │
│ Explorer  │ Code editor / Browser preview / Terminal /│ Chat            │
│ Search    │ Database / Test runner / Git diff          │ Notes           │
│ Git       │                                            │ Architecture    │
│ Database  │                                            │ Security        │
│ Testing   │                                            │ Tasks/Checklist │
│ Deploy    │                                            │ Docs            │
│ Extensions│                                            │                 │
│ Security  │                                            │                 │
└───────────┴────────────────────────────────────────────┴─────────────────┘
```

- **Left bar = navigation** (where am I going). **Right panel = assistance**
  (what does the AI think). Keep this split strict — don't let chat leak
  into the left bar or file tools leak into the right panel.
- The left bar and main workspace adapt to the current task (coding vs.
  testing vs. deploying shows different tool subsets) — but the *right
  panel tabs stay constant* so the AI Workspace always feels like the same
  place.

## Interaction principles

1. **Two clicks max** to any common action. If it takes more, it's a
   design bug.
2. **No silent AI actions.** Every multi-file change shows a review step
   (files touched, diff preview) before applying — never auto-apply without
   consent for anything destructive or multi-file.
3. **Explain, don't just report.** "Fixed it" is not acceptable output. "I
   changed X in file Y because Z" is the bar.
4. **Progress, not spinners.** Any AI operation over ~2 seconds shows what
   step it's on ("Understanding project → Planning → Generating →
   Reviewing"), not a bare loading indicator.
5. **Confirm destructive actions with impact, not just "are you sure."**
   E.g. "this deletes 18,000 rows" beats a generic confirm dialog.
6. **Consistent component set.** One button component, one card component,
   one modal — reused everywhere. Do this before building feature screens,
   not after.

## Visual language

- Spacing scale: 4/8/12/16/20/24/32/48/64px. Nothing off-scale.
- Max 2 typefaces. Generous line height.
- Muted, non-neon palette; soft shadows; thin separators over heavy borders.
- Animations 150-250ms, used only where they communicate state change
  (panel open/close, AI thinking, success/error) — not decoration.
- A handful of well-designed themes (Light/Dark/Midnight/Glass) rather than
  a large theme marketplace early on.

## Reference points (for interaction patterns, not visual copying)

- **Linear** — speed, keyboard-first workflows
- **Raycast** — command palette / universal search
- **Arc** — sidebar behavior, workspace switching
- **Figma** — panel/canvas performance at scale
- **Stripe Dashboard** — data-dense tables and forms done cleanly
- **VS Code** — extension ecosystem conventions (don't reinvent these)

## Practical note

Full "Apple-level polish" (magnetic buttons, orb avatars, GPU-accelerated
everything) is a real cost center. Sequence it: get the layout, search, and
AI Workspace panel *functionally* right first, then spend a dedicated polish
pass per screen once the workflow is proven. See
[roadmap](06-roadmap.md) — polish is Milestone 2+, not Milestone 1.
