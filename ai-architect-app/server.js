import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs/promises';
import { existsSync, mkdirSync } from 'fs';
import { exec, spawn } from 'child_process';
import { fileURLToPath } from 'url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE = path.join(__dirname, 'workspace');
if (!existsSync(WORKSPACE)) mkdirSync(WORKSPACE, { recursive: true });

const app = express();
app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));
// Serve the user's project files so the Live Preview panel can render them.
app.use('/preview', express.static(WORKSPACE));

const API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = process.env.OPENROUTER_MODEL || 'nvidia/nemotron-3-super-120b-a12b:free';
const BASE_URL = 'https://openrouter.ai/api/v1';

async function callAI(messages, { temperature = 0.5, maxTokens = 4000, json = false } = {}) {
  if (!API_KEY) {
    throw new Error('Missing OPENROUTER_API_KEY. Add it to .env — see README.md.');
  }
  const body = { model: MODEL, messages, temperature, max_tokens: maxTokens };
  if (json) {
    // Force clean JSON and turn off chain-of-thought so reasoning text can't break parsing.
    body.response_format = { type: 'json_object' };
    body.reasoning = { enabled: false };
  }
  const r = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost:3000',
      'X-Title': 'AI IDE',
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(`AI API error (${r.status}): ${t.slice(0, 400)}`);
  }
  const d = await r.json();
  return d.choices?.[0]?.message?.content ?? '';
}

function extractJson(text) {
  if (!text || !text.trim()) throw new Error('Model returned an empty response. Try again.');
  let t = text.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  try { return JSON.parse(t); } catch {}
  // Scan for the first balanced {...} object, ignoring braces inside strings.
  const start = t.indexOf('{');
  if (start === -1) throw new Error('Model did not return JSON. Try again.');
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < t.length; i++) {
    const ch = t[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
    } else if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return JSON.parse(t.slice(start, i + 1));
  }
  throw new Error('Model did not return valid JSON. Try again.');
}

// Keep every file operation locked inside the workspace folder.
function safePath(rel) {
  const p = path.resolve(WORKSPACE, rel || '.');
  if (p !== WORKSPACE && !p.startsWith(WORKSPACE + path.sep)) {
    throw new Error('Path is outside the workspace.');
  }
  return p;
}

/* ---------- AI Architect: idea -> full blueprint ---------- */

const ARCHITECT_PROMPT = `You are a senior software architect producing a project blueprint for a non-technical founder.
Given a one- or two-sentence app idea, respond with ONLY valid JSON (no markdown fences, no commentary) matching exactly this shape:
{
  "summary": { "purpose": "string", "targetUsers": "string", "complexity": "Low | Medium | High", "estimatedTime": "string" },
  "stack": {
    "recommended": { "frontend": "string", "backend": "string", "database": "string", "auth": "string", "hosting": "string", "reasoning": "2-3 sentences" },
    "alternatives": [ { "name": "Budget", "summary": "string" }, { "name": "Enterprise", "summary": "string" } ]
  },
  "database": { "tables": [ { "name": "string", "columns": ["string"], "relationships": "string" } ] },
  "apis": [ { "method": "GET|POST|PUT|DELETE", "path": "string", "description": "string" } ],
  "screens": ["string"],
  "security": ["string"],
  "roadmap": [ { "milestone": "string", "tasks": ["string"] } ],
  "risks": ["string"]
}
Keep every array to 4-7 items, concrete and specific to the idea. Output raw JSON only.`;

app.post('/api/generate', async (req, res) => {
  const idea = (req.body?.idea || '').trim();
  if (!idea) return res.status(400).json({ error: 'Please describe your app idea first.' });
  try {
    const raw = await callAI(
      [{ role: 'system', content: ARCHITECT_PROMPT }, { role: 'user', content: `App idea: ${idea}` }],
      { temperature: 0.4, json: true }
    );
    res.json({ blueprint: extractJson(raw) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* ---------- Scaffold: idea -> real starter files on disk ---------- */

const SCAFFOLD_PROMPT = `You generate a small, runnable starter project for a beginner.
Given an app idea, output ONLY valid JSON: { "files": [ { "path": "relative/path", "content": "full file contents" } ] }.
Rules: 3 to 8 files, keep it minimal and immediately runnable (prefer a simple HTML/CSS/JS site, or a tiny Node/Express app). Include a short README.md. Paths are relative, no leading slash.
If you build a Node/Express app: include its own package.json (with a "start" script), use ES module "import" syntax (not require), and read the port from process.env.PORT (fall back to 3000). Output raw JSON only.`;

app.post('/api/scaffold', async (req, res) => {
  const idea = (req.body?.idea || '').trim();
  if (!idea) return res.status(400).json({ error: 'No idea provided.' });
  try {
    const raw = await callAI(
      [{ role: 'system', content: SCAFFOLD_PROMPT }, { role: 'user', content: `App idea: ${idea}` }],
      { temperature: 0.4, maxTokens: 6000, json: true }
    );
    const json = extractJson(raw);
    const written = [];
    for (const f of json.files || []) {
      if (!f.path) continue;
      const p = safePath(f.path);
      await fs.mkdir(path.dirname(p), { recursive: true });
      await fs.writeFile(p, f.content ?? '', 'utf8');
      written.push(f.path);
    }
    res.json({ files: written });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* ---------- AI Chat ---------- */

app.post('/api/chat', async (req, res) => {
  const messages = req.body?.messages;
  if (!Array.isArray(messages)) return res.status(400).json({ error: 'No messages.' });
  try {
    const reply = await callAI(
      [
        { role: 'system', content: 'You are a senior engineer pair-programming inside an IDE with a beginner. Be clear, concise, and encouraging. When you give code, keep it copy-pasteable.' },
        ...messages,
      ],
      { temperature: 0.6 }
    );
    res.json({ reply });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* ---------- AI Agent: reads project, writes file changes ---------- */

const AGENT_PROMPT = `You are a coding agent working inside a web IDE for a beginner.
You are given the current project files and an instruction. Make the change.
Respond with ONLY valid JSON: { "explanation": "1-3 sentences of what you did", "files": [ { "path": "relative/path", "content": "the FULL new contents of the file" } ] }.
Rules:
- Return the COMPLETE contents of every file you create or modify (never partial snippets or diffs).
- Only include files you actually changed or created.
- Keep the project runnable. Prefer plain HTML/CSS/JS so it previews live.
- Use relative paths, no leading slash.
Output raw JSON only, no markdown fences.`;

async function readProjectContext(dir = WORKSPACE, acc = []) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) await readProjectContext(full, acc);
    else {
      const rel = path.relative(WORKSPACE, full).split(path.sep).join('/');
      let content = await fs.readFile(full, 'utf8').catch(() => '');
      if (content.length > 8000) content = content.slice(0, 8000) + '\n... (truncated)';
      acc.push({ path: rel, content });
    }
  }
  return acc;
}

app.post('/api/agent', async (req, res) => {
  const instruction = (req.body?.instruction || '').trim();
  if (!instruction) return res.status(400).json({ error: 'No instruction.' });
  try {
    const files = await readProjectContext();
    const context = files.length
      ? files.map((f) => `--- FILE: ${f.path} ---\n${f.content}`).join('\n\n')
      : '(the project is currently empty)';
    const raw = await callAI(
      [
        { role: 'system', content: AGENT_PROMPT },
        { role: 'user', content: `Current project files:\n\n${context}\n\nInstruction: ${instruction}` },
      ],
      { temperature: 0.3, maxTokens: 8000, json: true }
    );
    const json = extractJson(raw);
    // Build a proposed change set WITHOUT writing — the user reviews the diff first.
    const changes = [];
    for (const f of json.files || []) {
      if (!f.path) continue;
      const p = safePath(f.path); // validates the path is inside the workspace
      const before = await fs.readFile(p, 'utf8').catch(() => null);
      changes.push({ path: f.path, before: before ?? '', after: f.content ?? '', isNew: before === null });
    }
    res.json({ explanation: json.explanation || 'Done.', changes });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Apply a reviewed change set to disk (called after the user clicks Accept).
app.post('/api/apply', async (req, res) => {
  const files = req.body?.files;
  if (!Array.isArray(files)) return res.status(400).json({ error: 'No files to apply.' });
  try {
    const written = [];
    for (const f of files) {
      if (!f.path) continue;
      const p = safePath(f.path);
      await fs.mkdir(path.dirname(p), { recursive: true });
      await fs.writeFile(p, f.content ?? '', 'utf8');
      written.push(f.path);
    }
    res.json({ files: written });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/* ---------- Files ---------- */

async function buildTree(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const items = [];
  for (const e of entries) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const full = path.join(dir, e.name);
    const rel = path.relative(WORKSPACE, full).split(path.sep).join('/');
    if (e.isDirectory()) items.push({ name: e.name, path: rel, type: 'dir', children: await buildTree(full) });
    else items.push({ name: e.name, path: rel, type: 'file' });
  }
  items.sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'dir' ? -1 : 1));
  return items;
}

app.get('/api/tree', async (_req, res) => {
  try {
    res.json({ tree: await buildTree(WORKSPACE) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/file', async (req, res) => {
  try {
    res.json({ content: await fs.readFile(safePath(req.query.path), 'utf8') });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Find all .html files so the preview panel can offer them.
app.get('/api/preview-targets', async (_req, res) => {
  const targets = [];
  async function walk(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const e of entries) {
      if (e.name === 'node_modules' || e.name === '.git') continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) await walk(full);
      else if (e.name.toLowerCase().endsWith('.html')) {
        targets.push(path.relative(WORKSPACE, full).split(path.sep).join('/'));
      }
    }
  }
  try {
    await walk(WORKSPACE);
    targets.sort((a, b) => (a.endsWith('index.html') ? -1 : b.endsWith('index.html') ? 1 : a.localeCompare(b)));
    res.json({ targets });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/file', async (req, res) => {
  try {
    const p = safePath(req.body.path);
    await fs.mkdir(path.dirname(p), { recursive: true });
    await fs.writeFile(p, req.body.content ?? '', 'utf8');
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/* ---------- Command runner (short commands only) ---------- */

app.post('/api/run', (req, res) => {
  const command = (req.body?.command || '').trim();
  if (!command) return res.status(400).json({ error: 'No command.' });
  exec(command, { cwd: WORKSPACE, timeout: 60000, maxBuffer: 5 * 1024 * 1024, windowsHide: true }, (err, stdout, stderr) => {
    res.json({ stdout, stderr, code: err?.code ?? 0, timedOut: err?.killed ?? false });
  });
});

/* ---------- Live server runner (long-running dev servers) ---------- */

const RUN_PORT = 5180;
let runningProc = null;
let runLog = '';
let runInfo = { running: false, port: null, command: null };

function pushLog(s) {
  runLog += s;
  if (runLog.length > 40000) runLog = runLog.slice(-40000); // keep the tail
}

// Figure out how to start the project when the user doesn't give a command.
async function detectRunCommand() {
  const pkgPath = path.join(WORKSPACE, 'package.json');
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(await fs.readFile(pkgPath, 'utf8'));
      if (pkg.scripts?.start) return 'npm start';
      if (pkg.scripts?.dev) return 'npm run dev';
    } catch {}
  }
  for (const f of ['server.js', 'index.js', 'app.js']) {
    if (existsSync(path.join(WORKSPACE, f))) return `node ${f}`;
  }
  return null;
}

app.post('/api/server/start', async (req, res) => {
  if (runningProc) return res.status(400).json({ error: 'A server is already running. Stop it first.' });
  let command = (req.body?.command || '').trim();
  if (!command) command = await detectRunCommand();
  if (!command) {
    return res.status(400).json({ error: 'No runnable server found (no start script or server.js). This looks like a static site — use the Preview button instead.' });
  }
  runLog = '';
  pushLog(`$ ${command}   (PORT=${RUN_PORT})\n`);
  try {
    const child = spawn(command, { cwd: WORKSPACE, shell: true, windowsHide: true, env: { ...process.env, PORT: String(RUN_PORT) } });
    runningProc = child;
    runInfo = { running: true, port: RUN_PORT, command };
    child.stdout.on('data', (b) => pushLog(b.toString()));
    child.stderr.on('data', (b) => pushLog(b.toString()));
    child.on('exit', (code) => { pushLog(`\n[process exited with code ${code}]\n`); runningProc = null; runInfo.running = false; });
    child.on('error', (e) => { pushLog(`\n[failed to start: ${e.message}]\n`); runningProc = null; runInfo.running = false; });
    res.json({ ok: true, port: RUN_PORT, command });
  } catch (e) {
    runningProc = null;
    runInfo.running = false;
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/server/logs', (_req, res) => {
  res.json({ running: runInfo.running, port: runInfo.port, command: runInfo.command, logs: runLog });
});

app.post('/api/server/stop', (_req, res) => {
  if (!runningProc) { runInfo.running = false; return res.json({ ok: true, alreadyStopped: true }); }
  const pid = runningProc.pid;
  try {
    if (process.platform === 'win32') exec(`taskkill /pid ${pid} /T /F`, () => {});
    else runningProc.kill('SIGTERM');
  } catch {}
  runningProc = null;
  runInfo.running = false;
  pushLog('\n[stopped by user]\n');
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`AI IDE running at http://localhost:${PORT}`));
