/* ===================== demos-dp.js : shared tools for Design Project II and III ===================== */
/* Mounted by page.js on <div data-demo="id">. The CampusCare mock API (cc API) is used by the REST console
   here and by the Newman runner in demos-dp3.js. Everything runs in the browser; nothing is sent anywhere. */
const DEMOS = {};
function demoBox(title, sub, ...kids) { return h('div', { class: 'demo' }, h('h3', null, title), sub ? h('p', { class: 'sub' }, sub) : null, ...kids); }
const btn = (label, onclick, cls) => h('button', { type: 'button', class: 'btn sm' + (cls ? ' ' + cls : ''), onclick }, label);
const kv = (k, v, cls) => h('span', { class: 'kv ' + (cls || '') }, h('small', null, k), h('b', null, String(v)));
function put(el, ...kids) { clear(el); kids.flat(Infinity).forEach((c) => { if (c != null && c !== false) el.append(c); }); return el; }
function choiceGame(root, title, sub, items) {
  let k = 0, score = 0; const res = [];
  const head = h('div', { class: 'qhead' }), dots = h('div', { class: 'gq-dots' }), card = h('div', { class: 'game gq-card' });
  function paintHead() {
    put(head, h('span', null, k < items.length ? `Question ${k + 1} of ${items.length}` : 'Finished'), h('span', null, `Score ${score}`));
    put(dots, items.map((_, i) => h('i', { class: i < res.length ? (res[i] ? 'ok' : 'no') : i === k ? 'cur' : '' })));
  }
  function paint() {
    paintHead();
    if (k >= items.length) {
      put(card, h('div', { class: 'gm-win' }, h('b', null, `You scored ${score} of ${items.length}.`), ' ',
        score === items.length ? 'Perfect!' : score >= items.length * 0.7 ? 'Well done.' : 'Read the explanations and try again.', ' ',
        btn('Play again', () => { k = 0; score = 0; res.length = 0; paint(); }, 'pri')));
      return;
    }
    const it = items[k], why = h('div', { class: 'gwhy' });
    const btns = it.o.map((c, ci) => h('button', { type: 'button', class: 'btn sm', onclick: () => {
      if (res.length > k) return;
      const ok = ci === it.a; res.push(ok); if (ok) score++;
      btns.forEach((b2, i) => { b2.disabled = true; if (i === it.a) b2.classList.add('right'); else if (i === ci) b2.classList.add('wrong'); });
      put(why, h('p', { class: 'gq-why' }, h('b', null, ok ? 'Correct. ' : 'Not quite: ' + it.o[it.a] + '. '), it.w || ''),
        h('div', { class: 'gq-next' }, btn(k + 1 < items.length ? 'Next question ▶' : 'See your score ▶', () => { k++; paint(); }, 'pri')));
      paintHead();
    } }, c));
    put(card, h('div', { class: 'grow' }, h('div', { class: 'gq' }, it.t), h('div', { class: 'row tight' }, btns), why));
  }
  root.append(demoBox(title, sub, head, dots, card));
  paint();
}
function scoreGame(root, title, sub, items, choices) {
  choiceGame(root, title, sub, items.map((it) => ({ t: it.t, o: choices.map((c) => c.l), a: choices.findIndex((c) => c.v === it.a), w: it.w })));
}
function stepper(n, render, opts) {
  opts = opts || {};
  let i = 0, timer = null;
  const count = h('span', { class: 'os-count' });
  const prev = btn('◀ Back', () => go(i - 1)), next = btn('Next ▶', () => go(i + 1), 'pri'), reset = btn('Reset', () => { stop(); go(0); });
  const play = btn('▶ Play', () => { if (timer) stop(); else { if (i >= n - 1) go(0); play.textContent = '❚❚ Pause'; timer = setInterval(() => { if (i >= n - 1) stop(); else go(i + 1); }, opts.ms || 1400); } });
  function stop() { if (timer) clearInterval(timer); timer = null; play.textContent = '▶ Play'; }
  function go(k) { i = Math.max(0, Math.min(n - 1, k)); prev.disabled = i === 0; next.disabled = i === n - 1; count.textContent = `Step ${i + 1} of ${n}`; render(i); }
  const el = h('div', { class: 'row os-ctl' }, prev, next, play, reset, count);
  return { el, go, stop, setN(m) { n = m; go(Math.min(i, n - 1)); } };
}
const codeBlock = (src, lang, cls) => { const p = h('pre', { class: 'code ' + (lang || 'plain') + (cls ? ' ' + cls : '') }, src); HL.render(p); return p; };

/* ================= the CampusCare mock API (version 1) ================= */
function ccDB() {
  return {
    users: { 'Token nafisa-7f3a': { id: 1, username: 'nafisa', role: 'student' }, 'Token tania-91c2': { id: 2, username: 'tania', role: 'student' }, 'Token drrahman-55e1': { id: 9, username: 'drrahman', role: 'doctor', doctor_id: 1 } },
    doctors: [{ id: 1, name: 'Dr. Rahman', specialty: 'General medicine' }, { id: 2, name: 'Dr. Sultana', specialty: 'Dental' }],
    slots: [{ id: 11, doctor_id: 1, start: '2026-03-02T09:00', booked: true }, { id: 12, doctor_id: 1, start: '2026-03-02T09:20', booked: false }, { id: 13, doctor_id: 1, start: '2026-03-02T09:40', booked: false },
      { id: 21, doctor_id: 2, start: '2026-03-02T10:00', booked: false }, { id: 22, doctor_id: 2, start: '2026-03-02T10:30', booked: false }],
    appointments: [{ id: 101, slot_id: 11, patient_id: 2, status: 'booked', reason: 'Fever' }],
    nextId: 102
  };
}
function ccAPI(db, req) {
  const R = (status, body, headers) => ({ status, body, headers: Object.assign({ 'Content-Type': 'application/json' }, headers || {}) });
  const err = (status, detail, extra) => R(status, Object.assign({ detail }, extra || {}));
  const u = new URL(req.path, 'https://campuscare-api.onrender.com'), path = u.pathname.replace(/\/+$/, '') || '/', m = req.method.toUpperCase();
  const user = db.users[(req.headers && (req.headers.Authorization || req.headers.authorization)) || ''];
  let body = req.body;
  if (typeof body === 'string' && body.trim()) { try { body = JSON.parse(body); } catch (e) { return err(400, 'Request body is not valid JSON.'); } }
  const allow = (list) => (list.includes(m) ? null : R(405, { detail: `Method "${m}" not allowed.` }, { Allow: list.join(', ') }));
  let mm;
  if (path === '/api/v1/doctors') { const a = allow(['GET']); if (a) return a; return R(200, { count: db.doctors.length, results: db.doctors }); }
  if ((mm = /^\/api\/v1\/doctors\/(\d+)$/.exec(path))) { const a = allow(['GET']); if (a) return a; const d = db.doctors.find((x) => x.id === +mm[1]); return d ? R(200, d) : err(404, 'Not found.'); }
  if ((mm = /^\/api\/v1\/doctors\/(\d+)\/slots$/.exec(path))) {
    const a = allow(['GET']); if (a) return a;
    if (!db.doctors.find((x) => x.id === +mm[1])) return err(404, 'Not found.');
    let list = db.slots.filter((s) => s.doctor_id === +mm[1]);
    if (u.searchParams.get('free') === 'true') list = list.filter((s) => !s.booked);
    return R(200, { count: list.length, results: list });
  }
  if (path === '/api/v1/appointments') {
    const a = allow(['GET', 'POST']); if (a) return a;
    if (!user) return err(401, 'Authentication credentials were not provided.', {});
    if (m === 'GET') { const list = db.appointments.filter((x) => (user.role === 'doctor' ? db.slots.find((s) => s.id === x.slot_id).doctor_id === user.doctor_id : x.patient_id === user.id)); return R(200, { count: list.length, results: list }); }
    if (!body || typeof body !== 'object' || body.slot_id == null) return err(400, 'Invalid input.', { errors: { slot_id: ['This field is required.'] } });
    const slot = db.slots.find((s) => s.id === +body.slot_id);
    if (!slot) return err(404, 'Slot not found.');
    if (slot.booked) return err(409, 'This slot is already booked.');
    slot.booked = true;
    const ap = { id: db.nextId++, slot_id: slot.id, patient_id: user.id, status: 'booked', reason: body.reason || '' };
    db.appointments.push(ap);
    return R(201, ap, { Location: `/api/v1/appointments/${ap.id}` });
  }
  if ((mm = /^\/api\/v1\/appointments\/(\d+)$/.exec(path))) {
    const a = allow(['GET', 'PATCH', 'DELETE']); if (a) return a;
    if (!user) return err(401, 'Authentication credentials were not provided.');
    const ap = db.appointments.find((x) => x.id === +mm[1]);
    if (!ap) return err(404, 'Not found.');
    if (ap.patient_id !== user.id && user.role !== 'doctor') return err(403, 'You do not have permission to perform this action.');
    if (m === 'GET') return R(200, ap);
    if (m === 'PATCH') {
      if (!body || typeof body !== 'object') return err(400, 'Invalid input.');
      if (body.status && !['booked', 'cancelled', 'done'].includes(body.status)) return err(400, 'Invalid input.', { errors: { status: [`"${body.status}" is not a valid choice.`] } });
      Object.assign(ap, body); if (ap.status === 'cancelled') { const s = db.slots.find((x) => x.id === ap.slot_id); if (s) s.booked = false; }
      return R(200, ap);
    }
    db.appointments = db.appointments.filter((x) => x !== ap); const s = db.slots.find((x) => x.id === ap.slot_id); if (s) s.booked = false;
    return { status: 204, body: null, headers: {} };
  }
  if (path === '/api/v1/health') return R(200, { status: 'ok', database: 'ok' });
  return err(404, 'Not found.');
}
const STATUS_TEXT = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 500: 'Internal Server Error' };

DEMOS['rest-console'] = (root) => {
  let db = ccDB();
  const method = selectEl(['GET', 'POST', 'PATCH', 'DELETE', 'PUT'], 'GET', () => {}), path = textInput('/api/v1/doctors', { style: { width: '100%' }, 'aria-label': 'Request path' });
  const auth = selectEl([{ v: '', l: 'no token' }, { v: 'Token nafisa-7f3a', l: 'Token for nafisa (student)' }, { v: 'Token tania-91c2', l: 'Token for tania (student)' }, { v: 'Token drrahman-55e1', l: 'Token for Dr. Rahman (doctor)' }], '', () => {});
  const body = h('textarea', { rows: 3, class: 'wide', spellcheck: 'false', 'aria-label': 'Request body (JSON)' }, '');
  const out = h('div', { class: 'api-out' }), hist = h('ol', { class: 'api-hist' });
  const presets = [['List doctors', 'GET', '/api/v1/doctors', '', ''], ['Free slots of doctor 1', 'GET', '/api/v1/doctors/1/slots?free=true', '', ''], ['Book without a token', 'POST', '/api/v1/appointments', '', '{"slot_id": 12}'],
    ['Book slot 12 as nafisa', 'POST', '/api/v1/appointments', 'Token nafisa-7f3a', '{"slot_id": 12, "reason": "Headache"}'], ['Book a taken slot', 'POST', '/api/v1/appointments', 'Token nafisa-7f3a', '{"slot_id": 11}'],
    ['Missing slot_id', 'POST', '/api/v1/appointments', 'Token nafisa-7f3a', '{"reason": "Cough"}'], ['Someone else’s appointment', 'GET', '/api/v1/appointments/101', 'Token nafisa-7f3a', ''],
    ['Cancel (PATCH)', 'PATCH', '/api/v1/appointments/102', 'Token nafisa-7f3a', '{"status": "cancelled"}'], ['Wrong method', 'PUT', '/api/v1/doctors', '', ''], ['Unknown doctor', 'GET', '/api/v1/doctors/7', '', '']];
  function send() {
    const req = { method: method.value, path: path.value, headers: auth.value ? { Authorization: auth.value } : {}, body: body.value };
    const r = ccAPI(db, req);
    const reqTxt = `${req.method} ${req.path} HTTP/1.1\nHost: campuscare-api.onrender.com` + (auth.value ? `\nAuthorization: ${auth.value}` : '') + (body.value.trim() ? `\nContent-Type: application/json\n\n${body.value.trim()}` : '');
    const resTxt = `HTTP/1.1 ${r.status} ${STATUS_TEXT[r.status] || ''}\n` + Object.entries(r.headers).map(([k, v]) => `${k}: ${v}`).join('\n') + (r.body != null ? '\n\n' + JSON.stringify(r.body, null, 2) : '');
    put(out, h('div', { class: 'api-pane' }, h('div', { class: 'co-h' }, 'Request'), codeBlock(reqTxt, 'http', 'nonum small-code')),
      h('div', { class: 'api-pane' }, h('div', { class: 'co-h' }, h('span', { class: 'api-status s' + String(r.status)[0] }, `${r.status} ${STATUS_TEXT[r.status] || ''}`)), codeBlock(resTxt, 'http', 'nonum small-code')));
    hist.prepend(h('li', null, h('code', null, `${req.method} ${req.path}`), ' → ', h('b', { class: 'api-status s' + String(r.status)[0] }, String(r.status))));
    while (hist.children.length > 6) hist.lastChild.remove();
  }
  root.append(demoBox('CampusCare API console', 'A working copy of the CampusCare REST API runs inside this page. Send requests like Postman does and read the status code, headers and JSON. Try the presets, then change them.',
    h('div', { class: 'row tight api-presets' }, presets.map(([n, m, p, a, b]) => btn(n, () => { method.value = m; path.value = p; auth.value = a; body.value = b; send(); }))),
    h('div', { class: 'api-req' }, field('method', method), h('label', { class: 'fld', style: { flex: '1' } }, 'URL path', path), field('Authorization header', auth)),
    field('JSON body (POST, PATCH)', body), h('div', { class: 'row' }, btn('Send', send, 'pri'), btn('Reset data', () => { db = ccDB(); clear(hist); clear(out); })), out, h('h4', null, 'History'), hist));
};

/* ================= git: a branching simulator ================= */
DEMOS['git-sim'] = (root) => {
  let G;
  const reset = () => { G = { commits: [{ id: 'a1', parents: [], msg: 'Initial commit', lane: 0 }], branches: { main: 'a1' }, lanes: ['main'], head: 'main', log: [] }; };
  reset();
  const pic = h('div', { class: 'git-pic' }), log = h('pre', { class: 'console-body git-log' }), input = textInput('', { style: { width: '100%' }, placeholder: 'git commit -m "Add booking form"', 'aria-label': 'git command' });
  let n = 1; const hex = () => (++n * 2654435761 >>> 0).toString(16).slice(0, 7);
  const anc = (a, b) => { const st = [b], seen = new Set(); while (st.length) { const c = st.pop(); if (c === a) return true; if (seen.has(c)) continue; seen.add(c); st.push(...G.commits.find((x) => x.id === c).parents); } return false; };
  function run(cmd) {
    const say = (t) => G.log.push(t);
    G.log.push('$ ' + cmd);
    const t = cmd.trim().replace(/\s+/g, ' ');
    let m;
    const cur = G.branches[G.head];
    if ((m = /^git commit(?: -a)? -m ["'](.+)["']$/.exec(t))) {
      const id = hex(); G.commits.push({ id, parents: [cur], msg: m[1], lane: G.lanes.indexOf(G.head) }); G.branches[G.head] = id; say(`[${G.head} ${id}] ${m[1]}`);
    } else if ((m = /^git (?:branch|switch -c|checkout -b) ([\w./-]+)$/.exec(t))) {
      if (G.branches[m[1]]) { say(`fatal: a branch named '${m[1]}' already exists`); return; }
      G.branches[m[1]] = cur; G.lanes.push(m[1]);
      if (!/^git branch/.test(t)) { G.head = m[1]; say(`Switched to a new branch '${m[1]}'`); } else say(`(branch ${m[1]} created at ${cur}; you are still on ${G.head})`);
    } else if ((m = /^git (?:switch|checkout) ([\w./-]+)$/.exec(t))) {
      if (!G.branches[m[1]]) { say(`error: pathspec '${m[1]}' did not match any branch`); return; }
      G.head = m[1]; say(`Switched to branch '${m[1]}'`);
    } else if ((m = /^git merge (?:--no-ff )?([\w./-]+)$/.exec(t))) {
      const other = G.branches[m[1]], noff = / --no-ff /.test(t + ' ');
      if (!other) { say(`merge: ${m[1]} - not something we can merge`); return; }
      if (anc(other, cur)) { say('Already up to date.'); return; }
      if (anc(cur, other) && !noff) { G.branches[G.head] = other; say(`Updating ${cur}..${other}\nFast-forward`); return; }
      const id = hex(); G.commits.push({ id, parents: [cur, other], msg: `Merge branch '${m[1]}' into ${G.head}`, lane: G.lanes.indexOf(G.head) }); G.branches[G.head] = id; say(`Merge made by the 'ort' strategy.`);
    } else if ((m = /^git branch -d ([\w./-]+)$/.exec(t))) {
      if (m[1] === G.head) { say(`error: cannot delete branch '${m[1]}' checked out`); return; }
      if (!G.branches[m[1]]) { say(`error: branch '${m[1]}' not found`); return; }
      if (!anc(G.branches[m[1]], G.branches[G.head])) { say(`error: the branch '${m[1]}' is not fully merged.`); return; }
      delete G.branches[m[1]]; say(`Deleted branch ${m[1]}.`);
    } else if (/^git (log|status)/.test(t)) {
      say(`On branch ${G.head}`); let c = G.branches[G.head]; const seen = []; while (c && seen.length < 8) { const x = G.commits.find((y) => y.id === c); seen.push(`${x.id} ${x.msg}`); c = x.parents[0]; } say(seen.join('\n'));
    } else say('This simulator understands: git commit -m "…", git branch NAME, git switch NAME, git switch -c NAME, git merge [--no-ff] NAME, git branch -d NAME, git log.');
  }
  function draw() {
    const k = [], X = (i) => 40 + i * 62, Y = (l) => 34 + l * 46, idx = {};
    G.commits.forEach((c, i) => { idx[c.id] = i; });
    G.lanes.forEach((b, l) => k.push(D.T(8, Y(l), b, 'dg-s', 'start')));
    G.commits.forEach((c, i) => c.parents.forEach((p) => { const pi = idx[p], pc = G.commits[pi]; k.push(D.line([[X(pi) + 70, Y(pc.lane)], [X(i) + 70, Y(c.lane)]], { cls: 'dg-thin' })); }));
    const headId = G.branches[G.head];
    G.commits.forEach((c, i) => {
      k.push(sv('g', { class: 'git-c' + (c.id === headId ? ' head' : '') + (c.parents.length > 1 ? ' merge' : '') }, sv('circle', { cx: X(i) + 70, cy: Y(c.lane), r: 11 }), sv('title', null, `${c.id} ${c.msg}`)));
      k.push(D.T(X(i) + 70, Y(c.lane) + 22, c.id.slice(0, 4), 'dg-s'));
    });
    Object.entries(G.branches).forEach(([b, id]) => { const i = idx[id], c = G.commits[i]; const lbl = b + (b === G.head ? ' ← HEAD' : ''); k.push(sv('g', { class: 'git-ref' + (b === G.head ? ' head' : '') }, sv('rect', { x: X(i) + 56, y: Y(c.lane) - 34 - (Object.keys(G.branches).filter((o) => G.branches[o] === id).indexOf(b)) * 0, width: lbl.length * 7 + 10, height: 16, rx: 3 }), D.T(X(i) + 61, Y(c.lane) - 26, lbl, 'dg-s', 'start'))); });
    const W = Math.max(520, X(G.commits.length) + 120), Hh = Y(G.lanes.length) + 6;
    put(pic, sv('svg', { viewBox: `0 0 ${W} ${Hh}`, class: 'ai-svg git-svg', role: 'img', 'aria-label': 'Commit graph' }, k));
    log.textContent = G.log.slice(-14).join('\n');
    log.scrollTop = log.scrollHeight;
  }
  const scripts = {
    feature: ['git switch -c feature/booking-form', 'git commit -m "Add booking form"', 'git commit -m "Validate slot choice"', 'git switch main', 'git merge --no-ff feature/booking-form', 'git branch -d feature/booking-form'],
    parallel: ['git switch -c feature/login', 'git commit -m "Login page"', 'git switch main', 'git switch -c feature/slots', 'git commit -m "List free slots"', 'git switch main', 'git commit -m "Hotfix: typo on home page"', 'git merge feature/login', 'git merge feature/slots'],
    ff: ['git switch -c fix/footer', 'git commit -m "Fix footer link"', 'git switch main', 'git merge fix/footer']
  };
  let queue = [];
  const stepB = btn('Next command ▶', () => { if (queue.length) { run(queue.shift()); draw(); } stepB.disabled = !queue.length; }, 'pri');
  function load(name) { reset(); queue = scripts[name].slice(); stepB.disabled = false; draw(); }
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && input.value.trim()) { run(input.value); input.value = ''; draw(); } });
  root.append(demoBox('Git branches, commit by commit', 'Type git commands (press Enter) or replay a scenario one command at a time. Each circle is a commit; labels are branches; HEAD is the branch you are on.',
    h('div', { class: 'row' }, seg([{ v: 'feature', l: 'Feature branch + PR merge' }, { v: 'parallel', l: 'Two features in parallel' }, { v: 'ff', l: 'Fast-forward merge' }], 'feature', load).el, stepB, btn('Start empty', () => { reset(); queue = []; stepB.disabled = true; draw(); })),
    input, pic, log));
  load('feature');
};

/* ================= Tailwind: a class playground (a small subset of Tailwind v3) ================= */
const TW_COLORS = {
  slate: { 50: '#f8fafc', 100: '#f1f5f9', 200: '#e2e8f0', 300: '#cbd5e1', 400: '#94a3b8', 500: '#64748b', 600: '#475569', 700: '#334155', 800: '#1e293b', 900: '#0f172a' },
  gray: { 50: '#f9fafb', 100: '#f3f4f6', 200: '#e5e7eb', 300: '#d1d5db', 400: '#9ca3af', 500: '#6b7280', 600: '#4b5563', 700: '#374151', 800: '#1f2937', 900: '#111827' },
  red: { 50: '#fef2f2', 100: '#fee2e2', 500: '#ef4444', 600: '#dc2626', 700: '#b91c1c' }, amber: { 50: '#fffbeb', 100: '#fef3c7', 400: '#fbbf24', 500: '#f59e0b', 600: '#d97706', 800: '#92400e' },
  emerald: { 50: '#ecfdf5', 100: '#d1fae5', 500: '#10b981', 600: '#059669', 700: '#047857', 800: '#065f46' }, blue: { 50: '#eff6ff', 100: '#dbeafe', 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8' },
  indigo: { 50: '#eef2ff', 100: '#e0e7ff', 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca' }, violet: { 50: '#f5f3ff', 100: '#ede9fe', 500: '#8b5cf6', 600: '#7c3aed', 700: '#6d28d9' },
  teal: { 50: '#f0fdfa', 100: '#ccfbf1', 500: '#14b8a6', 600: '#0d9488', 700: '#0f766e' }, white: '#ffffff', black: '#000000', transparent: 'transparent'
};
function twRule(cls) {
  /* returns [declarations, variant] for one class, or null if it is outside the subset */
  let variant = '', c = cls;
  const vm = /^(hover|focus|active|disabled):(.+)$/.exec(cls); if (vm) { variant = vm[1]; c = vm[2]; }
  const sp = (n) => (n === 'px' ? '1px' : (+n * 0.25) + 'rem');
  const col = (name) => { const m = /^([a-z]+)(?:-(\d{2,3}))?$/.exec(name); if (!m) return null; const p = TW_COLORS[m[1]]; if (!p) return null; return typeof p === 'string' ? p : p[m[2]] || null; };
  let m, d = null;
  const sizes = { xs: '.75rem;line-height:1rem', sm: '.875rem;line-height:1.25rem', base: '1rem;line-height:1.5rem', lg: '1.125rem;line-height:1.75rem', xl: '1.25rem;line-height:1.75rem', '2xl': '1.5rem;line-height:2rem', '3xl': '1.875rem;line-height:2.25rem' };
  const rad = { none: '0', sm: '.125rem', '': '.25rem', md: '.375rem', lg: '.5rem', xl: '.75rem', '2xl': '1rem', full: '9999px' };
  const sh = { sm: '0 1px 2px 0 rgb(0 0 0 / .05)', '': '0 1px 3px 0 rgb(0 0 0 / .1), 0 1px 2px -1px rgb(0 0 0 / .1)', md: '0 4px 6px -1px rgb(0 0 0 / .1), 0 2px 4px -2px rgb(0 0 0 / .1)', lg: '0 10px 15px -3px rgb(0 0 0 / .1), 0 4px 6px -4px rgb(0 0 0 / .1)', none: 'none' };
  const fixed = { flex: 'display:flex', 'inline-flex': 'display:inline-flex', grid: 'display:grid', block: 'display:block', hidden: 'display:none', 'items-center': 'align-items:center', 'items-start': 'align-items:flex-start',
    'justify-between': 'justify-content:space-between', 'justify-center': 'justify-content:center', 'justify-end': 'justify-content:flex-end', 'flex-col': 'flex-direction:column', 'flex-1': 'flex:1 1 0%', 'w-full': 'width:100%', 'mx-auto': 'margin-left:auto;margin-right:auto',
    'font-medium': 'font-weight:500', 'font-semibold': 'font-weight:600', 'font-bold': 'font-weight:700', 'text-center': 'text-align:center', uppercase: 'text-transform:uppercase', 'tracking-wide': 'letter-spacing:.025em', border: 'border-width:1px;border-style:solid', 'border-2': 'border-width:2px;border-style:solid',
    'transition': 'transition:all .15s', 'cursor-pointer': 'cursor:pointer', 'outline-none': 'outline:2px solid transparent', underline: 'text-decoration:underline', 'max-w-sm': 'max-width:24rem', 'max-w-md': 'max-width:28rem', truncate: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap', 'opacity-50': 'opacity:.5' };
  if (fixed[c]) d = fixed[c];
  else if ((m = /^(p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap)-(\d+(?:\.5)?|px)$/.exec(c))) {
    const v = sp(m[2]), k = m[1], P = k[0] === 'p' ? 'padding' : k === 'gap' ? 'gap' : 'margin';
    d = k === 'gap' ? `gap:${v}` : k.length === 1 ? `${P}:${v}` : k[1] === 'x' ? `${P}-left:${v};${P}-right:${v}` : k[1] === 'y' ? `${P}-top:${v};${P}-bottom:${v}` : `${P}-${{ t: 'top', b: 'bottom', l: 'left', r: 'right' }[k[1]]}:${v}`;
  } else if ((m = /^(w|h)-(\d+)$/.exec(c))) d = `${m[1] === 'w' ? 'width' : 'height'}:${sp(m[2])}`;
  else if ((m = /^text-(xs|sm|base|lg|xl|2xl|3xl)$/.exec(c))) d = `font-size:${sizes[m[1]]}`;
  else if ((m = /^text-(.+)$/.exec(c)) && col(m[1])) d = `color:${col(m[1])}`;
  else if ((m = /^bg-(.+)$/.exec(c)) && col(m[1])) d = `background-color:${col(m[1])}`;
  else if ((m = /^border-(.+)$/.exec(c)) && col(m[1])) d = `border-color:${col(m[1])}`;
  else if ((m = /^rounded(?:-(none|sm|md|lg|xl|2xl|full))?$/.exec(c))) d = `border-radius:${rad[m[1] || '']}`;
  else if ((m = /^shadow(?:-(sm|md|lg|none))?$/.exec(c))) d = `box-shadow:${sh[m[1] || '']}`;
  else if ((m = /^grid-cols-(\d+)$/.exec(c))) d = `grid-template-columns:repeat(${m[1]},minmax(0,1fr))`;
  else if ((m = /^ring-(\d)$/.exec(c))) d = `box-shadow:0 0 0 ${m[1]}px var(--tw-ring,#6366f1)`;
  return d ? [d, variant] : null;
}
DEMOS['tw-play'] = (root) => {
  const presets = {
    button: '<button class="px-4 py-2 rounded-lg bg-indigo-600 text-white font-semibold shadow hover:bg-indigo-700 transition">Book appointment</button>',
    card: '<div class="max-w-sm p-5 rounded-xl bg-white shadow-md border border-slate-200">\n  <p class="text-xs uppercase tracking-wide text-slate-500">General medicine</p>\n  <h3 class="mt-1 text-lg font-bold text-slate-900">Dr. Rahman</h3>\n  <p class="mt-2 text-sm text-slate-600">3 free slots today</p>\n  <button class="mt-4 w-full py-2 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700">See slots</button>\n</div>',
    badge: '<div class="flex gap-2">\n  <span class="px-2 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">Booked</span>\n  <span class="px-2 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">Waiting</span>\n  <span class="px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">Cancelled</span>\n</div>',
    form: '<div class="max-w-sm p-4 rounded-lg border border-slate-200 bg-white">\n  <label class="block text-sm font-medium text-slate-700">University ID</label>\n  <input class="mt-1 w-full px-3 py-2 rounded-md border border-slate-300 focus:border-indigo-500" placeholder="221-15-001">\n  <p class="mt-1 text-xs text-red-600">Enter your 9-digit ID.</p>\n</div>'
  };
  const ta = h('textarea', { rows: 6, class: 'wide', spellcheck: 'false', 'aria-label': 'HTML with Tailwind classes' }, presets.card);
  const prev = h('div', { class: 'tw-preview' }), css = h('div'), styleEl = h('style');
  function paint() {
    const html = ta.value.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+=/gi, ' data-x=');
    prev.innerHTML = html;
    const classes = new Set(); prev.querySelectorAll('[class]').forEach((el) => el.className.split(/\s+/).filter(Boolean).forEach((c) => classes.add(c)));
    const rules = [], unknown = [];
    classes.forEach((c) => { const r = twRule(c); if (!r) { unknown.push(c); return; } const sel = '.tw-preview .' + CSS.escape(c) + (r[1] ? ':' + r[1] : ''); rules.push(`${sel}{${r[0]}}`); });
    styleEl.textContent = '.tw-preview *{box-sizing:border-box;margin:0;font-family:system-ui,sans-serif}.tw-preview input{font:inherit;color:#0f172a;background:#fff}.tw-preview button{font:inherit;border:0;cursor:pointer}' + rules.join('');
    put(css, h('div', { class: 'co-h' }, `The CSS these ${classes.size} classes produce`), codeBlock(rules.map((r) => r.replace('.tw-preview ', '').replace('{', ' { ').replace(/;/g, '; ').replace(/}$/, ' }')).join('\n') || '/* none */', 'css', 'nonum small-code'),
      unknown.length ? h('p', { class: 'small muted' }, 'Not in this small subset (real Tailwind supports them): ' + unknown.join(', ')) : null);
  }
  ta.addEventListener('input', paint);
  root.append(demoBox('Tailwind class playground', 'Edit the classes and watch the preview. Hover the buttons. Every class is one small piece of CSS; Tailwind generates only the classes you use.', styleEl,
    h('div', { class: 'row' }, ...Object.keys(presets).map((k) => btn(k, () => { ta.value = presets[k]; paint(); }))), ta, h('div', { class: 'ai-split' }, h('div', null, h('div', { class: 'co-h' }, 'Preview'), prev), css)));
  paint();
};

/* ================= Vue: a live playground (Vue 3 loaded from a CDN when the slide is opened) ================= */
let vueLoading = null;
function loadVue() {
  if (window.Vue) return Promise.resolve(window.Vue);
  if (!vueLoading) vueLoading = new Promise((ok, fail) => { const s = h('script', { src: 'https://unpkg.com/vue@3.4.38/dist/vue.global.prod.js' }); s.onload = () => ok(window.Vue); s.onerror = () => fail(new Error('offline')); document.head.append(s); setTimeout(() => fail(new Error('timeout')), 9000); });
  return vueLoading;
}
const VUE_PRESETS = {
  counter: ['<button @click="count++">Clicked {{ count }} times</button>\n<p v-if="count >= 3">That is {{ count }} — reactivity at work.</p>', 'const { ref } = Vue\nconst count = ref(0)\nreturn { count }'],
  list: ['<input v-model="name" placeholder="Doctor name" @keyup.enter="add">\n<button @click="add">Add</button>\n<ul>\n  <li v-for="d in doctors" :key="d.id">{{ d.name }}</li>\n</ul>\n<p v-if="!doctors.length">No doctors yet.</p>', 'const { ref } = Vue\nconst name = ref(\'\')\nconst doctors = ref([{ id: 1, name: \'Dr. Rahman\' }])\nfunction add() {\n  if (!name.value.trim()) return\n  doctors.value.push({ id: Date.now(), name: name.value })\n  name.value = \'\'\n}\nreturn { name, doctors, add }'],
  computed: ['<input v-model="q" placeholder="Search specialty">\n<p>{{ shown.length }} of {{ doctors.length }} doctors</p>\n<ul><li v-for="d in shown" :key="d.name">{{ d.name }} — {{ d.spec }}</li></ul>', 'const { ref, computed } = Vue\nconst q = ref(\'\')\nconst doctors = [\n  { name: \'Dr. Rahman\', spec: \'General\' },\n  { name: \'Dr. Sultana\', spec: \'Dental\' },\n  { name: \'Dr. Karim\', spec: \'Eye\' }]\nconst shown = computed(() =>\n  doctors.filter(d => d.spec.toLowerCase().includes(q.value.toLowerCase())))\nreturn { q, doctors, shown }'],
  props: ['<slot-card v-for="s in slots" :key="s.id" :slot-time="s.time" :taken="s.taken" @book="book(s)"></slot-card>\n<p>Booked: {{ booked || \'none\' }}</p>', 'const { ref, defineComponent } = Vue\nconst SlotCard = defineComponent({\n  props: { slotTime: String, taken: Boolean },\n  emits: [\'book\'],\n  template: `<div class="slot">{{ slotTime }}\n    <button :disabled="taken" @click="$emit(\'book\')">{{ taken ? \'Taken\' : \'Book\' }}</button></div>`\n})\nconst slots = ref([{ id: 1, time: \'09:00\', taken: true }, { id: 2, time: \'09:20\', taken: false }])\nconst booked = ref(\'\')\nfunction book(s) { s.taken = true; booked.value = s.time }\nreturn { slots, booked, book, components: { SlotCard } }'],
  watch: ['<label>Doctor <select v-model="doctor"><option>1</option><option>2</option></select></label>\n<p v-if="loading">Loading slots…</p>\n<ul v-else><li v-for="s in slots" :key="s">{{ s }}</li></ul>', 'const { ref, watch } = Vue\nconst doctor = ref(\'1\'), slots = ref([]), loading = ref(false)\nconst fake = { 1: [\'09:20\', \'09:40\'], 2: [\'10:00\', \'10:30\', \'11:00\'] }\nwatch(doctor, (id) => {           // runs whenever doctor changes\n  loading.value = true\n  setTimeout(() => { slots.value = fake[id]; loading.value = false }, 600)\n}, { immediate: true })\nreturn { doctor, slots, loading }']
};
DEMOS['vue-play'] = (root) => {
  const start = root.getAttribute('data-preset') || 'counter';
  const tpl = h('textarea', { rows: 6, class: 'wide', spellcheck: 'false', 'aria-label': 'Template' }), scr = h('textarea', { rows: 7, class: 'wide', spellcheck: 'false', 'aria-label': 'setup() body' });
  const prev = h('div', { class: 'vue-preview' }), msg = h('p', { class: 'small muted' });
  let app = null;
  function runIt() {
    loadVue().then((Vue) => {
      if (app) { try { app.unmount(); } catch (e) { /* ignore */ } }
      clear(prev); msg.textContent = '';
      const mountEl = h('div'); prev.append(mountEl);
      try {
        const res = new Function('Vue', scr.value)(Vue) || {};
        const comps = res.components || {}; delete res.components;
        app = Vue.createApp({ setup: () => res, template: tpl.value, components: comps });
        app.config.errorHandler = (e) => { msg.textContent = 'Error: ' + e.message; };
        app.mount(mountEl);
      } catch (e) { msg.textContent = 'Error: ' + e.message; }
    }, () => { msg.textContent = 'The live preview needs an internet connection to load Vue. Read the code; it runs as written in any Vue 3 project.'; });
  }
  function load(k) { tpl.value = VUE_PRESETS[k][0]; scr.value = VUE_PRESETS[k][1]; runIt(); }
  root.append(demoBox('Vue playground', 'Real Vue 3 runs this template and setup code. Edit either box and press Run. (The first run downloads Vue, about 140 KB.)',
    h('div', { class: 'row' }, seg(Object.keys(VUE_PRESETS).map((k) => ({ v: k, l: k })), start, load).el, btn('Run ▶', runIt, 'pri')),
    h('div', { class: 'ai-split' }, h('div', null, field('template', tpl), field('setup() — return what the template uses', scr)), h('div', null, h('div', { class: 'co-h' }, 'Rendered by Vue'), prev, msg))));
  load(start);
};

/* ================= Django ORM and the SQL it runs ================= */
const ORM_CASES = [
  { n: 'All doctors', orm: 'Doctor.objects.all()', sb: "supabase.from('doctor').select('*')", sql: ['SELECT id, name, specialty FROM doctor;'] },
  { n: 'Filter and order', orm: "Slot.objects.filter(doctor_id=1, booked=False).order_by('start')", sb: "supabase.from('slot').select('*').eq('doctor_id', 1).eq('booked', false).order('start')", sql: ['SELECT * FROM slot WHERE doctor_id = 1 AND booked = false ORDER BY start;'] },
  { n: 'Create', orm: 'Appointment.objects.create(slot_id=12, patient=user, reason="Headache")', sb: "supabase.from('appointment').insert({ slot_id: 12, patient_id: uid, reason: 'Headache' })", sql: ["INSERT INTO appointment (slot_id, patient_id, reason, status) VALUES (12, 1, 'Headache', 'booked') RETURNING id;"] },
  { n: 'Count per doctor', orm: "Doctor.objects.annotate(n=Count('slot')).values('name', 'n')", sb: "supabase.from('doctor').select('name, slot(count)')", sql: ['SELECT doctor.name, COUNT(slot.id) AS n FROM doctor LEFT JOIN slot ON slot.doctor_id = doctor.id GROUP BY doctor.id;'] },
  { n: 'N + 1 problem', loop: true, orm: "for a in Appointment.objects.all():\n    print(a.slot.doctor.name)", sb: "// supabase-js has no lazy loading: you always say what to fetch\nsupabase.from('appointment').select('id, slot(doctor(name))')", sql: ['SELECT * FROM appointment;', '-- then, for EACH appointment:', 'SELECT * FROM slot WHERE id = 11;', 'SELECT * FROM doctor WHERE id = 1;', 'SELECT * FROM slot WHERE id = 12;', 'SELECT * FROM doctor WHERE id = 1;', '…'] },
  { n: 'Fixed with select_related', orm: "for a in Appointment.objects.select_related('slot__doctor'):\n    print(a.slot.doctor.name)", sb: "supabase.from('appointment').select('id, slot(doctor(name))')", sql: ['SELECT appointment.*, slot.*, doctor.* FROM appointment JOIN slot ON slot.id = appointment.slot_id JOIN doctor ON doctor.id = slot.doctor_id;'] }];
DEMOS['orm-sql'] = (root) => {
  const out = h('div'), nIn = numInput(50, { min: 1, max: 5000 }); let cur = 0;
  function paint() {
    const c = ORM_CASES[cur], n = Math.max(1, +nIn.value || 1);
    const queries = c.loop ? 1 + 2 * n : 1;
    put(out, h('div', { class: 'ai-split' }, h('div', null, h('div', { class: 'co-h' }, 'Django ORM (Python)'), codeBlock(c.orm, 'py', 'nonum small-code'), h('div', { class: 'co-h' }, 'Supabase (supabase-js)'), codeBlock(c.sb, 'js', 'nonum small-code')),
      h('div', null, h('div', { class: 'co-h' }, 'SQL sent to PostgreSQL'), codeBlock(c.sql.join('\n'), 'sql', 'nonum small-code'),
        h('div', { class: 'row tight' }, kv('queries for ' + n + ' appointments', queries, c.loop ? 'warn' : 'ok'), c.loop ? kv('at 2 ms each', (queries * 2) + ' ms', 'warn') : kv('at 2 ms each', '2 ms', 'ok')))));
  }
  nIn.addEventListener('input', paint);
  root.append(demoBox('From ORM code to SQL', 'Each line of ORM code becomes SQL. Pick a case; for the N + 1 case, change the number of appointments and watch the number of queries.',
    h('div', { class: 'row' }, seg(ORM_CASES.map((c, i) => ({ v: i, l: c.n })), 0, (v) => { cur = v; paint(); }).el, field('appointments in the table', nIn)), out));
  paint();
};

/* ================= staging deployment: a configuration simulator ================= */
DEMOS['deploy-sim'] = (root) => {
  const opts = [['apiUrl', 'Vercel: VITE_API_URL points at the Render API', true], ['hosts', 'Django: ALLOWED_HOSTS includes campuscare-api.onrender.com', true], ['cors', 'Django: CORS_ALLOWED_ORIGINS includes the Vercel URL', false],
    ['dburl', 'Render: DATABASE_URL set to the staging Postgres', true], ['migrate', 'Render build command runs python manage.py migrate', true], ['debug', 'Django: DEBUG = False', true], ['secret', 'SECRET_KEY read from an environment variable', true], ['spa', 'Vercel: rewrite all routes to index.html (SPA)', false]];
  const st = {}; opts.forEach(([k, , v]) => { st[k] = v; });
  const sw = h('div', { class: 'dep-opts' }), out = h('pre', { class: 'console-body dep-log' }), checks = h('div');
  opts.forEach(([k, l]) => { const t = tsw(l, st[k], (v) => { st[k] = !!v; }); sw.append(t.el); });
  function deploy() {
    const L = [], ok = (t) => L.push('✔ ' + t), bad = (t) => L.push('✖ ' + t), info = (t) => L.push('  ' + t);
    L.push('== Render: campuscare-api (Django) ==');
    info('pip install -r requirements.txt … done');
    if (!st.secret) bad('Hard-coded SECRET_KEY found in settings.py: rotate it and read it from the environment.'); else ok('SECRET_KEY from environment');
    if (st.migrate && st.dburl) info('python manage.py migrate … Applying appointments.0001_initial… OK');
    if (!st.dburl) bad('django.db.utils.OperationalError: connection to server at "localhost" failed (DATABASE_URL is not set, so Django tries the developer’s local database).');
    info('gunicorn campuscare.wsgi --bind 0.0.0.0:$PORT');
    if (!st.debug) L.push('! DEBUG = True on a public server shows stack traces and settings to anyone. Never in staging or production.');
    L.push('', '== Vercel: campuscare-web (Vue + Vite) ==', '  npm ci && npm run build … dist/ 212 kB', '  Preview: https://campuscare-web-git-main-pulse.vercel.app', '', '== Smoke test on staging ==');
    const api = st.dburl && st.hosts;
    if (!st.hosts) bad('GET /api/v1/health → 400 Bad Request (DisallowedHost: add the Render host name to ALLOWED_HOSTS)');
    else if (!st.dburl) bad('GET /api/v1/health → 500 Internal Server Error (no database)');
    else if (!st.migrate) bad('GET /api/v1/doctors → 500: relation "doctor" does not exist (migrations were never run on the staging database)');
    else ok('GET /api/v1/health → 200 {"status": "ok", "database": "ok"}');
    if (!st.apiUrl) bad('The browser calls http://localhost:8000/api/v1/doctors — that is the developer’s laptop, not staging. Set VITE_API_URL in Vercel and rebuild.');
    else if (!st.cors) bad('Browser console: Access to fetch at \'https://campuscare-api.onrender.com/api/v1/doctors\' from origin \'https://campuscare-web.vercel.app\' has been blocked by CORS policy.');
    else if (api && st.migrate) ok('Home page loads the doctor list from the API');
    if (!st.spa) bad('Reload on /appointments → 404 NOT_FOUND from Vercel (no file called appointments; add a rewrite to index.html)'); else ok('Deep link /appointments works after a reload');
    const fails = L.filter((x) => x.startsWith('✖')).length;
    L.push('', fails ? `Staging is broken in ${fails} place${fails > 1 ? 's' : ''}. Fix the settings above and deploy again.` : 'Staging works: share the link with the testers.');
    out.textContent = L.join('\n');
    put(checks, kv('problems', fails, fails ? 'bad' : 'ok'));
  }
  root.append(demoBox('Deploy CampusCare to staging', 'Turn settings on or off and press Deploy. The log shows what Render, Vercel and a quick smoke test would report — the same errors you will meet for real.', sw, h('div', { class: 'row' }, btn('Deploy ▶', deploy, 'pri'), checks), out));
  deploy();
};

/* ================= quick classification games ================= */
DEMOS['status-codes'] = (root) => scoreGame(root, 'Which status code should the API return?', 'CampusCare API, version 1.', [
  { t: 'POST /appointments succeeds and creates appointment 102.', a: '201', w: '201 Created, with a Location header pointing at the new resource.' },
  { t: 'DELETE /appointments/102 succeeds; there is nothing to send back.', a: '204', w: '204 No Content.' },
  { t: 'POST /appointments without the required slot_id field.', a: '400', w: 'The client sent invalid input; say which field is wrong.' },
  { t: 'GET /appointments with no Authorization header.', a: '401', w: 'Unauthorized really means “not authenticated”.' },
  { t: 'nafisa asks for tania’s appointment.', a: '403', w: 'She is logged in, but not allowed.' },
  { t: 'GET /doctors/7 and there is no doctor 7.', a: '404', w: 'Not Found.' },
  { t: 'POST /appointments for a slot someone else has just booked.', a: '409', w: 'Conflict with the current state of the resource.' },
  { t: 'The database is down while serving GET /doctors.', a: '500', w: 'A server-side failure, not the client’s fault.' }],
  ['200', '201', '204', '400', '401', '403', '404', '409', '500'].map((v) => ({ v, l: v })));

DEMOS['arch-style'] = (root) => scoreGame(root, 'Which architecture fits?', 'Pick the style you would start with.', [
  { t: 'A four-person student team builds CampusCare in one semester.', a: 'mono', w: 'A modular monolith (one Django API + one Vue app) is simplest to build, test and deploy.' },
  { t: 'Netflix-scale video streaming with hundreds of teams.', a: 'micro', w: 'Independent teams and scaling justify microservices and their operating cost.' },
  { t: 'A desktop calculator app.', a: 'layered', w: 'A simple layered program; no network at all.' },
  { t: 'Thumbnails must be made whenever a photo is uploaded, without slowing the upload.', a: 'event', w: 'An event (photo uploaded) on a queue, handled by a worker.' },
  { t: 'Many browsers and a mobile app share one set of business rules and one database.', a: 'client', w: 'Client–server: thin clients talk to one API.' }],
  [{ v: 'layered', l: 'Layered' }, { v: 'client', l: 'Client–server' }, { v: 'mono', l: 'Modular monolith' }, { v: 'micro', l: 'Microservices' }, { v: 'event', l: 'Event-driven' }]);

DEMOS['http-methods'] = (root) => scoreGame(root, 'Which HTTP method?', 'Design the CampusCare API.', [
  { t: 'Read the list of doctors.', a: 'GET', w: 'Safe and idempotent: it never changes data.' },
  { t: 'Book a new appointment.', a: 'POST', w: 'Creates a new resource in a collection; not idempotent.' },
  { t: 'Change only the status of appointment 102 to cancelled.', a: 'PATCH', w: 'A partial update.' },
  { t: 'Replace the whole profile of doctor 1 with a new version.', a: 'PUT', w: 'A full replacement; idempotent.' },
  { t: 'Remove appointment 102.', a: 'DELETE', w: 'Idempotent: deleting twice leaves the same state.' }],
  ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((v) => ({ v, l: v })));

/* Fit every interactive tool inside its slide: when a tool (or its slide) is taller than the screen, shrink the tool's
   biggest picture — its diagram or game board — by exactly the overflow, instead of making the reader scroll. */
(function () {
  const PICS = 'svg.ai-svg, svg.dg';
  function fit(d) {
    const slide = d.closest('.slide');
    if (!slide || !d.clientHeight) return;
    const pics = Array.from(d.querySelectorAll(PICS));
    if (!pics.length) return;
    pics.forEach((p) => { if (p.dataset.fitted) { p.style.maxHeight = ''; p.style.maxWidth = ''; delete p.dataset.fitted; } });
    const fits = () => d.scrollHeight - d.clientHeight <= 2 && slide.scrollHeight - slide.clientHeight <= 2;
    if (fits()) return;
    const hgt = (p) => parseFloat(getComputedStyle(p).height) || 0;   /* layout px: the deck scales slides with a transform */
    const big = pics.reduce((a, b) => (hgt(b) > hgt(a) ? b : a)), H0 = hgt(big), ratio = (parseFloat(getComputedStyle(big).width) || 1) / (H0 || 1);
    const isSvg = big.tagName.toLowerCase() === 'svg';
    const peers = pics.filter((p) => p === big || (p.tagName === big.tagName && p.parentNode === big.parentNode));   /* pictures side by side shrink together */
    const set = (t) => peers.forEach((p) => { if (isSvg) p.style.maxHeight = t + 'px'; else p.style.maxWidth = Math.round(t * ratio) + 'px'; });
    peers.forEach((p) => { p.dataset.fitted = '1'; });
    /* binary search for the largest height that fits: shrinking can re-flow neighbours (a control pad moving up beside a board) */
    let lo = 180, hi = H0;
    set(lo); if (!fits()) return;
    for (let k = 0; k < 9 && hi - lo > 4; k++) { const mid = (lo + hi) / 2; set(mid); if (fits()) lo = mid; else hi = mid; }
    set(Math.floor(lo));
  }
  let queued = false;
  function fitAll() {
    if (queued) return; queued = true;
    setTimeout(() => { queued = false; document.querySelectorAll('.slide.active .demo').forEach(fit); }, 30);
  }
  function watch() {
    const mo = new MutationObserver(fitAll);
    document.querySelectorAll('.demo').forEach((d) => mo.observe(d, { childList: true, subtree: true }));
    document.querySelectorAll('.slide').forEach((s) => mo.observe(s, { attributes: true, attributeFilter: ['class'] }));
    window.addEventListener('resize', fitAll);
    fitAll(); setTimeout(fitAll, 400);
  }
  if (document.readyState === 'complete') setTimeout(watch, 50); else window.addEventListener('load', () => setTimeout(watch, 50));
  window.fitDemos = fitAll;
})();
