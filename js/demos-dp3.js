/* ===================== demos-dp3.js : tools for Design Project III (needs demos-dp.js first) ===================== */

/* ---------- normalization, one normal form at a time ---------- */
DEMOS['normalize'] = (root) => {
  const T = (title, head, rows, note) => ({ title, head, rows, note });
  const steps = [
    { name: 'Unnormalized', note: 'One row per patient, with a repeating group of visits squeezed into one cell. You cannot query “all visits to Dr. Rahman” without parsing text.', tables: [
      T('VisitLog', ['patient_id', 'patient_name', 'phone', 'visits (date, doctor, specialty, room)'], [['1', 'Nafisa', '01711…', '2 Mar, Dr. Rahman, General, A-101; 9 Mar, Dr. Sultana, Dental, B-204'], ['2', 'Tania', '01822…', '2 Mar, Dr. Rahman, General, A-101']])] },
    { name: '1NF', note: 'First normal form: every cell holds one atomic value and there are no repeating groups. Each visit is now its own row; the key is (patient_id, date, doctor). But patient and doctor data repeat on every row.', tables: [
      T('Visit', ['patient_id', 'date', 'doctor', 'patient_name', 'phone', 'specialty', 'room'], [['1', '2 Mar', 'Dr. Rahman', 'Nafisa', '01711…', 'General', 'A-101'], ['1', '9 Mar', 'Dr. Sultana', 'Nafisa', '01711…', 'Dental', 'B-204'], ['2', '2 Mar', 'Dr. Rahman', 'Tania', '01822…', 'General', 'A-101']])] },
    { name: '2NF', note: 'Second normal form: no attribute depends on only part of the key. patient_name and phone depend on patient_id alone; specialty and room on the doctor alone. Move them to their own tables.', tables: [
      T('Patient', ['patient_id', 'patient_name', 'phone'], [['1', 'Nafisa', '01711…'], ['2', 'Tania', '01822…']]),
      T('Doctor', ['doctor', 'specialty', 'room'], [['Dr. Rahman', 'General', 'A-101'], ['Dr. Sultana', 'Dental', 'B-204']]),
      T('Visit', ['patient_id', 'date', 'doctor'], [['1', '2 Mar', 'Dr. Rahman'], ['1', '9 Mar', 'Dr. Sultana'], ['2', '2 Mar', 'Dr. Rahman']])] },
    { name: '3NF', note: 'Third normal form: no non-key attribute depends on another non-key attribute. In Doctor, room depends on the specialty’s clinic, not on the doctor (every General doctor sits in A-101). Move it, and give tables surrogate keys.', tables: [
      T('Patient', ['id', 'name', 'phone'], [['1', 'Nafisa', '01711…'], ['2', 'Tania', '01822…']]), T('Specialty', ['id', 'name', 'room'], [['1', 'General', 'A-101'], ['2', 'Dental', 'B-204']]),
      T('Doctor', ['id', 'name', 'specialty_id'], [['1', 'Dr. Rahman', '1'], ['2', 'Dr. Sultana', '2']]), T('Visit', ['id', 'patient_id', 'doctor_id', 'date'], [['1', '1', '1', '2 Mar'], ['2', '1', '2', '9 Mar'], ['3', '2', '1', '2 Mar']])] }];
  const out = h('div'), note = h('p', { class: 'ai-note' });
  const ctl = stepper(steps.length, (i) => {
    put(out, h('div', { class: 'nf-tables' }, steps[i].tables.map((t) => h('div', null, h('h4', null, t.title), tableEl(t.head, t.rows)))));
    note.textContent = `${steps[i].name}: ${steps[i].note}`;
  });
  root.append(demoBox('Normalizing the visit log', 'One messy spreadsheet becomes four clean tables, one normal form at a time.', ctl.el, note, out));
  ctl.go(0);
};

/* ---------- Docker: which layers does a build reuse? ---------- */
DEMOS['docker-layers'] = (root) => {
  const files = {
    bad: [['FROM python:3.12-slim', 'base', 8], ['WORKDIR /app', 'none', 0.1], ['COPY . .', 'any', 1], ['RUN pip install -r requirements.txt', 'after', 48], ['CMD ["gunicorn", "campuscare.wsgi"]', 'none', 0.1]],
    good: [['FROM python:3.12-slim', 'base', 8], ['WORKDIR /app', 'none', 0.1], ['COPY requirements.txt .', 'req', 0.2], ['RUN pip install --no-cache-dir -r requirements.txt', 'after', 48], ['COPY . .', 'any', 1], ['CMD ["gunicorn", "campuscare.wsgi"]', 'none', 0.1]]
  };
  let order = 'good', change = 'code';
  const out = h('div');
  function paint() {
    const lines = files[order]; let broken = false, total = 0;
    const rows = lines.map(([ins, dep, sec]) => {
      const touched = (change === 'base' && dep === 'base') || (change === 'req' && (dep === 'req' || (dep === 'any'))) || (change === 'code' && dep === 'any') || change === 'first';
      if (touched) broken = true;
      const rebuild = broken;
      if (rebuild) total += sec;
      return h('div', { class: 'dl-row' + (rebuild ? ' re' : ' ok') }, h('code', null, ins), h('span', null, rebuild ? `rebuild · ${sec < 1 ? '<1' : sec} s` : 'CACHED'));
    });
    put(out, h('div', { class: 'dl-list' }, rows), h('div', { class: 'row tight' }, kv('build time', `about ${Math.round(total)} s`, total > 20 ? 'warn' : 'ok')),
      h('p', { class: 'small' }, change === 'code' && order === 'bad' ? 'Changing one .py file invalidates COPY . . — and every layer after it, so pip reinstalls everything.' :
        change === 'code' ? 'Only the source code changed: requirements were copied and installed in earlier layers, so they come from the cache.' :
          change === 'req' ? 'A new dependency must be installed either way.' : change === 'base' ? 'A new base image invalidates everything above it.' : 'The first build has nothing to reuse.'));
  }
  root.append(demoBox('Docker layer cache', 'Each instruction is a layer. When an input of a layer changes, that layer and all layers after it are rebuilt. Compare the two Dockerfiles.',
    h('div', { class: 'row' }, seg([{ v: 'bad', l: 'COPY everything first' }, { v: 'good', l: 'requirements first' }], order, (v) => { order = v; paint(); }).el),
    h('div', { class: 'row' }, seg([{ v: 'first', l: 'First build' }, { v: 'code', l: 'Edit a .py file' }, { v: 'req', l: 'Add a package' }, { v: 'base', l: 'New base image' }], change, (v) => { change = v; paint(); }).el), out));
  paint();
};

DEMOS['image-size'] = (root) => {
  const rows = [['python:3.12 (full Debian)', 1020], ['python:3.12-slim', 155], ['python:3.12-slim + your dependencies', 260], ['multi-stage: wheels built, slim runtime', 190], ['node:20 for the Vue build', 1100], ['nginx:alpine serving dist/', 45]];
  const W = 560, mx = 1100;
  const k = rows.map(([n, mb], i) => [sv('rect', { x: 230, y: 12 + i * 34, width: Math.max(2, mb / mx * (W - 300)), height: 22, rx: 3, class: mb > 500 ? 'bar-bad' : 'bar-ok' }), D.T(222, 23 + i * 34, n, 'dg-s', 'end'), D.T(236 + mb / mx * (W - 300), 23 + i * 34, mb + ' MB', 'dg-s', 'start')]).flat();
  root.append(demoBox('Image sizes (typical)', 'Typical compressed-on-disk sizes; exact numbers change with every release. Smaller images pull faster, start faster and contain fewer packages with security holes.',
    sv('svg', { viewBox: `0 0 ${W} ${rows.length * 34 + 16}`, class: 'ai-svg', role: 'img', 'aria-label': 'Image size bar chart' }, k)));
};

/* ---------- testing ---------- */
DEMOS['bva'] = (root) => {
  const name = textInput('days ahead to book', { style: { width: '220px' } }), lo = numInput(1), hi = numInput(7);
  const out = h('div');
  function paint() {
    const a = Math.round(+lo.value), b = Math.round(+hi.value);
    if (!(b > a)) { put(out, h('p', { class: 'bad' }, 'The maximum must be larger than the minimum.')); return; }
    const mid = Math.round((a + b) / 2);
    const rows = [[a - 1, 'invalid: below the range', 'rejected with an error'], [a, 'valid: lower boundary', 'accepted'], [a + 1, 'valid: just inside', 'accepted'], [mid, 'valid: nominal (equivalence class)', 'accepted'],
      [b - 1, 'valid: just inside', 'accepted'], [b, 'valid: upper boundary', 'accepted'], [b + 1, 'invalid: above the range', 'rejected with an error']];
    put(out, h('p', null, `Equivalence classes for “${name.value}”: below ${a} (invalid) · ${a}–${b} (valid) · above ${b} (invalid). Boundary value analysis tests both sides of each edge:`),
      tableEl(['#', 'Input', 'Why', 'Expected result'], rows.map((r, i) => [`TC-${String(i + 1).padStart(2, '0')}`, String(r[0]), r[1], r[2]])),
      h('p', { class: 'small muted' }, 'Bugs cluster at the edges: < instead of ≤, an off-by-one in a loop, a date range that forgets today.'));
  }
  [name, lo, hi].forEach((x) => x.addEventListener('input', paint));
  root.append(demoBox('Boundary value analysis', 'Enter a numeric rule from the SRS. CampusCare: an appointment can be booked 1 to 7 days ahead.', h('div', { class: 'row' }, field('input', name), field('minimum', lo), field('maximum', hi)), out));
  paint();
};

DEMOS['sev-pri'] = (root) => choiceGame(root, 'Severity and priority', 'Severity = how bad the effect is. Priority = how soon to fix it. They are independent.', [
  { t: 'Booking crashes for every student during exam week.', o: ['High severity, high priority', 'High severity, low priority', 'Low severity, high priority', 'Low severity, low priority'], a: 0, w: 'Core feature broken for everyone, now.' },
  { t: 'The university logo on the home page is the old one; the Vice-Chancellor demos the app tomorrow.', o: ['High severity, high priority', 'High severity, low priority', 'Low severity, high priority', 'Low severity, low priority'], a: 2, w: 'Cosmetic, but visible to the most important user tomorrow.' },
  { t: 'The app crashes when a doctor sets a schedule for 29 February 2100.', o: ['High severity, high priority', 'High severity, low priority', 'Low severity, high priority', 'Low severity, low priority'], a: 1, w: 'A crash, but nobody will hit it for decades.' },
  { t: 'A tooltip on the settings page has a typo.', o: ['High severity, high priority', 'High severity, low priority', 'Low severity, high priority', 'Low severity, low priority'], a: 3, w: 'Fix it when convenient.' },
  { t: 'Another student’s phone number appears on your appointment receipt.', o: ['High severity, high priority', 'High severity, low priority', 'Low severity, high priority', 'Low severity, low priority'], a: 0, w: 'A privacy leak is always severe and urgent.' }]);

DEMOS['bug-report'] = (root) => {
  const f = { title: textInput('Booking broken', { style: { width: '100%' } }), env: textInput('', { style: { width: '100%' }, placeholder: 'staging, Chrome 129, Android 14' }),
    steps: h('textarea', { rows: 4, class: 'wide' }, 'I tried to book and it failed'), expected: textInput('', { style: { width: '100%' } }), actual: textInput('', { style: { width: '100%' } }) };
  const sev = selectEl(['', 'Critical', 'Major', 'Minor', 'Trivial'], '', () => paint()), out = h('div');
  function paint() {
    const v = Object.fromEntries(Object.entries(f).map(([k, el]) => [k, el.value.trim()]));
    const stepsN = v.steps.split('\n').filter((l) => /^\s*\d+[.)]/.test(l)).length;
    const checks = [[v.title.split(/\s+/).length >= 5, 'Title says where and what (at least 5 words)'], [/staging|production|local/i.test(v.env) && /\d/.test(v.env), 'Environment names the server and a browser or OS version'],
      [stepsN >= 2, 'Numbered steps to reproduce (at least 2)'], [v.expected.length > 5, 'Expected result'], [v.actual.length > 5, 'Actual result'], [!!sev.value, 'Severity chosen']];
    const md = `## ${v.title}\n\n**Environment:** ${v.env || '—'}\n**Severity:** ${sev.value || '—'}\n\n### Steps to reproduce\n${v.steps}\n\n### Expected\n${v.expected || '—'}\n\n### Actual\n${v.actual || '—'}`;
    put(out, h('ul', { class: 'bug-checks' }, checks.map(([ok, t]) => h('li', { class: ok ? 'ok' : 'no' }, (ok ? '✔ ' : '✖ ') + t))),
      h('div', { class: 'row tight' }, kv('quality', `${checks.filter((c) => c[0]).length} / ${checks.length}`, checks.every((c) => c[0]) ? 'ok' : 'warn')), h('div', { class: 'co-h' }, 'As a GitHub issue (Markdown)'), codeBlock(md, 'plain', 'nonum small-code'));
  }
  Object.values(f).forEach((el) => el.addEventListener('input', paint));
  root.append(demoBox('Improve this bug report', 'A developer must be able to reproduce the bug without asking you anything. Rewrite the weak report until every check passes.',
    h('div', { class: 'ai-split' }, h('div', null, field('Title', f.title), field('Environment', f.env), field('Steps to reproduce', f.steps), field('Expected result', f.expected), field('Actual result', f.actual), field('Severity', sev)), out)));
  paint();
};

DEMOS['coverage'] = (root) => {
  const src = ['def can_book(user, slot, today):', '    if not user.is_authenticated:', '        return False, "login required"', '    if slot.booked:', '        return False, "slot taken"',
    '    days = (slot.date - today).days', '    if days < 1 or days > 7:', '        return False, "book 1-7 days ahead"', '    return True, "ok"'];
  const tests = [['test_anonymous_user_is_refused', [1, 2, 3]], ['test_taken_slot_is_refused', [1, 2, 4, 5]], ['test_booking_tomorrow_is_allowed', [1, 2, 4, 6, 7, 9]], ['test_booking_today_is_refused', [1, 2, 4, 6, 7, 8]]];
  const on = tests.map((t, i) => i === 2);
  const out = h('div'), boxes = h('div', { class: 'cov-tests' });
  tests.forEach(([n], i) => { const t = tsw(n, on[i], (v) => { on[i] = !!v; paint(); }); boxes.append(t.el); });
  function paint() {
    const hit = new Set(); tests.forEach(([, ls], i) => { if (on[i]) ls.forEach((l) => hit.add(l)); });
    const pre = h('pre', { class: 'code py small-code' }, src.join('\n')); HL.render(pre);
    pre.querySelectorAll('.cl').forEach((el, i) => el.classList.add(hit.has(i + 1) ? 'cov-hit' : 'cov-miss'));
    const branches = [hit.has(3), hit.has(4), hit.has(5), hit.has(6), hit.has(8), hit.has(9)], bpct = Math.round(100 * branches.filter(Boolean).length / branches.length);
    put(out, pre, h('div', { class: 'row tight' }, kv('line coverage', Math.round(100 * hit.size / src.length) + ' %', hit.size === src.length ? 'ok' : 'warn'), kv('branch coverage', bpct + ' %', bpct === 100 ? 'ok' : 'warn')),
      h('p', { class: 'small muted' }, 'Green lines ran during the tests; red lines never ran. 100% coverage means every line ran at least once — not that every behaviour is right (does “7 days ahead” work? nobody tested the upper edge).'));
  }
  root.append(demoBox('What do my tests cover?', 'Switch tests on and off, like running pytest --cov with different test files.', boxes, out));
  paint();
};

/* ---------- Postman tests and Newman: a small pm sandbox on top of the mock API ---------- */
function pmRun(script, res, env) {
  const results = [];
  const expect = (x) => {
    const chain = { to: null, be: null, have: null, not: false };
    const fail = (msg) => { throw new Error(msg); };
    const api = {
      equal: (y) => { if ((x !== y) !== chain.not) fail(`expected ${JSON.stringify(x)} to ${chain.not ? 'not ' : ''}equal ${JSON.stringify(y)}`); },
      eql: (y) => { if ((JSON.stringify(x) !== JSON.stringify(y)) !== chain.not) fail(`expected ${JSON.stringify(x)} to deeply equal ${JSON.stringify(y)}`); },
      property: (p) => { if (!(x && typeof x === 'object' && p in x) !== chain.not) fail(`expected object to have property '${p}'`); },
      below: (y) => { if (!(x < y)) fail(`expected ${x} to be below ${y}`); }, above: (y) => { if (!(x > y)) fail(`expected ${x} to be above ${y}`); },
      oneOf: (arr) => { if (!arr.includes(x)) fail(`expected ${x} to be one of ${JSON.stringify(arr)}`); },
      lengthOf: (n) => { if (!x || x.length !== n) fail(`expected length ${n} but got ${x ? x.length : 'none'}`); },
      get a() { return (t) => { const ty = Array.isArray(x) ? 'array' : typeof x; if (ty !== t) fail(`expected ${JSON.stringify(x)} to be a ${t}`); }; }
    };
    api.an = api.a;
    const node = new Proxy(api, { get(target, k) { if (k === 'not') { chain.not = !chain.not; return node; } if (['to', 'be', 'have', 'been', 'is', 'that', 'and', 'with'].includes(k)) return node; return target[k]; } });
    return node;
  };
  const pm = {
    test: (name, fn) => { try { fn(); results.push([true, name]); } catch (e) { results.push([false, name, e.message]); } },
    expect,
    response: { code: res.status, status: STATUS_TEXT[res.status], json: () => res.body, headers: { get: (k) => res.headers[k] || res.headers[k.toLowerCase()] || null },
      responseTime: 40 + Math.round(Math.random() * 60), to: { have: { status: (c) => { if (res.status !== c) throw new Error(`expected response to have status code ${c} but got ${res.status}`); } } } },
    environment: { get: (k) => env[k], set: (k, v) => { env[k] = String(v); } }
  };
  pm.collectionVariables = pm.environment;
  try { new Function('pm', script)(pm); } catch (e) { results.push([false, 'script error', e.message]); }
  return results;
}
const COLLECTION = [
  { name: 'Health check', method: 'GET', path: '/api/v1/health', test: "pm.test('status is 200', () => pm.response.to.have.status(200))\npm.test('database is ok', () => pm.expect(pm.response.json().database).to.equal('ok'))" },
  { name: 'List doctors', method: 'GET', path: '/api/v1/doctors', test: "pm.test('status is 200', () => pm.response.to.have.status(200))\npm.test('results is an array', () => pm.expect(pm.response.json().results).to.be.an('array'))\npm.test('fast enough', () => pm.expect(pm.response.responseTime).to.be.below(500))" },
  { name: 'Book a free slot', method: 'POST', path: '/api/v1/appointments', auth: true, body: '{"slot_id": {{slotId}}}', test: "pm.test('status is 201', () => pm.response.to.have.status(201))\npm.test('has an id', () => pm.expect(pm.response.json()).to.have.property('id'))\npm.environment.set('apptId', pm.response.json().id)" },
  { name: 'Book the same slot again', method: 'POST', path: '/api/v1/appointments', auth: true, body: '{"slot_id": {{slotId}}}', test: "pm.test('double booking is refused with 409', () => pm.response.to.have.status(409))" },
  { name: 'Cancel it', method: 'PATCH', path: '/api/v1/appointments/{{apptId}}', auth: true, body: '{"status": "cancelled"}', test: "pm.test('status is 200', () => pm.response.to.have.status(200))\npm.test('is cancelled', () => pm.expect(pm.response.json().status).to.equal('cancelled'))" },
  { name: 'No token', method: 'GET', path: '/api/v1/appointments', test: "pm.test('needs authentication', () => pm.response.to.have.status(401))" }];
DEMOS['newman'] = (root) => {
  let bug = 'none';
  const ta = h('textarea', { rows: 4, class: 'wide', spellcheck: 'false', 'aria-label': 'Tests of request 3' }, COLLECTION[2].test);
  const out = h('pre', { class: 'console-body newman-out' });
  function runAll() {
    const db = ccDB(), env = { baseUrl: 'https://campuscare-api.onrender.com', token: 'Token nafisa-7f3a', slotId: '12' };
    if (bug === 'token') env.token = 'Token expired-0000';
    const sub = (s) => (s || '').replace(/\{\{(\w+)\}\}/g, (a, k) => env[k] || '');
    const L = ['newman', '', 'CampusCare API', ''];
    let pass = 0, fail = 0, i = 0; const failures = [];
    COLLECTION.forEach((rq, idx) => {
      const req = { method: rq.method, path: sub(rq.path), headers: rq.auth ? { Authorization: env.token } : {}, body: sub(rq.body) };
      let res = ccAPI(db, req);
      if (bug === 'status' && res.status === 201) res = Object.assign({}, res, { status: 200 });
      L.push(`→ ${rq.name}`, `  ${req.method} ${env.baseUrl}${req.path} [${res.status} ${STATUS_TEXT[res.status]}]`);
      pmRun(idx === 2 ? ta.value : rq.test, res, env).forEach(([ok, n, msg]) => {
        i++; if (ok) { pass++; L.push(`  ✓  ${n}`); } else { fail++; L.push(`  ${i}. ${n}`); failures.push(`${i}. ${n}\n   ${msg}\n   at request "${rq.name}"`); }
      });
      L.push('');
    });
    L.push('┌─────────────────────┬──────────┬──────────┐', '│                     │ executed │   failed │', '├─────────────────────┼──────────┼──────────┤',
      `│            requests │ ${String(COLLECTION.length).padStart(8)} │ ${'0'.padStart(8)} │`, `│          assertions │ ${String(pass + fail).padStart(8)} │ ${String(fail).padStart(8)} │`, '└─────────────────────┴──────────┴──────────┘');
    if (failures.length) L.push('', '  #  failure detail', '', ...failures);
    L.push('', fail ? `exit code 1 — a CI job running this collection would fail` : 'exit code 0');
    out.textContent = L.join('\n');
  }
  root.append(demoBox('Run the collection with Newman', 'Six requests with Postman test scripts, run in order against the CampusCare API — the way `newman run campuscare.postman_collection.json -e staging.postman_environment.json` does in CI. Edit the tests of request 3 or inject a bug.',
    h('div', { class: 'row' }, seg([{ v: 'none', l: 'API as designed' }, { v: 'status', l: 'Bug: POST returns 200 instead of 201' }, { v: 'token', l: 'Expired token in the environment' }], bug, (v) => { bug = v; runAll(); }).el),
    field('Tests of request 3 (“Book a free slot”)', ta), h('div', { class: 'row' }, btn('Run ▶', runAll, 'pri')), out));
  runAll();
};

/* ---------- Lighthouse: how the performance score is computed ---------- */
DEMOS['lighthouse'] = (root) => {
  /* Lighthouse 10+ mobile scoring: each metric's score follows a log-normal curve fixed by two control points (p10 → 0.9, median → 0.5) */
  const M = [['FCP', 'First Contentful Paint', 's', 1.8, 3.0, 0.10, 3.4, 0.5, 8, 0.1], ['SI', 'Speed Index', 's', 3.387, 5.8, 0.10, 5.6, 0.5, 12, 0.1], ['LCP', 'Largest Contentful Paint', 's', 2.5, 4.0, 0.25, 5.2, 0.5, 10, 0.1],
    ['TBT', 'Total Blocking Time', 'ms', 200, 600, 0.30, 820, 0, 2000, 10], ['CLS', 'Cumulative Layout Shift', '', 0.1, 0.25, 0.25, 0.21, 0, 0.6, 0.01]];
  const erf = (x) => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
  const score = (v, p10, med) => { if (v <= 0) return 1; const sigma = (Math.log(med) - Math.log(p10)) / 1.2815515655, z = (Math.log(v) - Math.log(med)) / sigma; return Math.max(0, Math.min(1, 1 - 0.5 * (1 + erf(z / Math.SQRT2)))); };
  const vals = M.map((m) => m[6]), out = h('div'), sl = h('div', { class: 'lh-sliders' });
  M.forEach((m, i) => { const lab = h('span'); const r = h('input', { type: 'range', min: m[7], max: m[8], step: m[9], value: vals[i], class: 'ai-range', oninput: (e) => { vals[i] = +e.target.value; paint(); } }); sl.append(h('label', { class: 'fld' }, h('span', null, `${m[1]} (${m[0]})`, ' ', lab), r)); m.lab = lab; });
  function paint() {
    const sc = M.map((m, i) => score(vals[i], m[3], m[4])), total = Math.round(100 * sc.reduce((s, x, i) => s + x * M[i][5], 0));
    M.forEach((m, i) => { m.lab.textContent = `= ${m[0] === 'CLS' ? vals[i].toFixed(2) : vals[i]} ${m[2]}`; });
    const col = (x) => (x >= 90 ? 'ok' : x >= 50 ? 'warn' : 'bad');
    put(out, h('div', { class: 'lh-gauge ' + col(total) }, h('b', null, String(total)), h('small', null, 'Performance')),
      tableEl(['Metric', 'Value', 'Metric score', 'Weight', 'Contributes'], M.map((m, i) => [m[0], (m[0] === 'CLS' ? vals[i].toFixed(2) : vals[i]) + ' ' + m[2], h('span', { class: 'lh-s ' + col(sc[i] * 100) }, String(Math.round(sc[i] * 100))), Math.round(m[5] * 100) + ' %', (sc[i] * m[5] * 100).toFixed(1)])),
      h('p', { class: 'small muted' }, 'Mobile thresholds of Lighthouse 10. TBT and LCP and CLS carry 80% of the weight: cut JavaScript that blocks the main thread, show the main content early, and reserve space for images.'));
  }
  root.append(demoBox('How the Lighthouse performance score is built', 'Move the metrics of the CampusCare home page (starting values: before optimisation) and watch the score.', sl, out));
  paint();
};

/* ---------- GitHub Actions: which jobs run? ---------- */
DEMOS['actions-sim'] = (root) => {
  const st = { event: 'pr', lint: true, tests: true, newman: true };
  const pic = h('div'), log = h('pre', { class: 'console-body' });
  const jobs = [['lint', 'Lint (ruff, eslint)', [], 0], ['test', 'Test (pytest) · Python 3.11, 3.12', ['lint'], 1], ['api', 'API tests (Newman)', ['test'], 2], ['build', 'Build and push Docker image', ['api'], 3], ['deploy-staging', 'Deploy to staging', ['build'], 4], ['deploy-prod', 'Deploy to production (approval)', ['deploy-staging'], 5]];
  function paint() {
    const res = {};
    jobs.forEach(([id, , needs]) => {
      const up = needs.map((n) => res[n]);
      if (up.some((x) => x !== 'success')) { res[id] = 'skipped'; return; }
      if ((id === 'build' || id.startsWith('deploy')) && st.event === 'pr') { res[id] = 'skipped'; return; }
      if (id === 'deploy-prod' && st.event !== 'tag') { res[id] = 'skipped'; return; }
      res[id] = id === 'lint' ? (st.lint ? 'success' : 'failure') : id === 'test' ? (st.tests ? 'success' : 'failure') : id === 'api' ? (st.newman ? 'success' : 'failure') : 'success';
    });
    const k = [];
    jobs.forEach(([id, name, needs, i]) => {
      const x = 14 + i * 150, y = 30;
      needs.forEach((n) => { const j = jobs.find((q) => q[0] === n)[3]; k.push(D.line([[14 + j * 150 + 130, y + 26], [x, y + 26]], { end: 'arrow', cls: 'dg-thin' })); });
      k.push(sv('g', { class: 'job ' + res[id] }, sv('rect', { x, y, width: 130, height: 52, rx: 5 }), D.T(x + 65, y + 18, { success: '✔', failure: '✖', skipped: '⤼' }[res[id]] + ' ' + id, 'dg-t'), D.T(x + 65, y + 38, res[id], 'dg-s')));
    });
    put(pic, sv('svg', { viewBox: '0 0 910 100', class: 'ai-svg', role: 'img', 'aria-label': 'Workflow jobs' }, k));
    const ev = { pr: 'pull_request → main', main: 'push → main', tag: 'push tag v1.2.0' }[st.event];
    log.textContent = `Workflow "CI/CD" triggered by ${ev}\n` + jobs.map(([id, name]) => `${{ success: '✔', failure: '✖', skipped: '-' }[res[id]]} ${name}: ${res[id]}`).join('\n') +
      (res.lint === 'failure' || res.test === 'failure' || res.api === 'failure' ? '\n\nBranch protection: the required check failed, so the pull request cannot be merged.' : st.event === 'pr' ? '\n\nAll required checks passed: the PR can be reviewed and merged.' : '');
  }
  root.append(demoBox('A CI/CD pipeline, job by job', 'Jobs run only if the jobs they need succeeded. Pull requests run checks only; a push to main also deploys to staging; a version tag deploys to production after approval.',
    h('div', { class: 'row' }, seg([{ v: 'pr', l: 'Pull request' }, { v: 'main', l: 'Push to main' }, { v: 'tag', l: 'Version tag' }], st.event, (v) => { st.event = v; paint(); }).el),
    h('div', { class: 'row' }, tsw('lint passes', true, (v) => { st.lint = !!v; paint(); }).el, tsw('pytest passes', true, (v) => { st.tests = !!v; paint(); }).el, tsw('Newman passes', true, (v) => { st.newman = !!v; paint(); }).el), pic, log));
  paint();
};

DEMOS['test-level'] = (root) => scoreGame(root, 'Unit, integration or end-to-end?', 'Place each CampusCare test in the test pyramid.', [
  { t: 'can_book() returns False for a slot 8 days ahead.', a: 'unit', w: 'One function, no database, no network.' },
  { t: 'POST /api/v1/appointments with the test client creates a row in the test database.', a: 'int', w: 'URL routing, serializer, view and database work together.' },
  { t: 'A browser robot logs in, picks Dr. Rahman, books 09:20 and sees the confirmation.', a: 'e2e', w: 'The whole system through the real UI.' },
  { t: 'The Slot model refuses an end time before its start time.', a: 'unit', w: 'One model’s validation.' },
  { t: 'Newman runs the Postman collection against staging.', a: 'int', w: 'API-level tests of the deployed backend.' }],
  [{ v: 'unit', l: 'Unit' }, { v: 'int', l: 'Integration / API' }, { v: 'e2e', l: 'End-to-end' }]);
