# 7. Open Questions

These are the decisions that change what Milestone 1 actually looks like.
My recommendation is listed with each — but these are genuinely yours to
decide, not things I should decide for you.

## Answered so far

- **Q2 (AI backend for inference)** — you're interested in NVIDIA's coding
  models (Nemotron, via NVIDIA NIM API). Important distinction: this is the
  AI that runs *inside your finished product* (powering its chat/code-gen
  features), separate from the AI (Claude Code) that's writing the product's
  code right now. Nemotron via API is a fine, doable choice for that inner
  layer — just an API call like any other model provider. Decide this when
  we actually build a feature that needs it; no need to lock it in yet.
- **Q3 (solo/team/timeframe) — answered**: you have zero coding knowledge
  and want AI to write 100% of the code while you direct and test. See the
  **Reality Check** below — this is the single biggest factor in how we
  scope Milestone 1.

## Reality check: zero coding knowledge + "AI writes everything"

This is a completely valid way to build software — it's what we're doing
right now. But it changes what a responsible Milestone 1 looks like:

- **Full clones of VS Code/Cursor/Antigravity are not a good first project**,
  even with AI writing all the code. Those are million-line codebases built
  by large teams over years. If we start there, you'd spend months without
  anything you could open and actually click around in — and you have no
  way to independently tell if the code AI writes along the way is
  drifting off course, since you can't read it yourself. That's a risk
  specifically because of the "zero coding knowledge" part, not a knock on
  the plan.
- **The fix isn't "give up on the vision," it's "sequence it differently."**
  We pick the smallest possible slice of Hero Feature 1 (the AI Architect —
  see [hero features](02-hero-features.md)) and build *that* as a
  standalone, simple app first. Something you can open in a browser, type
  an app idea into, and get a real blueprint back — days, not months.
- **Why this matters for you specifically**: every time we finish something
  small, you get to test it, react to it, and tell me it's wrong or right.
  That feedback loop is how a non-coder stays in control of an AI-built
  project. A giant IDE clone doesn't give you that loop until it's "done" —
  which is exactly the kind of project that quietls stall.
- Once the small version works and feels right, we grow it — add the editor
  shell around it, then the next hero feature, and so on, following the
  [roadmap](06-roadmap.md) milestones in order.

**My recommendation for the actual next step**: build a minimal, ugly,
single-page version of the AI Architect (Hero Feature 1) first — no IDE
shell, no editor, just: text box in → blueprint document out. If you want,
say the word and we start that today.

## 1. Build on top of VS Code, or build a new shell from scratch?

- **Recommendation: fork/extend VS Code (or an existing open-source
  Electron+Monaco base) rather than building an editor shell from zero.**
  The extension ecosystem and editor correctness (LSP, syntax highlighting,
  debugging) are enormous sunk costs already solved. Your differentiation
  is the AI/architect/test layers, not the text editor.

## 2. Which AI model(s) power the agents, and who pays for inference?

- The Architect and Test Pilot agents are the product. This needs a real
  answer: which model API, what's the cost per "architect run" or "test
  run," and how does that map to a pricing plan. Worth costing out before
  Milestone 1 is "done," since it affects whether the product is
  sustainable per-user.

## 3. Solo build or team, and over what timeframe?

- The full catalog in chapter 3 easily represents 1-2 years of work for a
  small team. Confirm the milestone-1 scope in chapter 6 actually matches
  the time/people you have, and cut further if needed — better to ship
  Milestone 1 well than to half-build three milestones at once.

## 4. Platform target: desktop app, or web-based IDE?

- Desktop (Electron/Tauri) gives full filesystem/terminal/browser control
  more easily. Web-based (like Replit/Codespaces) is more accessible but
  harder to get deep browser-automation and local-process control right.
  The AI Test Pilot feature in particular is easier with real local process
  control — leans toward desktop first.

## 5. How much of the "hero feature" list do you personally want to prototype first?

- I'd suggest picking **one** hero feature (Architect is the most
  differentiated and cheapest to prototype — it's mostly a well-designed
  prompt + structured output + a document UI) and building a working demo
  of just that, before touching the IDE shell at all. That validates the
  core idea fastest.

---

Once you've got answers (even rough ones) to #1, #3, and #4, we can turn
Milestone 1 into an actual task list and start writing code.
