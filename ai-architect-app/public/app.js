/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id);
function escapeHtml(s) { const d = document.createElement('div'); d.textContent = s ?? ''; return d.innerHTML; }

const EXT_LANG = {
  js: 'javascript', mjs: 'javascript', ts: 'typescript', jsx: 'javascript', tsx: 'typescript',
  html: 'html', htm: 'html', css: 'css', json: 'json', md: 'markdown', py: 'python',
  java: 'java', c: 'c', cpp: 'cpp', cs: 'csharp', go: 'go', rs: 'rust', php: 'php',
  rb: 'ruby', sh: 'shell', sql: 'sql', yml: 'yaml', yaml: 'yaml', xml: 'xml',
};
function langFor(path) { return EXT_LANG[path.split('.').pop().toLowerCase()] || 'plaintext'; }

/* ---------- Monaco editor ---------- */
let editor = null;
const tabs = new Map(); // path -> { content, model, dirty }
let activeTab = null;

require.config({ paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.52.2/min/vs' } });
require(['vs/editor/editor.main'], () => {
  editor = monaco.editor.create($('editor'), {
    value: '',
    language: 'plaintext',
    theme: 'vs-dark',
    automaticLayout: true,
    fontSize: 13,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
  });
  editor.onDidChangeModelContent(() => {
    if (activeTab && tabs.has(activeTab)) {
      const t = tabs.get(activeTab);
      t.content = editor.getValue();
      if (!t.dirty) { t.dirty = true; renderTabs(); }
    }
  });
  editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, saveActive);
  loadTree();
});

/* ---------- File tree ---------- */
async function loadTree() {
  try {
    const r = await fetch('/api/tree');
    const { tree, error } = await r.json();
    if (error) throw new Error(error);
    const el = $('file-tree');
    el.innerHTML = '';
    if (!tree.length) { el.innerHTML = '<div class="tree-empty">Empty. Press “＋ New Project (AI)” to generate one.</div>'; return; }
    tree.forEach((node) => el.appendChild(renderNode(node)));
  } catch (e) {
    $('file-tree').innerHTML = `<div class="tree-empty">${escapeHtml(e.message)}</div>`;
  }
}

function renderNode(node) {
  const item = document.createElement('div');
  const row = document.createElement('div');
  row.className = 'tree-item';
  row.dataset.path = node.path;
  if (node.type === 'dir') {
    row.innerHTML = `<span class="icon">📁</span><span>${escapeHtml(node.name)}</span>`;
    const children = document.createElement('div');
    children.className = 'tree-children';
    node.children.forEach((c) => children.appendChild(renderNode(c)));
    row.addEventListener('click', (e) => { e.stopPropagation(); children.classList.toggle('hidden'); });
    item.appendChild(row);
    item.appendChild(children);
  } else {
    row.innerHTML = `<span class="icon">📄</span><span>${escapeHtml(node.name)}</span>`;
    row.addEventListener('click', (e) => { e.stopPropagation(); openFile(node.path); });
    item.appendChild(row);
  }
  return item;
}

/* ---------- Tabs / open / save ---------- */
async function openFile(path) {
  if (!tabs.has(path)) {
    try {
      const r = await fetch('/api/file?path=' + encodeURIComponent(path));
      const { content, error } = await r.json();
      if (error) throw new Error(error);
      const model = monaco.editor.createModel(content, langFor(path));
      tabs.set(path, { content, model, dirty: false });
    } catch (e) {
      alert('Could not open file: ' + e.message);
      return;
    }
  }
  switchTab(path);
  renderTabs();
}

function switchTab(path) {
  activeTab = path;
  const t = tabs.get(path);
  if (t && editor) editor.setModel(t.model);
  $('editor-empty').classList.add('hidden');
  document.querySelectorAll('.tree-item').forEach((el) => el.classList.toggle('active', el.dataset.path === path));
}

function closeTab(path) {
  const t = tabs.get(path);
  if (t?.model) t.model.dispose();
  tabs.delete(path);
  if (activeTab === path) {
    const next = tabs.keys().next().value;
    if (next) switchTab(next);
    else { activeTab = null; editor?.setModel(null); $('editor-empty').classList.remove('hidden'); }
  }
  renderTabs();
}

function renderTabs() {
  const bar = $('tab-bar');
  bar.innerHTML = '';
  tabs.forEach((t, path) => {
    const tab = document.createElement('div');
    tab.className = 'tab' + (path === activeTab ? ' active' : '');
    const name = path.split('/').pop();
    tab.innerHTML = `<span>${t.dirty ? '<span class="dirty">●</span> ' : ''}${escapeHtml(name)}</span><span class="close">✕</span>`;
    tab.querySelector('span').addEventListener('click', () => { switchTab(path); renderTabs(); });
    tab.querySelector('.close').addEventListener('click', (e) => { e.stopPropagation(); closeTab(path); });
    bar.appendChild(tab);
  });
}

async function saveActive() {
  if (!activeTab) return;
  const t = tabs.get(activeTab);
  try {
    const r = await fetch('/api/file', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: activeTab, content: t.content }),
    });
    const d = await r.json();
    if (d.error) throw new Error(d.error);
    t.dirty = false;
    renderTabs();
    termLog(`saved ${activeTab}`);
  } catch (e) {
    alert('Save failed: ' + e.message);
  }
}

$('refresh-tree').addEventListener('click', loadTree);

/* ---------- Command runner ---------- */
function termLog(text, cls) {
  const out = $('terminal-output');
  const line = document.createElement('div');
  if (cls) line.className = cls;
  line.textContent = text;
  out.appendChild(line);
  out.scrollTop = out.scrollHeight;
}

$('terminal-input').addEventListener('keydown', async (e) => {
  if (e.key !== 'Enter') return;
  const cmd = e.target.value.trim();
  if (!cmd) return;
  e.target.value = '';
  termLog('workspace> ' + cmd, 'cmd');
  try {
    const r = await fetch('/api/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: cmd }),
    });
    const d = await r.json();
    if (d.error) { termLog(d.error, 'err'); return; }
    if (d.stdout) termLog(d.stdout.trimEnd());
    if (d.stderr) termLog(d.stderr.trimEnd(), 'err');
    if (d.timedOut) termLog('(command timed out after 60s — this runner is for short commands)', 'err');
  } catch (err) {
    termLog(err.message, 'err');
  }
});

/* ---------- Run / Stop a live server ---------- */
let runPollTimer = null;
let runLogShown = 0;

async function startRun() {
  $('run-btn').disabled = true;
  termLog('▶ starting your app...', 'cmd');
  try {
    const r = await fetch('/api/server/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const d = await r.json();
    if (d.error) { termLog(d.error, 'err'); return; }
    runLogShown = 0;
    $('run-btn').classList.add('hidden');
    $('stop-btn').classList.remove('hidden');
    pollRunLogs();
    // Give the server a moment to boot, then point the preview at it.
    setTimeout(() => {
      const frame = $('preview-frame');
      $('preview-empty').classList.add('hidden');
      frame.classList.remove('hidden');
      frame.src = 'http://localhost:' + d.port + '/?t=' + Date.now();
      $('preview-url').textContent = 'localhost:' + d.port + ' (live server)';
      setView('preview');
    }, 2500);
  } catch (e) {
    termLog(e.message, 'err');
  } finally {
    $('run-btn').disabled = false;
  }
}

function pollRunLogs() {
  clearInterval(runPollTimer);
  runPollTimer = setInterval(async () => {
    try {
      const r = await fetch('/api/server/logs');
      const d = await r.json();
      if (d.logs.length < runLogShown) runLogShown = 0; // log buffer was reset/truncated
      const fresh = d.logs.slice(runLogShown);
      if (fresh.trim()) termLog(fresh.replace(/\n$/, ''));
      runLogShown = d.logs.length;
      if (!d.running) {
        clearInterval(runPollTimer);
        $('run-btn').classList.remove('hidden');
        $('stop-btn').classList.add('hidden');
      }
    } catch {}
  }, 1500);
}

async function stopRun() {
  try { await fetch('/api/server/stop', { method: 'POST' }); } catch {}
  clearInterval(runPollTimer);
  $('run-btn').classList.remove('hidden');
  $('stop-btn').classList.add('hidden');
  termLog('■ server stopped', 'cmd');
}

$('run-btn').addEventListener('click', startRun);
$('stop-btn').addEventListener('click', stopRun);

/* ---------- Live Preview ---------- */
async function loadPreviewTargets(autoShow = false) {
  try {
    const r = await fetch('/api/preview-targets');
    const { targets } = await r.json();
    const sel = $('preview-select');
    sel.innerHTML = '';
    targets.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t; opt.textContent = t;
      sel.appendChild(opt);
    });
    if (targets.length) {
      $('preview-empty').classList.add('hidden');
      $('preview-frame').classList.remove('hidden');
      refreshPreview();
      if (autoShow) setView('preview');
    } else {
      $('preview-empty').classList.remove('hidden');
      $('preview-frame').classList.add('hidden');
      $('preview-url').textContent = '';
    }
    return targets.length;
  } catch {
    return 0;
  }
}

function refreshPreview() {
  const target = $('preview-select').value;
  if (!target) return;
  const url = '/preview/' + target.split('/').map(encodeURIComponent).join('/') + '?t=' + Date.now();
  $('preview-frame').src = url;
  $('preview-url').textContent = 'localhost:3000/preview/' + target;
}

function setView(view) {
  const showPreview = view === 'preview';
  $('preview-wrap').classList.toggle('hidden', !showPreview);
  $('view-preview').classList.toggle('active', showPreview);
  $('view-code').classList.toggle('active', !showPreview);
  if (showPreview) loadPreviewTargets();
}

$('view-code').addEventListener('click', () => setView('code'));
$('view-preview').addEventListener('click', () => setView('preview'));
$('preview-refresh').addEventListener('click', refreshPreview);
$('preview-select').addEventListener('change', refreshPreview);

/* ---------- Right panel tabs ---------- */
document.querySelectorAll('.right-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.right-tab').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.right-panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    $('tab-' + btn.dataset.tab).classList.add('active');
  });
});

/* ---------- AI Chat ---------- */
const chatHistory = [];
async function sendChat() {
  const input = $('chat-input');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  addChat('user', text);
  chatHistory.push({ role: 'user', content: text });

  const thinking = addChat('ai thinking', 'Thinking');
  thinking.classList.add('loading-dots');
  try {
    const r = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: chatHistory.slice(-10) }),
    });
    const d = await r.json();
    thinking.remove();
    if (d.error) { addChat('ai', '⚠️ ' + d.error); return; }
    addAiMessage(d.reply);
    chatHistory.push({ role: 'assistant', content: d.reply });
  } catch (e) {
    thinking.remove();
    addChat('ai', '⚠️ ' + e.message);
  }
}
function addChat(cls, text) {
  const el = document.createElement('div');
  el.className = 'chat-msg ' + cls;
  el.textContent = text;
  $('chat-messages').appendChild(el);
  $('chat-messages').scrollTop = $('chat-messages').scrollHeight;
  return el;
}

// Render an AI reply, turning ```code``` blocks into formatted boxes with Copy + Apply.
function addAiMessage(text) {
  const el = document.createElement('div');
  el.className = 'chat-msg ai';
  const parts = text.split(/```[a-zA-Z0-9]*\n?([\s\S]*?)```/g);
  parts.forEach((part, i) => {
    if (i % 2 === 0) {
      if (part.trim()) {
        const p = document.createElement('div');
        p.className = 'chat-text';
        p.textContent = part.trim();
        el.appendChild(p);
      }
    } else {
      el.appendChild(makeCodeBlock(part.replace(/\n$/, '')));
    }
  });
  if (!el.children.length) el.textContent = text;
  $('chat-messages').appendChild(el);
  $('chat-messages').scrollTop = $('chat-messages').scrollHeight;
  return el;
}

function makeCodeBlock(codeText) {
  const block = document.createElement('div');
  block.className = 'code-block';

  const bar = document.createElement('div');
  bar.className = 'code-actions';
  const apply = document.createElement('button');
  apply.className = 'apply-code';
  apply.textContent = '✨ Apply for me';
  apply.title = 'Let the AI put this code in the right file — no copy-paste';
  apply.addEventListener('click', () => applyCodeSnippet(codeText));
  const copy = document.createElement('button');
  copy.textContent = '📋 Copy';
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(codeText); copy.textContent = '✓ Copied'; setTimeout(() => (copy.textContent = '📋 Copy'), 1500); } catch {}
  });
  bar.appendChild(apply);
  bar.appendChild(copy);

  const pre = document.createElement('pre');
  const code = document.createElement('code');
  code.textContent = codeText;
  pre.appendChild(code);

  block.appendChild(bar);
  block.appendChild(pre);
  return block;
}

// Route a code snippet through the Build agent so it lands in the correct file.
function applyCodeSnippet(code) {
  const instruction = 'Integrate the following code into the correct file(s) of my project, creating or editing files as needed. Keep everything else working:\n\n```\n' + code + '\n```';
  runAgent(instruction, 'Placing the code in the right file');
}
$('chat-send').addEventListener('click', sendChat);
$('chat-input').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); } });

/* ---------- AI Agent (Build) — proposes file edits for you to review ---------- */
async function runAgent(instruction, label = 'Working out the changes') {
  const thinking = addChat('ai thinking', label);
  thinking.classList.add('loading-dots');
  const btn = $('chat-build');
  btn.disabled = true;
  try {
    const r = await fetch('/api/agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ instruction }),
    });
    const d = await r.json();
    thinking.remove();
    if (d.error) { addChat('ai', '⚠️ ' + d.error); return; }
    const changes = d.changes || [];
    if (!changes.length) { addChat('ai', d.explanation || 'No changes were proposed.'); return; }

    const el = document.createElement('div');
    el.className = 'chat-msg build';
    const list = changes.map((c) => (c.isNew ? '＋ ' : '● ') + c.path).join('\n');
    el.innerHTML = `${escapeHtml(d.explanation || 'Proposed changes ready.')}<div class="files">${escapeHtml(list)}</div><div class="build-hint">Review the diff, then Accept or Reject →</div>`;
    $('chat-messages').appendChild(el);
    $('chat-messages').scrollTop = $('chat-messages').scrollHeight;

    showDiffReview(d.explanation, changes);
  } catch (e) {
    thinking.remove();
    addChat('ai', '⚠️ ' + e.message);
  } finally {
    btn.disabled = false;
  }
}

function buildWithAgent() {
  const input = $('chat-input');
  const instruction = input.value.trim();
  if (!instruction) return;
  input.value = '';
  addChat('user', '🔨 ' + instruction);
  runAgent(instruction);
}
$('chat-build').addEventListener('click', buildWithAgent);

/* ---------- Diff review (accept / reject AI changes) ---------- */
let diffEditor = null;
let pendingChanges = [];

function ensureDiffEditor() {
  if (diffEditor) return diffEditor;
  diffEditor = monaco.editor.createDiffEditor($('diff-editor'), {
    theme: 'vs-dark',
    automaticLayout: true,
    readOnly: true,
    renderSideBySide: true,
    fontSize: 13,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
  });
  return diffEditor;
}

function renderDiffFor(i) {
  const c = pendingChanges[i];
  if (!c) return;
  ensureDiffEditor();
  const prev = diffEditor.getModel();
  const original = monaco.editor.createModel(c.before || '', langFor(c.path));
  const modified = monaco.editor.createModel(c.after || '', langFor(c.path));
  diffEditor.setModel({ original, modified });
  if (prev) { prev.original?.dispose(); prev.modified?.dispose(); }
}

function showDiffReview(explanation, changes) {
  pendingChanges = changes;
  $('diff-explanation').textContent = explanation || '';
  const sel = $('diff-select');
  sel.innerHTML = '';
  changes.forEach((c, i) => {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = (c.isNew ? '＋ ' : '● ') + c.path;
    sel.appendChild(opt);
  });
  $('diff-wrap').classList.remove('hidden');
  $('editor-empty').classList.add('hidden');
  renderDiffFor(0);
  setTimeout(() => diffEditor && diffEditor.layout(), 50);
}

function hideDiffReview() {
  $('diff-wrap').classList.add('hidden');
  const m = diffEditor?.getModel();
  if (m) { m.original?.dispose(); m.modified?.dispose(); diffEditor.setModel(null); }
  pendingChanges = [];
}

async function acceptChanges() {
  if (!pendingChanges.length) return;
  const files = pendingChanges.map((c) => ({ path: c.path, content: c.after }));
  const applied = [...pendingChanges];
  $('diff-accept').disabled = true;
  try {
    const r = await fetch('/api/apply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ files }),
    });
    const d = await r.json();
    if (d.error) throw new Error(d.error);
    termLog('applied AI changes:');
    d.files.forEach((f) => termLog('  ✓ ' + f));
    hideDiffReview();

    await loadTree();
    for (const c of applied) {
      if (tabs.has(c.path)) {
        const t = tabs.get(c.path);
        t.model.setValue(c.after || '');
        t.content = c.after || '';
        t.dirty = false;
      }
    }
    renderTabs();
    if (applied[0] && !tabs.has(applied[0].path)) openFile(applied[0].path);
    addChat('ai', '✓ Applied changes to ' + d.files.length + ' file(s).');
    await loadPreviewTargets(true);
  } catch (e) {
    addChat('ai', '⚠️ ' + e.message);
  } finally {
    $('diff-accept').disabled = false;
  }
}

function rejectChanges() {
  hideDiffReview();
  addChat('ai', 'Discarded the proposed changes — nothing was written to your files.');
}

$('diff-accept').addEventListener('click', acceptChanges);
$('diff-reject').addEventListener('click', rejectChanges);
$('diff-select').addEventListener('change', (e) => renderDiffFor(+e.target.value));

/* ---------- AI Architect ---------- */
$('architect-generate').addEventListener('click', async () => {
  const idea = $('architect-idea').value.trim();
  const out = $('architect-result');
  if (!idea) { out.innerHTML = '<p class="tree-empty">Type an idea first.</p>'; return; }
  out.innerHTML = '<p class="tree-empty loading-dots">Designing your blueprint</p>';
  try {
    const r = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idea }),
    });
    const d = await r.json();
    if (d.error) throw new Error(d.error);
    renderBlueprint(d.blueprint, idea);
  } catch (e) {
    out.innerHTML = `<p class="tree-empty">⚠️ ${escapeHtml(e.message)}</p>`;
  }
});

function bpList(title, items) {
  if (!items || !items.length) return '';
  return `<div class="bp-section"><h3>${title}</h3><ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul></div>`;
}

function renderBlueprint(bp, idea) {
  const s = bp.summary || {};
  const rec = bp.stack?.recommended || {};
  let html = `
    <div class="bp-section">
      <h3>Summary</h3>
      <div class="bp-kv"><span class="k">Purpose:</span> ${escapeHtml(s.purpose)}</div>
      <div class="bp-kv"><span class="k">Users:</span> ${escapeHtml(s.targetUsers)}</div>
      <div class="bp-kv"><span class="k">Complexity:</span> ${escapeHtml(s.complexity)}</div>
      <div class="bp-kv"><span class="k">Time:</span> ${escapeHtml(s.estimatedTime)}</div>
    </div>
    <div class="bp-section">
      <h3>Recommended Stack</h3>
      <div class="bp-kv"><span class="k">Frontend:</span> ${escapeHtml(rec.frontend)}</div>
      <div class="bp-kv"><span class="k">Backend:</span> ${escapeHtml(rec.backend)}</div>
      <div class="bp-kv"><span class="k">Database:</span> ${escapeHtml(rec.database)}</div>
      <div class="bp-kv"><span class="k">Auth:</span> ${escapeHtml(rec.auth)}</div>
      <div class="bp-kv"><span class="k">Hosting:</span> ${escapeHtml(rec.hosting)}</div>
      <div class="bp-kv" style="margin-top:6px;color:var(--muted)">${escapeHtml(rec.reasoning)}</div>
    </div>`;

  if (bp.database?.tables?.length) {
    html += `<div class="bp-section"><h3>Database</h3>${bp.database.tables.map((t) =>
      `<div class="bp-kv"><strong>${escapeHtml(t.name)}</strong>: ${escapeHtml((t.columns || []).join(', '))}</div>`).join('')}</div>`;
  }
  if (bp.apis?.length) {
    html += `<div class="bp-section"><h3>APIs</h3>${bp.apis.map((a) =>
      `<div class="bp-kv"><strong>${escapeHtml(a.method)}</strong> ${escapeHtml(a.path)} — ${escapeHtml(a.description)}</div>`).join('')}</div>`;
  }
  html += bpList('Screens', bp.screens);
  html += bpList('Security', bp.security);
  if (bp.roadmap?.length) {
    html += `<div class="bp-section"><h3>Roadmap</h3>${bp.roadmap.map((m) =>
      `<div class="bp-kv"><strong>${escapeHtml(m.milestone)}</strong><ul>${(m.tasks || []).map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul></div>`).join('')}</div>`;
  }
  html += bpList('Risks', bp.risks);
  html += `<div class="bp-scaffold"><button class="btn-primary" id="bp-scaffold-btn">⚙️ Turn this into starter files</button></div>`;

  $('architect-result').innerHTML = html;
  $('bp-scaffold-btn').addEventListener('click', () => scaffold(idea));
}

/* ---------- Scaffold ---------- */
async function scaffold(idea) {
  const btn = $('bp-scaffold-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Generating files...'; }
  try {
    const r = await fetch('/api/scaffold', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idea }),
    });
    const d = await r.json();
    if (d.error) throw new Error(d.error);
    termLog('created project files:');
    d.files.forEach((f) => termLog('  + ' + f));
    await loadTree();
    if (d.files[0]) openFile(d.files[0]);
    // If the new project has a webpage, jump straight to the live preview.
    await loadPreviewTargets(true);
  } catch (e) {
    termLog('scaffold failed: ' + e.message, 'err');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '⚙️ Turn this into starter files'; }
  }
}

/* ---------- New Project modal ---------- */
$('new-project-btn').addEventListener('click', () => { $('modal').classList.remove('hidden'); $('modal-idea').focus(); });
$('modal-cancel').addEventListener('click', () => $('modal').classList.add('hidden'));
$('modal-create').addEventListener('click', async () => {
  const idea = $('modal-idea').value.trim();
  const status = $('modal-status');
  if (!idea) { status.textContent = 'Type an idea first.'; return; }
  status.textContent = 'Generating your project... this can take 20-40 seconds.';
  $('modal-create').disabled = true;
  await scaffold(idea);
  $('modal-create').disabled = false;
  $('modal').classList.add('hidden');
  status.textContent = '';
  $('modal-idea').value = '';
});
