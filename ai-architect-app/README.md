# AI IDE (working prototype)

A real, working mini-IDE in your browser. It has:

- **File explorer** (left) — browse and open files in your `workspace/` folder
- **Code editor** (center) — the same editor engine VS Code uses (Monaco), with tabs and Ctrl+S to save
- **Live Preview** (center, toggle top-right) — see your HTML pages render live as you build
- **Command runner** (bottom) — run short commands like `npm install` or `dir`
- **AI Chat** (right) — a pair-programmer you can ask anything
- **AI Build agent** (right, 🔨 Build button) — describe a change and the AI edits your project files for you, then the preview updates
- **AI Architect** (right) — type an app idea, get a full blueprint, then one click turns it into real starter files
- **＋ New Project (AI)** (top) — describe an app, the AI generates a runnable starter project into your workspace

This is Rung 4 of the plan in `../ai-ide-plan/` — the AI can now read your whole
project and edit files directly (the "Cursor part"), wrapped in an actual IDE
shell with live preview. It is NOT a finished Antigravity/Cursor yet, but it now
looks and works like an IDE and the AI does real work.

## What it needs

- Node.js — already installed on this machine (v24). Nothing to do.
- Internet connection — the editor loads from a CDN, and the AI runs on
  OpenRouter's servers (nothing big is downloaded to your computer).
- An OpenRouter API key (only needed for the AI features — Chat, Build,
  Architect, New Project. The editor, file explorer, live preview, and command
  runner work without it).

## One-time setup

1. Get an API key:
   - Go to https://openrouter.ai/keys
   - Sign up / log in
   - Create a new key and copy it (starts with `sk-or-v1-...`)
2. In this folder there's a `.env` file — open it and paste your key after
   `OPENROUTER_API_KEY=` (a key is already set up on this machine).
3. Install dependencies (one time only):
   ```
   npm install
   ```

The default model is `nvidia/nemotron-3-super-120b-a12b:free` — a free NVIDIA
Nemotron model on OpenRouter. You can change it via `OPENROUTER_MODEL` in `.env`.

## Run it

```
npm start
```

Open http://localhost:3000 in your browser.

### Try this first

1. Click **＋ New Project (AI)** at the top right.
2. Type something like `a simple to-do list app` and click **Create Project**.
3. Watch files appear in the explorer on the left, the code open in the editor,
   and the page render in **Preview**.
4. In the **Chat** box on the right, type a change like `make the buttons blue and
   add a title` and press **🔨 Build** — the AI edits your files and the preview updates.

## Storage footprint

- Code: a few hundred KB.
- `node_modules`: ~3.7 MB.
- No AI model is stored locally — it runs on OpenRouter's servers. No multi-GB
  download.

## If something breaks

- **"Missing OPENROUTER_API_KEY"** — `.env` is missing or empty. See setup step 2.
- **"AI API error (404): No endpoints found for ..."** — the model name in `.env`
  (`OPENROUTER_MODEL`) isn't available. Browse https://openrouter.ai/models, pick a
  chat model, and paste its exact id as `OPENROUTER_MODEL`.
- **"AI API error (401)"** — the key is wrong or expired. Create a new one at
  https://openrouter.ai/keys.
- **Editor area is blank** — you need an internet connection (the editor loads from a CDN). Check you're online.
- **"address already in use"** — a previous copy is still running. Close the other terminal window, or change `PORT` in `.env` to `3001`.
- **Command runner hangs on `npm start`** — the runner is for *short* commands only. Long-running servers aren't supported yet (that's a later rung).

## Security note

Your API key lives only in `.env`, which is git-ignored and never sent anywhere
except OpenRouter. If a key was ever shared in a chat or screenshot, rotate it at
https://openrouter.ai/keys.
