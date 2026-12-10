/* ===================== figs-dp.js : figures (FIGS[id]) for Design Project II and III ===================== */
const FIGS = {};
const L = D.line, R = D.rect, C = D.circle, TX = D.T;
const arrow = (pts, o) => L(pts, Object.assign({ end: 'arrow' }, o || {}));
const box = (x, y, w, hh, t, cls, tcls) => R(x, y, w, hh, t, { cls: cls || 'dg-fill3', tcls: tcls || 'dg-t2', rx: 5 });

/* ---------- Design Project II: architecture ---------- */
FIGS['arch-hl'] = () => D.svg(720, 300, 'CampusCare high-level architecture', [
  D.actor(60, 70, 'Student / doctor'), box(150, 40, 170, 90, 'Browser\nVue 3 single-page app\n(Vercel CDN)', 'dg-fill1'), box(400, 40, 170, 90, 'REST API\nDjango + DRF\n(Render web service)', 'dg-fill1'),
  box(400, 190, 170, 70, 'PostgreSQL\n(Render or Supabase)', 'dg-fill2'), box(600, 40, 110, 50, 'SMS gateway', 'dg-fill3'), box(600, 110, 110, 50, 'E-mail (SMTP)', 'dg-fill3'),
  arrow([[110, 85], [150, 85]]), arrow([[320, 85], [400, 85]], { cls: 'dg-acc' }), TX(360, 72, 'HTTPS · JSON', 'dg-s'),
  arrow([[485, 130], [485, 190]], { cls: 'dg-acc' }), TX(530, 162, 'SQL (ORM)', 'dg-s'), arrow([[570, 65], [600, 65]]), arrow([[570, 110], [600, 130]]),
  TX(360, 280, 'Three tiers: presentation (Vue) · application (Django) · data (PostgreSQL)', 'dg-s')]);
FIGS['layers'] = () => D.svg(560, 260, 'Layered architecture', [
  ...[['Presentation: Vue components, pages, router', 'dg-fill1'], ['API: URLs, views, serializers (validation)', 'dg-fill3'], ['Business logic: services (book, cancel, remind)', 'dg-fill2'], ['Data access: Django models, ORM, migrations', 'dg-fill3'], ['Database: PostgreSQL', 'dg-fill1']].map(([t, c], i) => box(60, 14 + i * 48, 440, 38, t, c)),
  ...[0, 1, 2, 3].map((i) => arrow([[280, 52 + i * 48], [280, 62 + i * 48]])), TX(530, 130, 'each layer\ncalls only\nthe one\nbelow it', 'dg-s')]);
FIGS['c4-context'] = () => D.svg(700, 290, 'C4 level 1: system context', [
  D.actor(70, 30, 'Student'), D.actor(70, 160, 'Doctor'), D.actor(630, 30, 'Receptionist'),
  box(250, 90, 200, 90, 'CampusCare\n[software system]\nbook, cancel, remind', 'dg-fill1', 'dg-t'), box(520, 200, 170, 56, 'SMS provider\n[external system]', 'dg-fill3'), box(240, 236, 220, 46, 'University ID directory\n[external system]', 'dg-fill3'),
  arrow([[115, 75], [250, 120]]), TX(180, 68, 'books appointments', 'dg-s'), arrow([[110, 200], [250, 160]]), TX(190, 212, 'sees queue, notes', 'dg-s'),
  arrow([[600, 70], [450, 120]]), TX(590, 58, 'publishes schedules', 'dg-s', 'end'), arrow([[450, 165], [520, 215]]), TX(500, 168, 'sends reminders', 'dg-s', 'start'),
  arrow([[350, 180], [350, 236]]), TX(360, 210, 'verifies IDs', 'dg-s', 'start')]);
FIGS['c4-container'] = () => D.svg(720, 300, 'C4 level 2: containers', [
  R(130, 20, 490, 270, null, { cls: 'dg-outline', dash: true }), TX(375, 36, 'CampusCare', 'dg-b'), D.actor(50, 100, 'User'),
  box(150, 60, 180, 80, 'Web app\n[Vue 3, Vite, Tailwind]\nUI in the browser', 'dg-fill1'), box(395, 60, 205, 80, 'API\n[Django REST Framework]\nbusiness rules, auth', 'dg-fill1'),
  box(395, 190, 205, 70, 'Database\n[PostgreSQL]\nusers, slots, appointments', 'dg-fill2'), box(150, 190, 180, 70, 'Reminder worker\n[Django command,\nrun on a schedule]', 'dg-fill3'),
  box(635, 190, 80, 60, 'SMS\nprovider', 'dg-fill3'), arrow([[90, 110], [150, 100]]), arrow([[330, 100], [395, 100]], { cls: 'dg-acc' }), TX(362, 88, 'JSON/HTTPS', 'dg-s'),
  arrow([[497, 140], [497, 190]], { cls: 'dg-acc' }), arrow([[330, 225], [395, 225]]), arrow([[240, 260], [240, 280], [675, 280], [675, 250]])]);
FIGS['c4-component'] = () => D.svg(720, 280, 'C4 level 3: components of the API', [
  R(20, 20, 680, 250, null, { cls: 'dg-outline', dash: true }), TX(360, 36, 'API container (Django)', 'dg-b'),
  box(40, 60, 150, 56, 'accounts app\nlogin, tokens, roles', 'dg-fill1'), box(220, 60, 150, 56, 'scheduling app\ndoctors, slots', 'dg-fill1'), box(400, 60, 150, 56, 'booking app\nappointments', 'dg-fill1'), box(560, 60, 120, 56, 'notifications\nSMS, e-mail', 'dg-fill1'),
  box(220, 180, 330, 56, 'Django ORM models → PostgreSQL', 'dg-fill2'), arrow([[115, 116], [300, 180]]), arrow([[295, 116], [330, 180]]), arrow([[475, 116], [440, 180]]), arrow([[550, 88], [560, 88]]),
  TX(360, 262, 'Each Django app owns its models, serializers, views and URLs.', 'dg-s')]);
FIGS['deploy-dp2'] = () => D.svg(720, 260, 'Staging deployment', [
  box(20, 40, 170, 80, 'Developer pushes\nto GitHub (main)', 'dg-fill3'), box(260, 20, 190, 80, 'Vercel\nbuilds Vue (npm run build)\nserves dist/ from a CDN', 'dg-fill1'), box(260, 140, 190, 80, 'Render web service\npip install, migrate,\ngunicorn', 'dg-fill1'),
  box(520, 140, 180, 80, 'Render PostgreSQL\n(staging data only)', 'dg-fill2'), box(520, 20, 180, 80, 'Testers’ browsers\nstaging URL', 'dg-fill3'),
  arrow([[190, 70], [260, 60]]), arrow([[190, 90], [260, 170]]), arrow([[450, 180], [520, 180]]), arrow([[520, 60], [450, 60]]), arrow([[610, 100], [400, 140]], { cls: 'dg-acc', dash: true }), TX(545, 125, 'API calls (CORS)', 'dg-s')]);
FIGS['envs'] = () => D.svg(640, 150, 'Development, staging and production', [
  ...[['Development', 'your laptop\nDEBUG on, local DB', 'dg-fill3'], ['Staging', 'a copy of production\nfake data, for testers', 'dg-fill1'], ['Production', 'real users\nreal data', 'dg-fill2']].map(([t, s, c], i) => [box(20 + i * 215, 20, 170, 46, t, c, 'dg-t'), TX(105 + i * 215, 96, s, 'dg-s')]).flat(),
  arrow([[190, 43], [235, 43]]), arrow([[405, 43], [450, 43]]), TX(320, 138, 'Code moves right only after it passes the checks of the stage before.', 'dg-s')]);

/* ---------- git ---------- */
FIGS['git-areas'] = () => D.svg(720, 200, 'Where git keeps your changes', [
  ...[['Working directory', 'files you edit'], ['Staging area', 'what the next\ncommit will contain'], ['Local repository', 'commits (.git)'], ['Remote (GitHub)', 'shared with the team']].map(([t, s], i) => [box(10 + i * 180, 30, 160, 56, t, i === 3 ? 'dg-fill2' : 'dg-fill1', 'dg-t'), TX(90 + i * 180, 120, s, 'dg-s')]).flat(),
  arrow([[170, 50], [190, 50]]), TX(180, 20, 'git add', 'dg-m'), arrow([[350, 50], [370, 50]]), TX(360, 20, 'git commit', 'dg-m'), arrow([[530, 50], [550, 50]]), TX(540, 20, 'git push', 'dg-m'),
  arrow([[550, 74], [170, 74]], { dash: true }), TX(360, 168, 'git pull = fetch + merge (brings the team’s commits back)', 'dg-s')]);
FIGS['github-flow'] = () => {
  const k = [L([[30, 60], [690, 60]], { cls: 'dg-strong' }), TX(20, 60, 'main', 'dg-b', 'end')];
  [60, 180, 600].forEach((x) => k.push(C(x, 60, 9, null, { cls: 'dg-fill1' })));
  k.push(L([[180, 60], [240, 140], [480, 140], [600, 60]], { cls: 'dg-acc' }));
  [[240, 'branch'], [320, 'commit'], [400, 'commit'], [480, 'review fixes']].forEach(([x, t]) => { k.push(C(x, 140, 8, null, { cls: 'dg-fill2' }), TX(x, 162, t, 'dg-s')); });
  k.push(TX(360, 122, 'feature/booking-form', 'dg-m'), box(575, 108, 120, 34, 'Pull request', 'dg-fill3'), TX(600, 40, 'merge', 'dg-s'), TX(360, 192, 'Branch → commit → open PR → CI checks + review → merge → delete branch', 'dg-s'));
  return D.svg(720, 205, 'GitHub flow', k);
};
FIGS['pr-flow'] = () => {
  const st = ['Open PR\n(+ template)', 'CI checks\nrun', 'Review:\ncomments', 'Author\npushes fixes', 'Approved', 'Squash &\nmerge'], W = 116, G = 18;
  const k = []; st.forEach((t, i) => { k.push(box(6 + i * (W + G), 30, W, 56, t, i === 4 || i === 5 ? 'dg-fill2' : 'dg-fill1')); if (i < 5) k.push(arrow([[6 + i * (W + G) + W, 58], [6 + (i + 1) * (W + G), 58]])); });
  const x3 = 6 + 3 * (W + G) + W / 2, x2 = 6 + 2 * (W + G) + W / 2;
  k.push(L([[x3, 86], [x3, 110], [x2, 110], [x2, 86]], { end: 'arrow', dash: true }), TX((x2 + x3) / 2, 124, 'repeat until approved', 'dg-s'));
  return D.svg(812, 135, 'Pull request workflow', k);
};

/* ---------- Tailwind and Vue ---------- */
FIGS['design-tokens'] = () => D.svg(700, 210, 'Design tokens to components', [
  box(10, 20, 190, 160, 'Design tokens\n(tailwind.config.js)\n\ncolors: primary, danger\nspacing scale\nfont family, sizes\nradius, shadows', 'dg-fill1'),
  box(255, 20, 190, 160, 'Utility classes\n\nbg-primary-600\npx-4 py-2\nrounded-lg\ntext-sm font-semibold', 'dg-fill3'),
  box(500, 20, 190, 160, 'Components\n\n<BaseButton>\n<SlotCard>\n<StatusBadge>\n(one place to change)', 'dg-fill2'),
  arrow([[200, 100], [255, 100]]), arrow([[445, 100], [500, 100]]), TX(350, 200, 'Change a token once; every class and component that uses it follows.', 'dg-s')]);
FIGS['vue-sfc'] = () => D.svg(620, 250, 'A Vue single-file component', [
  R(20, 10, 580, 230, null, { cls: 'dg-outline' }), TX(310, 26, 'SlotCard.vue', 'dg-m'),
  box(40, 40, 540, 56, '<template> — the HTML, with {{ }}, v-if, v-for, :prop and @event', 'dg-fill1'), box(40, 106, 540, 56, '<script setup> — state (ref, computed), props, emits, functions', 'dg-fill2'),
  box(40, 172, 540, 56, '<style scoped> — CSS for this component only (or Tailwind classes in the template)', 'dg-fill3')]);
FIGS['component-tree'] = () => D.svg(700, 260, 'Props down, events up', [
  box(280, 14, 140, 40, 'App', 'dg-fill1', 'dg-t'), box(90, 100, 170, 40, 'BookingPage', 'dg-fill1'), box(440, 100, 170, 40, 'MyAppointments', 'dg-fill1'),
  box(20, 190, 140, 40, 'DoctorPicker', 'dg-fill3'), box(210, 190, 150, 40, 'SlotCard (× n)', 'dg-fill3'), box(470, 190, 140, 40, 'StatusBadge', 'dg-fill3'),
  L([[350, 54], [175, 100]]), L([[350, 54], [525, 100]]), L([[150, 140], [90, 190]]), L([[195, 140], [270, 190]]), L([[525, 140], [540, 190]]),
  arrow([[218, 142], [298, 188]], { cls: 'dg-acc' }), TX(268, 150, 'props: slot, taken', 'dg-s', 'start'),
  arrow([[245, 190], [178, 144]], { dash: true }), TX(196, 182, 'emit("book")', 'dg-s', 'end')]);
FIGS['vue-lifecycle'] = () => {
  const st = ['setup()', 'onBeforeMount', 'onMounted\n(fetch data here)', 'onBeforeUpdate', 'onUpdated', 'onUnmounted\n(clean up timers)'], W = 126, G = 16;
  const k = []; st.forEach((t, i) => { k.push(box(6 + i * (W + G), 30, W, 56, t, i === 2 || i === 5 ? 'dg-fill2' : 'dg-fill1')); if (i < 5) k.push(arrow([[6 + i * (W + G) + W, 58], [6 + (i + 1) * (W + G), 58]])); });
  const x4 = 6 + 4 * (W + G) + W / 2, x3 = 6 + 3 * (W + G) + W / 2;
  k.push(L([[x4, 86], [x4, 112], [x3, 112], [x3, 86]], { end: 'arrow', dash: true }), TX((x3 + x4) / 2, 126, 'each time reactive state changes', 'dg-s'));
  return D.svg(860, 140, 'Component lifecycle', k);
};
FIGS['router-pinia'] = () => D.svg(720, 210, 'Vue Router and Pinia', [
  box(10, 20, 260, 120, 'Vue Router\n/  →  HomePage\n/book/:doctorId  →  BookingPage\n/appointments  →  MyAppointments\n(guard: login required)', 'dg-fill1'),
  box(300, 20, 160, 120, 'Pages (views)\nread and change\nshared state', 'dg-fill3'), box(490, 20, 220, 120, 'Pinia store: useAuthStore\nuser, token\nlogin(), logout()\nisDoctor (getter)', 'dg-fill2'),
  arrow([[270, 80], [300, 80]]), arrow([[460, 70], [490, 70]], { cls: 'dg-acc' }), arrow([[490, 100], [460, 100]], { cls: 'dg-acc' }), TX(360, 180, 'The URL decides which page shows; the store holds state that many pages share.', 'dg-s')]);

/* ---------- databases and APIs ---------- */
function crow(x, y, dir) { /* crow's foot (many) at (x, y), opening toward dir = -1 left / +1 right */ return [L([[x, y], [x - dir * 12, y - 8]], { cls: 'dg-thin' }), L([[x, y], [x - dir * 12, y + 8]], { cls: 'dg-thin' })]; }
function entity(x, y, name, fields) {
  const hh = 26 + fields.length * 17, k = [R(x, y, 170, hh, null, { cls: 'dg-fill3', rx: 3 }), R(x, y, 170, 24, name, { cls: 'dg-fill1', rx: 3, tcls: 'dg-t' })];
  fields.forEach((f, i) => k.push(TX(x + 8, y + 36 + i * 17, f, 'dg-m', 'start')));
  return k;
}
FIGS['erd'] = () => D.svg(760, 375, 'CampusCare entity-relationship diagram', [
  ...entity(20, 20, 'User', ['PK id', 'username (unique)', 'role', 'phone']), ...entity(20, 200, 'Doctor', ['PK id', 'FK user_id (unique)', 'FK specialty_id', 'room']),
  ...entity(300, 200, 'Slot', ['PK id', 'FK doctor_id', 'start, end', 'booked']), ...entity(300, 20, 'Appointment', ['PK id', 'FK slot_id (unique)', 'FK patient_id', 'status, reason']),
  ...entity(580, 20, 'VisitNote', ['PK id', 'FK appointment_id', 'text, created']), ...entity(580, 200, 'Specialty', ['PK id', 'name (unique)']),
  L([[105, 114], [105, 200]], { cls: 'dg-strong' }), TX(115, 160, '1 : 0..1', 'dg-s', 'start'),
  L([[190, 250], [300, 250]], { cls: 'dg-strong' }), ...crow(300, 250, 1), TX(245, 240, '1 : many', 'dg-s'),
  L([[385, 200], [385, 114]], { cls: 'dg-strong' }), TX(395, 160, '1 : 0..1', 'dg-s', 'start'),
  L([[190, 60], [300, 60]], { cls: 'dg-strong' }), ...crow(300, 60, 1), TX(245, 50, 'patient', 'dg-s'),
  L([[470, 60], [580, 60]], { cls: 'dg-strong' }), ...crow(580, 60, 1), L([[665, 260], [665, 328], [105, 328], [105, 294]], { cls: 'dg-strong' }), L([[105, 294], [97, 306]], { cls: 'dg-thin' }), L([[105, 294], [113, 306]], { cls: 'dg-thin' }), TX(385, 342, 'one specialty : many doctors', 'dg-s'),
  TX(380, 366, 'Crow’s foot = “many”. A slot holds at most one appointment; a doctor has many slots.', 'dg-s')]);
FIGS['drf-flow'] = () => {
  const st = ['HTTP request', 'urls.py\nrouter', 'ViewSet\n(permissions)', 'Serializer\n(validate)', 'Model / ORM', 'PostgreSQL'];
  const k = []; st.forEach((t, i) => { k.push(box(10 + i * 118, 30, 100, 56, t, i === 5 ? 'dg-fill2' : 'dg-fill1')); if (i < 5) k.push(arrow([[110 + i * 118, 50], [128 + i * 118, 50]], { cls: 'dg-acc' })); });
  k.push(L([[600, 86], [600, 112], [60, 112], [60, 86]], { end: 'arrow', dash: true }), TX(330, 126, 'response: serializer turns model objects back into JSON', 'dg-s'));
  return D.svg(720, 140, 'Django REST Framework request flow', k);
};
FIGS['url-anatomy'] = () => D.svg(720, 120, 'Anatomy of a REST URL', [
  TX(360, 30, 'GET  https://campuscare-api.onrender.com/api/v1/doctors/1/slots?free=true&page=2', 'dg-m'),
  ...[[36, 'method'], [190, 'host'], [370, 'version'], [440, 'collection / id'], [540, 'sub-collection'], [640, 'query: filter, page']].map(([x, t]) => [L([[x, 42], [x, 70]], { cls: 'dg-thin' }), TX(x, 86, t, 'dg-s')]).flat()]);

/* ---------- Design Project III ---------- */
FIGS['docker-vm'] = () => D.svg(700, 240, 'Virtual machines and containers', [
  TX(170, 16, 'Virtual machines', 'dg-b'), TX(530, 16, 'Containers', 'dg-b'),
  ...[0, 1, 2].map((i) => [box(20 + i * 100, 30, 90, 40, 'App ' + 'ABC'[i], 'dg-fill1'), box(20 + i * 100, 74, 90, 40, 'Guest OS', 'dg-fill2')]).flat(), box(20, 118, 290, 34, 'Hypervisor', 'dg-fill3'), box(20, 156, 290, 34, 'Host OS', 'dg-fill3'), box(20, 194, 290, 34, 'Hardware', 'dg-fill3'),
  ...[0, 1, 2].map((i) => box(380 + i * 100, 74, 90, 40, 'App ' + 'ABC'[i], 'dg-fill1')), box(380, 118, 290, 34, 'Docker Engine', 'dg-fill3'), box(380, 156, 290, 34, 'Host OS (shared kernel)', 'dg-fill3'), box(380, 194, 290, 34, 'Hardware', 'dg-fill3')]);
FIGS['image-container'] = () => D.svg(720, 170, 'Dockerfile, image, container', [
  box(10, 40, 150, 70, 'Dockerfile\n(the recipe)', 'dg-fill3'), box(230, 40, 150, 70, 'Image\nread-only layers', 'dg-fill1'), box(450, 20, 120, 46, 'Container 1', 'dg-fill2'), box(450, 84, 120, 46, 'Container 2', 'dg-fill2'), box(610, 50, 100, 50, 'Registry\n(Docker Hub,\nGHCR)', 'dg-fill3'),
  arrow([[160, 75], [230, 75]]), TX(195, 64, 'docker build', 'dg-m'), arrow([[380, 60], [450, 43]]), arrow([[380, 90], [450, 107]]), TX(415, 150, 'docker run', 'dg-m'), arrow([[380, 75], [610, 75]], { dash: true }), TX(560, 140, 'docker push / pull', 'dg-m')]);
FIGS['compose'] = () => D.svg(720, 260, 'docker compose services for CampusCare', [
  R(20, 20, 680, 220, null, { cls: 'dg-outline', dash: true }), TX(360, 36, 'docker compose network: campuscare_default', 'dg-m'),
  box(40, 60, 140, 60, 'web\nnginx + Vue dist\n:80 → 8080', 'dg-fill1'), box(220, 60, 140, 60, 'api\nDjango + gunicorn\n:8000', 'dg-fill1'), box(400, 60, 140, 60, 'db (healthcheck)\npostgres:16\nvolume pgdata', 'dg-fill2'),
  box(220, 160, 140, 60, 'worker\nreminders', 'dg-fill3'), box(560, 60, 120, 60, 'mailpit\n(fake SMTP)', 'dg-fill3'),
  arrow([[180, 90], [220, 90]]), arrow([[360, 90], [400, 90]]), arrow([[290, 160], [440, 120]]), arrow([[360, 190], [600, 120]], { dash: true })]);
FIGS['multistage'] = () => D.svg(700, 170, 'A multi-stage build', [
  box(20, 30, 290, 110, 'Stage 1: build\nnode:20\nnpm ci && npm run build\n(≈ 1 GB, thrown away)', 'dg-fill3'), box(390, 30, 290, 110, 'Stage 2: runtime\nnginx:alpine\nCOPY --from=build /app/dist\n(≈ 45 MB, shipped)', 'dg-fill2'),
  arrow([[310, 85], [390, 85]], { cls: 'dg-acc' }), TX(350, 74, 'dist/', 'dg-m')]);
FIGS['test-pyramid'] = () => D.svg(650, 250, 'The test pyramid', [
  sv('polygon', { points: '280,14 520,230 40,230', class: 'dg-box dg-fill3' }), L([[200, 86], [360, 86]], { cls: 'dg-thin' }), L([[120, 158], [440, 158]], { cls: 'dg-thin' }),
  TX(280, 62, 'E2E\n(few, slow)', 'dg-t2'), TX(280, 126, 'Integration / API\n(DRF test client, Newman)', 'dg-t2'), TX(280, 196, 'Unit tests\n(many, fast: pytest)', 'dg-t2'),
  TX(640, 40, 'slower,\ncostlier', 'dg-s', 'end'), TX(640, 220, 'faster,\ncheaper', 'dg-s', 'end')]);
FIGS['bug-lifecycle'] = () => {
  const st = [['New', 30, 40], ['Assigned', 170, 40], ['In progress', 310, 40], ['Fixed', 450, 40], ['Verified', 590, 40], ['Closed', 590, 140], ['Reopened', 450, 140], ['Rejected /\nduplicate', 170, 140]];
  const k = st.map(([t, x, y]) => box(x, y, 110, 46, t, t === 'Closed' ? 'dg-fill2' : 'dg-fill1'));
  k.push(arrow([[140, 63], [170, 63]]), arrow([[280, 63], [310, 63]]), arrow([[420, 63], [450, 63]]), arrow([[560, 63], [590, 63]]), arrow([[645, 86], [645, 140]]),
    arrow([[505, 86], [505, 140]], { dash: true }), TX(515, 118, 'test fails', 'dg-s', 'start'), arrow([[450, 163], [365, 86]]), arrow([[225, 86], [225, 140]], { dash: true }));
  return D.svg(720, 200, 'Bug life cycle', k);
};
FIGS['cicd'] = () => {
  const st = ['push / PR', 'lint', 'unit + API\ntests', 'build image', 'deploy\nstaging', 'smoke tests', 'approve', 'deploy\nproduction'];
  const k = []; st.forEach((t, i) => { k.push(box(6 + i * 89, 30, 80, 52, t, i < 3 ? 'dg-fill1' : i < 6 ? 'dg-fill3' : 'dg-fill2')); if (i < 7) k.push(arrow([[86 + i * 89, 56], [95 + i * 89, 56]], { cls: 'dg-acc' })); });
  k.push(TX(130, 104, 'Continuous integration', 'dg-b'), TX(450, 104, 'Continuous delivery / deployment', 'dg-b'));
  return D.svg(720, 116, 'A CI/CD pipeline', k);
};
FIGS['web-vitals'] = () => {
  const rows = [['LCP', 'Largest Contentful Paint', 2.5, 4.0, 's'], ['INP', 'Interaction to Next Paint', 200, 500, 'ms'], ['CLS', 'Cumulative Layout Shift', 0.1, 0.25, '']];
  const k = []; rows.forEach(([a, n, g, p, u], i) => { const y = 24 + i * 62; k.push(TX(10, y + 12, a, 'dg-b', 'start'), TX(70, y + 12, n, 'dg-s', 'start'), R(300, y, 130, 24, 'good ≤ ' + g + ' ' + u, { cls: 'vit-g', tcls: 'dg-t2', rx: 3 }), R(432, y, 130, 24, 'needs work', { cls: 'vit-w', tcls: 'dg-t2', rx: 3 }), R(564, y, 130, 24, 'poor > ' + p + ' ' + u, { cls: 'vit-p', tcls: 'dg-t2', rx: 3 })); });
  return D.svg(710, 200, 'Core Web Vitals thresholds', k);
};
