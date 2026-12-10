/* ===================== diagram.js : small SVG kit for DFD, UML and process diagrams ===================== */
/* Every shape is plain SVG styled by classes in style.css (dg-*), so diagrams follow light/dark mode.
   Coordinates are in viewBox units; a 13-unit label renders at about 16px when the figure is at full size. */
const D = (() => {
  const LH = 15.5;

  function svg(w, hh, label, kids, opt) {
    opt = opt || {};
    return sv('svg', {
      viewBox: `0 0 ${w} ${hh}`, class: 'dg' + (opt.cls ? ' ' + opt.cls : ''), role: 'img', 'aria-label': label,
      /* drawn up to 1.45x larger than first designed so 13-unit labels stay readable on a projector */
      style: { maxWidth: Math.round(w * (opt.scale || 1.22) * 1.45) + 'px', minWidth: Math.round(w * (opt.min || 0.62) * 1.35) + 'px' }
    }, kids);
  }

  /* text, centred on (x, y); "\n" makes extra lines */
  function T(x, y, str, cls, anchor) {
    const lines = String(str).split('\n');
    const y0 = y - (lines.length - 1) * LH / 2;
    return sv('text', { class: 'dg-tx ' + (cls || ''), 'text-anchor': anchor || 'middle' },
      lines.map((ln, i) => sv('tspan', { x, y: y0 + i * LH, dy: '.35em' }, ln)));
  }

  const pathD = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  function unit(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; }
  function along(pts, f) {
    let total = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(L); total += L; }
    let d = total * f;
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i] || i === seg.length - 1) { const t = seg[i] ? Math.min(1, d / seg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; }
      d -= seg[i];
    }
    return pts[0];
  }
  const HEADLEN = { tri: 14, dia: 18, odia: 18 };
  /* arrowheads drawn as shapes (no <marker>), u = unit vector pointing into the tip */
  function head(type, tip, u, cls) {
    const n = [-u[1], u[0]];
    const P = (a, b) => [tip[0] - u[0] * a + n[0] * b, tip[1] - u[1] * a + n[1] * b];
    const pts = (arr) => arr.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    if (type === 'arrow') return sv('polygon', { points: pts([tip, P(11, 5), P(11, -5)]), class: 'dg-ah ' + cls });
    if (type === 'open') return sv('polyline', { points: pts([P(11, 6), tip, P(11, -6)]), class: 'dg-ln dg-head ' + cls });
    if (type === 'tri') return sv('polygon', { points: pts([tip, P(14, 8), P(14, -8)]), class: 'dg-hollow ' + cls });
    if (type === 'dia') return sv('polygon', { points: pts([tip, P(9, 6), P(18, 0), P(9, -6)]), class: 'dg-ah ' + cls });
    if (type === 'odia') return sv('polygon', { points: pts([tip, P(9, 6), P(18, 0), P(9, -6)]), class: 'dg-hollow ' + cls });
    if (type === 'x') return sv('path', { d: `M${tip[0] - 8} ${tip[1] - 8} L${tip[0] + 8} ${tip[1] + 8} M${tip[0] + 8} ${tip[1] - 8} L${tip[0] - 8} ${tip[1] + 8}`, class: 'dg-ln dg-bold ' + cls });
    if (type === 'dot') return sv('circle', { cx: tip[0], cy: tip[1], r: 6, class: 'dg-solid ' + cls });
    return null;
  }

  /* polyline edge. o: end/start ('arrow'|'open'|'tri'|'dia'|'odia'|'dot'), dash, cls, label, at (0..1), dx, dy, anchor, lcls */
  function line(pts, o) {
    o = o || {};
    const orig = pts;
    pts = pts.map((p) => p.slice());
    const cls = o.cls || '', kids = [];
    let sH = null, eH = null;
    if (o.end) {
      const n = pts.length, u = unit(pts[n - 2], pts[n - 1]), L = HEADLEN[o.end] || 0;
      eH = head(o.end, pts[n - 1].slice(), u, cls);
      pts[n - 1] = [pts[n - 1][0] - u[0] * L, pts[n - 1][1] - u[1] * L];
    }
    if (o.start) {
      const u = unit(pts[1], pts[0]), L = HEADLEN[o.start] || 0;
      sH = head(o.start, pts[0].slice(), u, cls);
      pts[0] = [pts[0][0] - u[0] * L, pts[0][1] - u[1] * L];
    }
    kids.push(sv('path', { d: pathD(pts), class: 'dg-ln ' + (o.dash ? 'dg-dash ' : '') + cls }));
    if (sH) kids.push(sH);
    if (eH) kids.push(eH);
    if (o.label != null && o.label !== '') {
      const p = along(orig, o.at == null ? 0.5 : o.at);
      kids.push(T(p[0] + (o.dx || 0), p[1] + (o.dy || 0), o.label, 'dg-lbl ' + (o.lcls || ''), o.anchor));
    }
    return sv('g', { class: 'dg-edge' + (o.g ? ' ' + o.g : '') }, kids);
  }

  /* points along a circular arc (for curved arrows) */
  function arcPts(cx, cy, r, a0, a1, n) {
    n = n || 16; const out = [];
    for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  }
  /* point on a circle's edge facing (tx, ty) */
  function edge(cx, cy, r, tx, ty) { const u = unit([cx, cy], [tx, ty]); return [cx + u[0] * r, cy + u[1] * r]; }

  function rect(x, y, w, hh, label, o) {
    o = o || {};
    return sv('g', { class: 'dg-node ' + (o.g || '') },
      sv('rect', { x, y, width: w, height: hh, rx: o.rx == null ? 6 : o.rx, class: 'dg-box ' + (o.cls || '') + (o.dash ? ' dg-dash' : '') }),
      label != null ? T(x + w / 2, y + hh / 2, label, o.tcls || 'dg-t') : null);
  }
  function circle(cx, cy, r, label, o) {
    o = o || {};
    return sv('g', { class: 'dg-node ' + (o.g || '') },
      sv('circle', { cx, cy, r, class: 'dg-box ' + (o.cls || '') + (o.dash ? ' dg-dash' : '') }),
      label != null ? T(cx, cy, label, o.tcls || 'dg-t') : null);
  }
  function ellipse(cx, cy, rx, ry, label, o) {
    o = o || {};
    return sv('g', { class: 'dg-node ' + (o.g || '') },
      sv('ellipse', { cx, cy, rx, ry, class: 'dg-box ' + (o.cls || 'dg-fill1') + (o.dash ? ' dg-dash' : '') }),
      label != null ? T(cx, cy, label, o.tcls || 'dg-t') : null);
  }
  /* data store drawn open on the right, with an id compartment (e.g. D1) */
  function store(x, y, w, hh, id, label, o) {
    o = o || {};
    return sv('g', { class: 'dg-node ' + (o.g || '') },
      sv('rect', { x, y, width: w, height: hh, class: 'dg-fillonly ' + (o.cls || 'dg-fill3') }),
      sv('path', { d: `M${x + w} ${y} H${x} V${y + hh} H${x + w}`, class: 'dg-ln dg-strong' }),
      id ? sv('path', { d: `M${x + 34} ${y} V${y + hh}`, class: 'dg-ln dg-strong' }) : null,
      id ? T(x + 17, y + hh / 2, id, 'dg-t') : null,
      T(id ? x + 34 + (w - 34) / 2 : x + w / 2, y + hh / 2, label, 'dg-t'));
  }
  /* Yourdon two-line store (no id compartment) */
  function store2(x, y, w, hh, label) {
    return sv('g', { class: 'dg-node' },
      sv('rect', { x, y, width: w, height: hh, class: 'dg-fillonly dg-fill3' }),
      sv('path', { d: `M${x} ${y} H${x + w} M${x} ${y + hh} H${x + w}`, class: 'dg-ln dg-strong' }),
      T(x + w / 2, y + hh / 2, label, 'dg-t'));
  }
  /* stick-figure actor; (cx, top) is the top of the head */
  function actor(cx, top, label, o) {
    o = o || {};
    return sv('g', { class: 'dg-actor ' + (o.g || '') },
      sv('circle', { cx, cy: top + 9, r: 9, class: 'dg-box dg-fill1' }),
      sv('path', { d: `M${cx} ${top + 18} V${top + 42} M${cx - 16} ${top + 27} H${cx + 16} M${cx} ${top + 42} L${cx - 13} ${top + 62} M${cx} ${top + 42} L${cx + 13} ${top + 62}`, class: 'dg-ln dg-strong' }),
      label ? T(cx, top + 78, label, 'dg-t') : null);
  }
  function startDot(cx, cy) { return sv('circle', { cx, cy, r: 9, class: 'dg-solid' }); }
  function endDot(cx, cy) { return sv('g', null, sv('circle', { cx, cy, r: 12, class: 'dg-box' }), sv('circle', { cx, cy, r: 7, class: 'dg-solid' })); }

  /* UML class box. spec: {name, stereo, abstract, attrs:[], ops:[], cls, hl} -> {el, x, y, w, h, ...ports} */
  function umlClass(x, y, w, spec) {
    const attrs = spec.attrs || [], ops = spec.ops || [];
    const headH = spec.stereo ? 40 : 28, rowH = 17, pad = 6;
    const aH = spec.mini ? 10 : (attrs.length ? attrs.length * rowH + pad * 2 - 4 : 12);
    const oH = spec.mini ? 10 : (ops.length ? ops.length * rowH + pad * 2 - 4 : 12);
    const hh = headH + aH + oH;
    const k = [
      sv('rect', { x, y, width: w, height: hh, rx: 3, class: 'dg-box ' + (spec.cls || '') }),
      sv('rect', { x, y, width: w, height: headH, rx: 3, class: 'dg-fillonly ' + (spec.headCls || 'dg-fill1') }),
      sv('rect', { x, y, width: w, height: hh, rx: 3, class: 'dg-outline' + (spec.hl ? ' dg-hl' : '') }),
      sv('path', { d: `M${x} ${y + headH} H${x + w} M${x} ${y + headH + aH} H${x + w}`, class: 'dg-ln dg-sep' })
    ];
    if (spec.stereo) k.push(T(x + w / 2, y + 13, '«' + spec.stereo + '»', 'dg-s'));
    k.push(T(x + w / 2, y + (spec.stereo ? 28 : 14), spec.name, 'dg-t' + (spec.abstract ? ' dg-i' : '')));
    attrs.forEach((a, i) => k.push(T(x + 8, y + headH + pad + 6 + i * rowH, a, 'dg-m' + (/^\/\/?/.test(a) ? '' : ''), 'start')));
    ops.forEach((a, i) => {
      const it = a.charAt(0) === '~';
      k.push(T(x + 8, y + headH + aH + pad + 6 + i * rowH, it ? a.slice(1) : a, 'dg-m' + (it ? ' dg-i' : ''), 'start'));
    });
    const el = sv('g', { class: 'dg-class' + (spec.g ? ' ' + spec.g : ''), 'data-name': spec.name }, k);
    const box = { el, x, y, w, h: hh, cx: x + w / 2, cy: y + hh / 2 };
    box.top = (f) => [x + w * (f == null ? 0.5 : f), y];
    box.bottom = (f) => [x + w * (f == null ? 0.5 : f), y + hh];
    box.left = (f) => [x, y + hh * (f == null ? 0.5 : f)];
    box.right = (f) => [x + w, y + hh * (f == null ? 0.5 : f)];
    return box;
  }

  /* hover text: D.tip(shape, 'what this element means') — shown after a short pause (see TIPS below) */
  function tip(el, text) {
    el.setAttribute('data-tip', text);
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', text);
    el.classList.add('dg-tip');
    return el;
  }

  return { svg, T, line, head, arcPts, edge, rect, circle, ellipse, store, store2, actor, startDot, endDot, umlClass, along, unit, tip };
})();

/* ---------- hover text for diagram elements marked with D.tip, and for notation symbols ----------
   Mouse: rest on an element for 0.8 s. Keyboard: Tab to it and wait. Touch: tap it and wait;
   tap anywhere else to close. In Bengali mode the text comes from the page's translations.
   [data-ntip] elements are notation symbols tagged by NOTATION (below): their text says what the symbol means. */
(function TIPS() {
  const DELAY = 800;
  let timer = 0, cur = null, box = null, viaTouch = false;
  const html = (raw) => (window.I18N && window.I18N.tip ? window.I18N.tip(raw) : null);
  function bubble() {
    if (!box) { box = document.createElement('div'); box.className = 'dg-tipbox'; box.setAttribute('role', 'tooltip'); box.id = 'dg-tipbox'; document.body.appendChild(box); }
    return box;
  }
  function show(el) {
    if (!el.isConnected) return;
    const b = bubble(), raw = el.getAttribute('data-tip');
    if (raw == null) b.innerHTML = window.NOTATION ? NOTATION.html(el.getAttribute('data-ntip')) : '';
    else { const h = html(raw); if (h != null) b.innerHTML = h; else b.textContent = raw; }
    b.lang = document.documentElement.getAttribute('data-lang') === 'bn' ? 'bn' : 'en';
    b.classList.remove('below'); b.style.left = '0px'; b.style.top = '0px'; b.classList.add('on');
    const r = el.getBoundingClientRect(), bw = b.offsetWidth, bh = b.offsetHeight;
    let top = r.top - bh - 12;
    if (top < 8) { top = r.bottom + 12; b.classList.add('below'); }
    const cx = r.left + r.width / 2, left = Math.max(10, Math.min(innerWidth - bw - 10, cx - bw / 2));
    b.style.left = left + 'px'; b.style.top = top + 'px';
    b.style.setProperty('--tip-x', Math.max(14, Math.min(bw - 14, cx - left)) + 'px');
    el.setAttribute('aria-describedby', 'dg-tipbox');
  }
  function hide() {
    clearTimeout(timer); timer = 0;
    if (cur) cur.removeAttribute('aria-describedby');
    cur = null; viaTouch = false;
    if (box) box.classList.remove('on');
  }
  function arm(el, touch) {
    if (el === cur) return;
    hide(); cur = el; viaTouch = touch;
    timer = setTimeout(() => { if (cur === el) show(el); }, DELAY);
  }
  document.addEventListener('pointerover', (e) => {
    if (window.NOTATION && e.target.closest) NOTATION.prepare(e.target.closest('svg.dg'));
    const el = e.target.closest && e.target.closest('[data-tip], [data-ntip]');
    if (el) arm(el, e.pointerType === 'touch');
  });
  document.addEventListener('pointerout', (e) => {
    if (!cur || viaTouch || e.pointerType === 'touch') return;
    if (!cur.contains(e.relatedTarget)) hide();
  });
  document.addEventListener('pointerdown', (e) => { if (cur && !cur.contains(e.target)) hide(); }, true);
  document.addEventListener('focusin', (e) => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) arm(el, false); else hide(); });
  document.addEventListener('focusout', (e) => { if (cur && !cur.contains(e.relatedTarget)) hide(); });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Tab') hide(); });
  addEventListener('scroll', hide, true);
  addEventListener('resize', hide);
  addEventListener('hashchange', hide);
})();

/* ---------- NOTATION: hover over a symbol in a DFD, UML, ER or C4 diagram to see what that notation means ----------
   Figures are plain SVG made by the helpers above, so the symbols are recognised from their shapes the first time the
   pointer enters a diagram (prepare): which kind of diagram it is comes from the figure's id (figure[data-fig]) or,
   for diagrams drawn by demos, from what is in it. Elements that already have their own D.tip text keep it.
   The meaning of each symbol is in N below, in English and Bengali. */
window.NOTATION = (() => {
  /* key: [name, meaning, Bengali name, Bengali meaning] */
  const N = {
    'dfd-process': ['Process', 'Turns incoming data into outgoing data. It has a number (1.0, 2.1 …) and a verb-phrase name, and needs at least one input and one output flow.',
      'প্রসেস (Process)', 'আসা ডেটাকে বদলে বেরিয়ে যাওয়া ডেটা তৈরি করে। এর একটি নম্বর (1.0, 2.1 …) আর একটি ক্রিয়াবাচক নাম থাকে; অন্তত একটি ইনপুট ও একটি আউটপুট flow লাগে।'],
    'dfd-system': ['Process 0: the whole system', 'In a context diagram (level 0) the whole system is drawn as one process, numbered 0. Its inside is opened up in the level 1 DFD.',
      'প্রসেস 0: পুরো সিস্টেম', 'Context diagram-এ (level 0) পুরো সিস্টেমকে 0 নম্বরের একটি প্রসেস হিসেবে আঁকা হয়। এর ভেতরটা খোলা হয় level 1 DFD-তে।'],
    'dfd-entity': ['External entity', 'A person, organisation or other system outside the system boundary that sends data in (source) or receives data out (sink).',
      'বাহ্যিক সত্তা (External entity)', 'সিস্টেমের সীমানার বাইরের কোনো ব্যক্তি, প্রতিষ্ঠান বা অন্য সিস্টেম, যে ডেটা পাঠায় (source) বা ডেটা গ্রহণ করে (sink)।'],
    'dfd-store': ['Data store', 'Data kept for later use, such as a file or a database table, with an id like D1. Data only enters or leaves it through a process.',
      'ডেটা স্টোর (Data store)', 'পরে ব্যবহারের জন্য রাখা ডেটা, যেমন ফাইল বা ডেটাবেস টেবিল; D1-এর মতো একটি id থাকে। ডেটা শুধু কোনো প্রসেসের মাধ্যমে এতে ঢোকে বা বের হয়।'],
    'dfd-flow': ['Data flow', 'Data moving in the direction of the arrow, labelled with a noun that names the data. At least one end of every flow is a process.',
      'ডেটা ফ্লো (Data flow)', 'তীরের দিকে চলা ডেটা; ডেটার নাম একটি বিশেষ্য দিয়ে লেখা হয়। প্রতিটি flow-এর অন্তত এক প্রান্তে একটি প্রসেস থাকে।'],

    'uc-actor': ['Actor', 'A role, a kind of user or another system, outside the system that uses it. Drawn outside the system boundary.',
      'অ্যাক্টর (Actor)', 'সিস্টেমের বাইরের একটি ভূমিকা (এক ধরনের ব্যবহারকারী বা অন্য সিস্টেম) যে সিস্টেমটি ব্যবহার করে। সিস্টেম সীমানার বাইরে আঁকা হয়।'],
    'uc-usecase': ['Use case', 'A goal an actor reaches with the system, named verb + noun (for example “Withdraw cash”).',
      'ইউজ কেস (Use case)', 'সিস্টেম ব্যবহার করে অ্যাক্টর যে লক্ষ্য অর্জন করে; নাম হয় ক্রিয়া + বিশেষ্য (যেমন “Withdraw cash”)।'],
    'uc-boundary': ['System boundary', 'The rectangle around the use cases, named after the system: what is inside is built; the actors stay outside.',
      'সিস্টেম সীমানা (System boundary)', 'ইউজ কেসগুলোর চারপাশের আয়তক্ষেত্র, সিস্টেমের নামে: ভেতরের সবকিছু তৈরি করা হবে; অ্যাক্টররা থাকে বাইরে।'],
    'uc-assoc': ['Association', 'A plain line: this actor takes part in this use case.',
      'অ্যাসোসিয়েশন (Association)', 'একটি সাধারণ রেখা: এই অ্যাক্টর এই ইউজ কেসে অংশ নেয়।'],
    'uc-gen': ['Generalization', 'Solid line with a hollow triangle pointing at the general one: the child is a kind of the parent and inherits its use cases.',
      'জেনারেলাইজেশন (Generalization)', 'সাধারণটির দিকে ফাঁপা ত্রিভুজসহ রেখা: সন্তানটি অভিভাবকেরই এক রকম, আর তার ইউজ কেসগুলো উত্তরাধিকারে পায়।'],
    'uc-include': ['«include»', 'Dashed arrow from the base use case to the included one: the included steps ALWAYS run as part of the base.',
      '«include»', 'বেস ইউজ কেস থেকে অন্তর্ভুক্ত ইউজ কেসের দিকে ড্যাশ তীর: অন্তর্ভুক্ত ধাপগুলো সবসময় বেসের অংশ হিসেবে চলে।'],
    'uc-extend': ['«extend»', 'Dashed arrow from the extension to the base use case: the extension adds behaviour only SOMETIMES, when its condition holds.',
      '«extend»', 'এক্সটেনশন থেকে বেস ইউজ কেসের দিকে ড্যাশ তীর: শর্ত পূরণ হলে তবেই, মাঝে মাঝে, এক্সটেনশন নতুন আচরণ যোগ করে।'],

    'seq-actor': ['Actor', 'A person or outside system taking part in the interaction. It has a lifeline like any object.',
      'অ্যাক্টর (Actor)', 'ইন্টারঅ্যাকশনে অংশ নেওয়া একজন ব্যক্তি বা বাইরের সিস্টেম। যেকোনো অবজেক্টের মতো এরও lifeline থাকে।'],
    'seq-object': ['Participant (object)', 'An object taking part, written name : Class and underlined (“:ATM” is an unnamed ATM object).',
      'অংশগ্রহণকারী অবজেক্ট', 'অংশ নেওয়া একটি অবজেক্ট, লেখা হয় name : Class, নিচে দাগ দিয়ে (“:ATM” মানে নামহীন একটি ATM অবজেক্ট)।'],
    'seq-life': ['Lifeline', 'The dashed vertical line under a participant: its life during the interaction. Time runs downwards.',
      'লাইফলাইন (Lifeline)', 'অংশগ্রহণকারীর নিচের খাড়া ড্যাশ রেখা: ইন্টারঅ্যাকশনের সময় তার জীবনকাল। সময় ওপর থেকে নিচে চলে।'],
    'seq-act': ['Activation bar', 'The thin rectangle on a lifeline: the participant is busy carrying out an operation (or waiting for one it called).',
      'অ্যাক্টিভেশন বার (Activation bar)', 'লাইফলাইনের ওপর সরু আয়তক্ষেত্র: অংশগ্রহণকারী একটি অপারেশন চালাতে ব্যস্ত (বা যাকে ডেকেছে তার অপেক্ষায়)।'],
    'seq-sync': ['Synchronous message', 'Solid line with a filled arrowhead: a call; the sender waits until the receiver has finished.',
      'সিনক্রোনাস মেসেজ', 'ভরাট তীরমাথাসহ টানা রেখা: একটি কল; গ্রাহক কাজ শেষ না করা পর্যন্ত প্রেরক অপেক্ষা করে।'],
    'seq-reply': ['Reply (return) message', 'Dashed line with an open arrowhead: the result going back to the caller.',
      'রিপ্লাই (রিটার্ন) মেসেজ', 'খোলা তীরমাথাসহ ড্যাশ রেখা: ফলাফল যে ডেকেছিল তার কাছে ফিরে যাচ্ছে।'],
    'seq-async': ['Asynchronous message', 'Solid line with an open arrowhead: the sender carries on without waiting for an answer.',
      'অ্যাসিনক্রোনাস মেসেজ', 'খোলা তীরমাথাসহ টানা রেখা: উত্তরের অপেক্ষা না করে প্রেরক কাজ চালিয়ে যায়।'],
    'seq-self': ['Self message', 'An arrow that loops back to the same lifeline: the object calls one of its own operations.',
      'সেলফ মেসেজ', 'একই লাইফলাইনে ফিরে আসা তীর: অবজেক্টটি নিজেরই একটি অপারেশন ডাকে।'],
    'seq-create': ['Create message', 'Dashed arrow (often labelled «create») that ends at the new object’s box: its lifeline starts at that point.',
      'ক্রিয়েট মেসেজ', 'নতুন অবজেক্টের বাক্সে গিয়ে শেষ হওয়া ড্যাশ তীর (প্রায়ই «create» লেখা): সেখান থেকেই তার লাইফলাইন শুরু।'],
    'seq-destroy': ['Destroy', 'A message marked «destroy», and the X that ends a lifeline: the object is deleted there.',
      'ডেস্ট্রয় (Destroy)', '«destroy» চিহ্নিত মেসেজ, আর লাইফলাইনের শেষে X: অবজেক্টটি সেখানে মুছে ফেলা হয়।'],
    'seq-found': ['Found message', 'Starts at a filled dot: the sender is unknown or outside the diagram.',
      'ফাউন্ড মেসেজ', 'একটি ভরাট বিন্দু থেকে শুরু: প্রেরক অজানা বা চিত্রের বাইরে।'],
    'seq-lost': ['Lost message', 'Ends at a filled dot: the message never reaches a known receiver.',
      'লস্ট মেসেজ', 'একটি ভরাট বিন্দুতে শেষ: মেসেজটি কোনো জানা গ্রাহকের কাছে পৌঁছায় না।'],
    'seq-note': ['Note', 'A comment in a box with a folded corner, joined by a dashed line to what it explains. It does not change the behaviour.',
      'নোট (Note)', 'ভাঁজ করা কোণের বাক্সে একটি মন্তব্য, যা ব্যাখ্যা করে তার সাথে ড্যাশ রেখায় যুক্ত। এটি আচরণ বদলায় না।'],
    'seq-guard': ['Guard', 'A condition in square brackets: this part runs only while the condition is true.',
      'গার্ড (Guard)', 'বর্গবন্ধনীর ভেতরে একটি শর্ত: শর্তটি সত্য হলে তবেই এই অংশ চলে।'],
    'frag-alt': ['alt fragment', 'Alternatives (if / else): the operands are split by a dashed line and exactly one runs, the first whose guard is true.',
      'alt ফ্র্যাগমেন্ট', 'বিকল্প (if / else): অংশগুলো ড্যাশ রেখায় ভাগ করা, আর ঠিক একটি চলে: প্রথম যেটির গার্ড সত্য।'],
    'frag-opt': ['opt fragment', 'Optional (if without else): the contents run only when the guard is true.',
      'opt ফ্র্যাগমেন্ট', 'ঐচ্ছিক (else ছাড়া if): গার্ড সত্য হলে তবেই ভেতরের অংশ চলে।'],
    'frag-loop': ['loop fragment', 'Repeats its contents while the guard is true, or once for each item.',
      'loop ফ্র্যাগমেন্ট', 'গার্ড সত্য থাকা পর্যন্ত, বা প্রতিটি আইটেমের জন্য একবার করে, ভেতরের অংশ বারবার চলে।'],
    'frag-par': ['par fragment', 'Parallel: the operands run at the same time, in any interleaving.',
      'par ফ্র্যাগমেন্ট', 'সমান্তরাল: অংশগুলো একই সময়ে, যেকোনো ক্রম মিশিয়ে চলে।'],
    'frag-ref': ['ref fragment', 'Refers to an interaction drawn in another diagram, so it is not repeated here.',
      'ref ফ্র্যাগমেন্ট', 'অন্য একটি চিত্রে আঁকা ইন্টারঅ্যাকশনকে নির্দেশ করে, তাই এখানে আবার আঁকা হয় না।'],
    'frag-break': ['break fragment', 'If the guard is true its contents run and the rest of the enclosing interaction is skipped.',
      'break ফ্র্যাগমেন্ট', 'গার্ড সত্য হলে ভেতরের অংশ চলে আর বাইরের ইন্টারঅ্যাকশনের বাকিটা বাদ যায়।'],
    'frag': ['Combined fragment', 'A box with an operator in its corner tab (alt, opt, loop …) that controls how the messages inside run.',
      'কম্বাইন্ড ফ্র্যাগমেন্ট', 'কোণের ট্যাবে একটি অপারেটরসহ (alt, opt, loop …) বাক্স, যা ঠিক করে ভেতরের মেসেজগুলো কীভাবে চলবে।'],

    'com-object': ['Object', 'A participant, written name : Class and underlined. Where it sits on the page does not show time.',
      'অবজেক্ট (Object)', 'একজন অংশগ্রহণকারী, লেখা হয় name : Class, নিচে দাগ দিয়ে। পৃষ্ঠায় এর অবস্থান সময় বোঝায় না।'],
    'com-actor': ['Actor', 'A person or outside system that starts the interaction.',
      'অ্যাক্টর (Actor)', 'যে ব্যক্তি বা বাইরের সিস্টেম ইন্টারঅ্যাকশন শুরু করে।'],
    'com-link': ['Link', 'A plain line between two objects: they know each other, so messages can travel along it.',
      'লিংক (Link)', 'দুটি অবজেক্টের মধ্যে সাধারণ রেখা: তারা পরস্পরকে চেনে, তাই এর ওপর দিয়ে মেসেজ যেতে পারে।'],
    'com-msg': ['Message', 'A small arrow beside a link with a sequence number: 1, 2 … give the order (1.1 happens inside 1), [guard] runs only when true, * repeats.',
      'মেসেজ (Message)', 'লিংকের পাশে ক্রমিক নম্বরসহ ছোট তীর: 1, 2 … ক্রম বোঝায় (1.1 ঘটে 1-এর ভেতরে), [guard] সত্য হলে তবেই চলে, * পুনরাবৃত্তি বোঝায়।'],

    'cls-class': ['Class', 'Three compartments: name, attributes, operations. Visibility: + public, − private, # protected, ~ package.',
      'ক্লাস (Class)', 'তিনটি ঘর: নাম, অ্যাট্রিবিউট, অপারেশন। দৃশ্যমানতা: + public, − private, # protected, ~ package।'],
    'cls-abstract': ['Abstract class', 'The name is in italics: it cannot be instantiated; subclasses fill in its abstract (italic) operations.',
      'অ্যাবস্ট্রাক্ট ক্লাস', 'নাম তির্যক অক্ষরে: এর অবজেক্ট তৈরি করা যায় না; সাবক্লাসগুলো এর অ্যাবস্ট্রাক্ট (তির্যক) অপারেশন পূরণ করে।'],
    'cls-interface': ['Interface', 'Marked «interface»: a list of operations without code. Classes that realize it must implement them.',
      'ইন্টারফেস (Interface)', '«interface» চিহ্নিত: কোড ছাড়া অপারেশনের তালিকা। যে ক্লাস একে realize করে তাকে সেগুলো লিখতে হয়।'],
    'cls-assoc': ['Association', 'A plain line: a lasting link between objects of the two classes (often with a name and multiplicities).',
      'অ্যাসোসিয়েশন (Association)', 'সাধারণ রেখা: দুই ক্লাসের অবজেক্টের মধ্যে স্থায়ী সম্পর্ক (প্রায়ই নাম ও multiplicity সহ)।'],
    'cls-dassoc': ['Directed association', 'A line with an open arrowhead: only the class at the tail knows about the class at the arrow.',
      'ডিরেক্টেড অ্যাসোসিয়েশন', 'খোলা তীরমাথাসহ রেখা: শুধু লেজের দিকের ক্লাসটি তীরের দিকের ক্লাসকে চেনে।'],
    'cls-gen': ['Generalization (inheritance)', 'Solid line with a hollow triangle at the parent: the subclass “is a” kind of the superclass.',
      'জেনারেলাইজেশন (ইনহেরিট্যান্স)', 'অভিভাবকের দিকে ফাঁপা ত্রিভুজসহ টানা রেখা: সাবক্লাসটি সুপারক্লাসেরই এক রকম (“is a”)।'],
    'cls-real': ['Realization', 'Dashed line with a hollow triangle at the interface: the class implements that interface.',
      'রিয়েলাইজেশন (Realization)', 'ইন্টারফেসের দিকে ফাঁপা ত্রিভুজসহ ড্যাশ রেখা: ক্লাসটি সেই ইন্টারফেস ইমপ্লিমেন্ট করে।'],
    'cls-comp': ['Composition', 'Filled diamond at the whole: strong ownership; the parts are created and destroyed with the whole.',
      'কম্পোজিশন (Composition)', 'সম্পূর্ণের দিকে ভরাট হীরা: শক্ত মালিকানা; অংশগুলো সম্পূর্ণের সাথেই তৈরি হয় ও মুছে যায়।'],
    'cls-agg': ['Aggregation', 'Hollow diamond at the whole: a whole–part link where the parts can also exist on their own.',
      'অ্যাগ্রিগেশন (Aggregation)', 'সম্পূর্ণের দিকে ফাঁপা হীরা: সম্পূর্ণ–অংশ সম্পর্ক, যেখানে অংশগুলো আলাদাভাবেও থাকতে পারে।'],
    'cls-dep': ['Dependency', 'Dashed line with an open arrowhead: one class uses the other for a while (a parameter or local variable).',
      'ডিপেনডেন্সি (Dependency)', 'খোলা তীরমাথাসহ ড্যাশ রেখা: একটি ক্লাস অন্যটিকে কিছু সময়ের জন্য ব্যবহার করে (প্যারামিটার বা লোকাল ভেরিয়েবল)।'],
    'cls-mult': ['Multiplicity', 'How many objects take part at that end: 1 exactly one, 0..1 optional, * or 0..* any number, 1..* at least one.',
      'মাল্টিপ্লিসিটি (Multiplicity)', 'ওই প্রান্তে কতগুলো অবজেক্ট থাকে: 1 ঠিক একটি, 0..1 ঐচ্ছিক, * বা 0..* যেকোনো সংখ্যা, 1..* অন্তত একটি।'],

    'st-initial': ['Initial state', 'The filled dot where the object’s life (or the session) starts.',
      'প্রাথমিক অবস্থা (Initial state)', 'ভরাট বিন্দু, যেখান থেকে অবজেক্টের জীবন (বা সেশন) শুরু হয়।'],
    'st-final': ['Final state', 'The bull’s-eye where the object’s life (or the session) ends.',
      'চূড়ান্ত অবস্থা (Final state)', 'বুলস-আই চিহ্ন, যেখানে অবজেক্টের জীবন (বা সেশন) শেষ হয়।'],
    'st-state': ['State', 'A rounded box: a situation the object stays in while it waits or does something.',
      'অবস্থা (State)', 'গোল কোণের বাক্স: এমন একটি অবস্থা যেখানে অবজেক্ট অপেক্ষা করে বা কিছু করে।'],
    'st-trans': ['Transition', 'An arrow from one state to the next, labelled with the event (and [guard]) that causes the change.',
      'ট্রানজিশন (Transition)', 'এক অবস্থা থেকে পরের অবস্থায় তীর; যে ঘটনা (আর [guard]) পরিবর্তন ঘটায় তা লেখা থাকে।'],

    'erd-entity': ['Entity (table)', 'Something the system stores data about; it becomes a table. The header is its name, the rows are its attributes (columns).',
      'এনটিটি (টেবিল)', 'যার সম্পর্কে সিস্টেম ডেটা রাখে; এটি একটি টেবিল হয়। ওপরের অংশে নাম, নিচের সারিগুলো তার অ্যাট্রিবিউট (কলাম)।'],
    'erd-pk': ['Primary key (PK)', 'The attribute that identifies each row uniquely; it is never empty.',
      'প্রাইমারি কি (PK)', 'যে অ্যাট্রিবিউট প্রতিটি সারিকে আলাদাভাবে চিহ্নিত করে; এটি কখনো খালি থাকে না।'],
    'erd-fk': ['Foreign key (FK)', 'An attribute that holds the primary key of a row in another table: this is how the relationship is stored.',
      'ফরেন কি (FK)', 'যে অ্যাট্রিবিউট অন্য টেবিলের কোনো সারির প্রাইমারি কি রাখে: সম্পর্কটি এভাবেই সংরক্ষিত হয়।'],
    'erd-rel': ['Relationship', 'A line between two entities; the marks at its ends (its cardinality) say how many rows on each side can be linked.',
      'রিলেশনশিপ (Relationship)', 'দুটি এনটিটির মধ্যে রেখা; প্রান্তের চিহ্ন (cardinality) বলে প্রতিটি পাশে কতগুলো সারি যুক্ত হতে পারে।'],
    'erd-crow': ['Crow’s foot', 'The three-pronged end means “many”: many rows of this entity can link to one row at the other end.',
      'ক্রো’স ফুট (Crow’s foot)', 'তিন-শাখার প্রান্ত মানে “অনেক”: এই এনটিটির অনেক সারি অন্য প্রান্তের একটি সারির সাথে যুক্ত হতে পারে।'],
    'erd-card': ['Cardinality', 'How many rows on each side take part: 1 : 1, 1 : 0..1 (optional), 1 : many.',
      'কার্ডিনালিটি (Cardinality)', 'প্রতিটি পাশে কতগুলো সারি অংশ নেয়: 1 : 1, 1 : 0..1 (ঐচ্ছিক), 1 : many।'],

    'c4-person': ['Person', 'A human user of the system (C4 notation).',
      'পারসন (Person)', 'সিস্টেমের একজন মানুষ ব্যবহারকারী (C4 নোটেশন)।'],
    'c4-system': ['Software system', 'The system being built, shown as one box at the context level, with its name, [software system] and a short description.',
      'সফটওয়্যার সিস্টেম', 'যে সিস্টেম তৈরি হচ্ছে; context স্তরে একটি বাক্স, নাম, [software system] আর ছোট বিবরণসহ।'],
    'c4-external': ['External system', 'Another system the software talks to but the team does not build (for example an SMS provider).',
      'বাহ্যিক সিস্টেম', 'অন্য একটি সিস্টেম, যার সাথে সফটওয়্যারটি কথা বলে কিন্তু দলটি তা তৈরি করে না (যেমন SMS provider)।'],
    'c4-container': ['Container', 'A separately running or deployed part (web app, API, database, worker), with its technology in [brackets].',
      'কন্টেইনার (Container)', 'আলাদাভাবে চলা বা ডিপ্লয় হওয়া একটি অংশ (web app, API, database, worker), বন্ধনীর [ ] ভেতরে তার প্রযুক্তি।'],
    'c4-component': ['Component', 'A group of related code inside one container (here a Django app) with a clear job.',
      'কম্পোনেন্ট (Component)', 'একটি কন্টেইনারের ভেতরে সম্পর্কিত কোডের একটি দল (এখানে একটি Django app), যার নির্দিষ্ট কাজ আছে।'],
    'c4-boundary': ['Boundary', 'The dashed box: everything inside belongs to the named system or container.',
      'সীমানা (Boundary)', 'ড্যাশ বাক্স: ভেতরের সবকিছু নাম দেওয়া সিস্টেম বা কন্টেইনারের অংশ।'],
    'c4-rel': ['Relationship', 'An arrow from the one that uses to the one that is used, labelled with what for (and the protocol, such as JSON/HTTPS).',
      'রিলেশনশিপ (Relationship)', 'যে ব্যবহার করে তার থেকে যাকে ব্যবহার করা হয় তার দিকে তীর; কী কাজে (আর প্রোটোকল, যেমন JSON/HTTPS) তা লেখা থাকে।']
  };

  /* which kind of diagram a figure id is */
  const KIND = [
    [/^(dfd-|cc-dfd|usms-dfd|usms-context$)/, 'dfd'], [/^(uc-|cc-uc$|usms-uc$)/, 'uc'],
    [/^(seq-|n-seq-|n-frag-|cc-seq$|usms-seq)/, 'seq'], [/^(comm-|n-com-|cc-comm$|usms-comm$)/, 'comm'],
    [/^(class-|multiplicity$|telephone$|gen-abstract$|realization$|code-house-dept$|atm-class$|cc-class$|usms-class)/, 'class'],
    [/^atm-states$/, 'state'], [/^erd$/, 'erd'], [/^c4-/, 'c4']
  ];
  function kindOf(svg) {
    const f = svg.closest('figure[data-fig]'), id = f ? f.getAttribute('data-fig') : '';
    if (id) { for (const [re, k] of KIND) if (re.test(id)) return k; return ''; }
    /* a diagram drawn by a demo (no figure id): recognise it from its contents */
    if (svg.querySelector('.dg-life')) return 'seq';
    if (svg.querySelector('.dg-class')) return 'class';
    if (svg.querySelector('.dg-actor') && svg.querySelector('.dg-node ellipse')) return 'uc';
    if (svg.querySelector('.dg-u') && svg.querySelector('.dg-msg')) return 'comm';
    if ([...svg.querySelectorAll('.dg-node > text')].some((t) => /^\d+(\.\d+)*$/.test((t.firstChild && t.firstChild.textContent || '').trim()))) return 'dfd';
    return '';
  }

  const txt = (el) => (el && el.textContent || '').replace(/\s+/g, ' ').trim();
  const pts = (p) => (p.getAttribute('points') || '').trim().split(/\s+/).length;
  /* a short invisible copy of a thin line, so it is easy to rest the pointer on */
  function hit(g) {
    g.querySelectorAll(':scope > path.dg-ln, :scope > .dg-edge > path.dg-ln').forEach((p) => {
      if (p.classList.contains('dg-head')) return;
      const h = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      h.setAttribute('d', p.getAttribute('d')); h.setAttribute('class', 'dg-hit');
      p.after(h);
    });
  }
  function tag(el, key) {
    if (!el || !N[key] || el.hasAttribute('data-ntip') || el.closest('[data-tip]') || el.querySelector('[data-tip]')) return;
    el.setAttribute('data-ntip', key);
    if (el.matches('.dg-edge, .dg-msg, g')) hit(el);
  }
  /* a lone path (lifeline, X …) is wrapped in a group so it can get a hit area */
  function tagPath(p, key) {
    if (p.closest('[data-ntip]') || p.closest('[data-tip]')) return;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    p.before(g); g.append(p); tag(g, key);
  }
  /* the arrowheads of an edge, and its label (its own text, or the text drawn right after it) */
  function edgeInfo(g) {
    const head = { tri: 0, dia: 0, odia: 0, arrow: 0, open: 0, dot: 0, x: 0 };
    g.querySelectorAll(':scope > polygon, :scope > polyline, :scope > circle, :scope > path.dg-bold').forEach((h) => {
      if (h.tagName === 'polyline') head.open++;
      else if (h.tagName === 'circle') head.dot++;
      else if (h.tagName === 'path') head.x++;
      else if (h.classList.contains('dg-hollow')) head[pts(h) > 3 ? 'odia' : 'tri']++;
      else head[pts(h) > 3 ? 'dia' : 'arrow']++;
    });
    const main = g.querySelector(':scope > path.dg-ln');
    const dash = !!(main && main.classList.contains('dg-dash'));
    let label = txt(g.querySelector(':scope > text'));
    const nx = (g.closest('.dg-msg') || g).nextElementSibling;
    if (!label && nx && nx.tagName === 'text') label = txt(nx);
    const bends = main ? (main.getAttribute('d').match(/L/g) || []).length : 0;
    return { head, dash, label, bends };
  }
  const isX = (p) => /^M\s*[\d.]+\s+[\d.]+\s*L\s*[\d.]+\s+[\d.]+\s*M/.test(p.getAttribute('d') || '');
  const isNote = (g) => { const p = g.querySelector(':scope > path.dg-box'); return !!(p && /L/.test(p.getAttribute('d') || '') && g.querySelector(':scope > path.dg-thin')); };
  const own = (svg, sel) => [...svg.querySelectorAll(sel)];

  const RULES = {
    dfd(svg) {
      own(svg, '.dg-node').forEach((n) => {
        if (n.querySelector(':scope > rect.dg-fillonly')) return tag(n, 'dfd-store');
        if (n.querySelector(':scope > circle')) return tag(n, /^0$/.test(txt(n.querySelector('tspan'))) ? 'dfd-system' : 'dfd-process');
        const r = n.querySelector(':scope > rect');
        if (r) tag(n, +(r.getAttribute('rx') || 0) >= 8 ? 'dfd-process' : 'dfd-entity');
      });
      own(svg, ':scope > rect.dg-box').forEach((r) => { if (+(r.getAttribute('rx') || 0) >= 8) tag(r, 'dfd-process'); });   /* Gane & Sarson process drawn by hand */
      own(svg, '.dg-edge').forEach((g) => { if (edgeInfo(g).head.arrow) tag(g, 'dfd-flow'); });
    },
    uc(svg) {
      own(svg, '.dg-actor').forEach((a) => tag(a, 'uc-actor'));
      own(svg, '.dg-node').forEach((n) => {
        if (n.querySelector(':scope > ellipse')) tag(n, 'uc-usecase');
        else if (n.querySelector(':scope > rect.dg-fill3')) tag(n, 'uc-boundary');
      });
      own(svg, '.dg-edge').forEach((g) => {
        const e = edgeInfo(g);
        tag(g, /include/.test(e.label) ? 'uc-include' : /extend/.test(e.label) ? 'uc-extend' : e.head.tri ? 'uc-gen' : 'uc-assoc');
      });
    },
    seq(svg) {
      /* each fragment is two groups: its box (drawn first) and its tab with the operator and guards (drawn last) */
      const fr = own(svg, '.dg-frag'), boxes = fr.filter((f) => !f.querySelector('text')), tabs = fr.filter((f) => f.querySelector('text'));
      tabs.forEach((f, i) => {
        const op = txt(f.querySelector(':scope > text')), key = N['frag-' + op] ? 'frag-' + op : 'frag';
        f.querySelectorAll('text.dg-guard').forEach((t) => { if (txt(t)) tag(t, 'seq-guard'); });
        tag(f, key); if (boxes[i]) tag(boxes[i], key);
      });
      own(svg, '.dg-msg').forEach((g) => {
        const edge = g.querySelector('.dg-edge'); if (!edge) return;
        const e = edgeInfo(edge), lbl = txt(g) || e.label;
        tag(g, e.head.x || /destroy/.test(lbl) ? 'seq-destroy' : e.head.dot ? 'seq-found' : g.querySelector(':scope > circle.dg-solid') ? 'seq-lost'
          : e.bends >= 3 ? 'seq-self' : /create/.test(lbl) ? 'seq-create' : e.head.open && e.dash ? 'seq-reply' : e.head.open ? 'seq-async' : 'seq-sync');
      });
      /* messages drawn by hand on the notation cards */
      own(svg, ':scope > .dg-edge').forEach((g) => {
        const e = edgeInfo(g);
        if (e.head.arrow || e.head.open) tag(g, /destroy/.test(e.label) ? 'seq-destroy' : /create/.test(e.label) ? 'seq-create' : e.head.open && e.dash ? 'seq-reply' : e.head.open ? 'seq-async' : 'seq-sync');
      });
      own(svg, '.dg-actor').forEach((a) => tag(a, 'seq-actor'));
      own(svg, '.dg-node').forEach((n) => {
        if (n.querySelector('text.dg-u')) tag(n, 'seq-object');
        else if (n.querySelector(':scope > rect.dg-fill2')) tag(n, 'seq-note');
      });
      own(svg, 'g').forEach((g) => { if (isNote(g)) tag(g, 'seq-note'); });
      own(svg, 'rect.dg-act').forEach((r) => tag(r, 'seq-act'));
      own(svg, 'path.dg-life').forEach((p) => tagPath(p, 'seq-life'));
      own(svg, ':scope > path.dg-strong').forEach((p) => { if (isX(p)) tagPath(p, 'seq-destroy'); });
      /* a ref fragment drawn by hand: box, tab and the "ref" label */
      own(svg, ':scope > path.dg-fragtab').forEach((t) => {
        let n = t.nextElementSibling, isRef = false;
        for (let i = 0; n && i < 3; i++, n = n.nextElementSibling) if (n.tagName === 'text' && txt(n) === 'ref') isRef = true;
        if (!isRef || t.closest('[data-ntip]')) return;
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), box = t.previousElementSibling;
        (box && box.tagName === 'rect' ? box : t).before(g);
        const parts = [box && box.tagName === 'rect' ? box : null, t]; let m = t.nextElementSibling;
        for (let i = 0; m && i < 3; i++) { const nx = m.nextElementSibling; parts.push(m); m = nx; }
        parts.forEach((x) => x && g.append(x)); tag(g, 'frag-ref');
      });
    },
    comm(svg) {
      own(svg, '.dg-actor').forEach((a) => tag(a, 'com-actor'));
      own(svg, '.dg-node').forEach((n) => { if (n.querySelector('text.dg-u')) tag(n, 'com-object'); });
      own(svg, '.dg-msg').forEach((g) => tag(g, 'com-msg'));
      own(svg, 'text.dg-mlbl').forEach((t) => tag(t, 'com-msg'));
      own(svg, '.dg-edge').forEach((g) => { if (!g.closest('.dg-msg')) { const e = edgeInfo(g); tag(g, e.head.arrow || e.head.open ? 'com-msg' : 'com-link'); } });
      own(svg, ':scope > path.dg-ln').forEach((p) => tagPath(p, 'com-link'));   /* a self link drawn by hand */
    },
    class(svg) {
      own(svg, '.dg-class').forEach((c) => tag(c, /«interface»/.test(txt(c)) ? 'cls-interface' : c.querySelector('text.dg-i:not(.dg-m)') ? 'cls-abstract' : 'cls-class'));
      own(svg, '.dg-node').forEach((n) => { if (!n.closest('.dg-class')) tag(n, /«interface»/.test(txt(n)) ? 'cls-interface' : 'cls-class'); });
      const edges = own(svg, '.dg-edge'), dOf = (g) => { const m = g.querySelector(':scope > path.dg-ln'); return m ? m.getAttribute('d') || '' : ''; };
      edges.forEach((g) => {
        const e = edgeInfo(g), h = e.head, main = g.querySelector(':scope > path.dg-ln');
        const plain = !(h.tri || h.dia || h.odia || h.open || h.arrow);
        if (plain && main && main.classList.contains('dg-acc')) return;   /* a pointer to a label (“class name”, “attributes” …), not a relationship */
        if (plain) {   /* the second branch of a generalization / realization tree joins the first one's line */
          const end = (dOf(g).match(/([\d.]+ [\d.]+)\s*$/) || [])[1];
          const tree = end && edges.find((o) => o !== g && edgeInfo(o).head.tri && dOf(o).indexOf('L' + end) >= 0);
          if (tree) return tag(g, edgeInfo(tree).dash ? 'cls-real' : 'cls-gen');
        }
        tag(g, h.tri ? (e.dash ? 'cls-real' : 'cls-gen') : h.dia ? 'cls-comp' : h.odia ? 'cls-agg' : (h.open || h.arrow) ? (e.dash ? 'cls-dep' : 'cls-dassoc') : 'cls-assoc');
      });
      own(svg, 'text').forEach((t) => { if (!t.closest('.dg-class, .dg-node, [data-ntip]') && /^(\d+|\*|\d+\.\.(\d+|\*))$/.test(txt(t))) tag(t, 'cls-mult'); });
    },
    state(svg) {
      own(svg, ':scope > circle.dg-solid').forEach((c) => tag(c, 'st-initial'));
      own(svg, ':scope > g').forEach((g) => { if (g.querySelectorAll(':scope > circle').length === 2 && !g.classList.length) tag(g, 'st-final'); });
      own(svg, '.dg-node').forEach((n) => tag(n, 'st-state'));
      own(svg, '.dg-edge').forEach((g) => tag(g, 'st-trans'));
    },
    erd(svg) {
      own(svg, '.dg-node').forEach((n) => tag(n, 'erd-entity'));
      own(svg, ':scope > text').forEach((t) => {
        const s = txt(t);
        if (/^PK /.test(s)) tag(t, 'erd-pk'); else if (/^FK /.test(s)) tag(t, 'erd-fk');
        else if (s.length < 32 && /:|many/.test(s)) tag(t, 'erd-card');
      });
      own(svg, '.dg-edge').forEach((g) => { const m = g.querySelector(':scope > path.dg-ln'); tag(g, m && m.classList.contains('dg-thin') ? 'erd-crow' : 'erd-rel'); });
    },
    c4(svg) {
      const f = svg.closest('figure[data-fig]'), id = f ? f.getAttribute('data-fig') : '';
      own(svg, '.dg-actor').forEach((a) => tag(a, 'c4-person'));
      own(svg, '.dg-node').forEach((n) => {
        const r = n.querySelector(':scope > rect'), s = txt(n);
        if (r && r.classList.contains('dg-dash')) return tag(n, 'c4-boundary');
        if (/\[software system\]/.test(s)) return tag(n, 'c4-system');
        if (/external system|provider/i.test(s)) return tag(n, 'c4-external');
        tag(n, id === 'c4-component' ? 'c4-component' : id === 'c4-container' ? 'c4-container' : 'c4-system');
      });
      own(svg, ':scope > text.dg-b').forEach((t) => tag(t, 'c4-boundary'));
      own(svg, '.dg-edge').forEach((g) => tag(g, 'c4-rel'));
    }
  };

  function prepare(svg) {
    if (!svg || svg.hasAttribute('data-nk')) return;
    const k = kindOf(svg);
    svg.setAttribute('data-nk', k || '-');
    if (k && RULES[k]) try { RULES[k](svg); } catch (e) { if (window.console) console.error(e); }
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function html(key) {
    const n = N[key]; if (!n) return '';
    const bn = document.documentElement.getAttribute('data-lang') === 'bn';
    return '<b class="dg-tip-n">' + esc(bn ? n[2] : n[0]) + '</b>' + esc(bn ? n[3] : n[1]);
  }
  return { prepare, html, N };
})();

/* ---------- sequence diagram builder ----------
   spec = { w, top, parts:[{id, label, actor, x}], items:[ ... ] }
   item kinds: {m:[from, to, label, type]} type = sync|reply|async|self|create|destroy|found|lost,
               {frag:'alt'|'opt'|'loop', guard, x1, x2}, {els:'[guard]'}, {end:true}, {gap:n}, {note:[x, text]}
   upto: messages numbered above 'upto' are drawn faint (used by the step-through demo). */
function seqDiagram(spec, upto, label) {
  const k = [], parts = {}, top = spec.top || 14, headH = spec.headH || 40;
  spec.parts.forEach((p) => { parts[p.id] = p; });
  let y = top + headH + (spec.firstGap || 26);
  const used = {}, msgs = [], frags = [], stack = [];
  let n = 0;
  spec.items.forEach((it) => {
    if (it.gap) { y += it.gap; return; }
    if (it.frag) { const f = { type: it.frag, guard: it.guard, x1: it.x1, x2: it.x2, y1: y - 8, els: [], step: n + 1 }; stack.push(f); frags.push(f); y += 28; return; }
    if (it.els) { const f = stack[stack.length - 1]; f.els.push({ y: y - 4, guard: it.els }); y += 26; return; }
    if (it.end) { const f = stack.pop(); f.y2 = y - 6; y += 16; return; }
    if (it.note) { msgs.push({ note: it.note, y }); y += it.noteH || 36; return; }
    n++;
    const [a, b, text, type] = it.m;
    const m = { a, b, text, type: type || 'sync', y, n };
    msgs.push(m);
    [a, b].forEach((id) => { if (!parts[id]) return; used[id] = used[id] || { first: y, last: y }; used[id].first = Math.min(used[id].first, y); used[id].last = Math.max(used[id].last, y); });
    y += m.type === 'self' ? 44 : 36;
  });
  const bottom = y + 8, H = bottom + 14;
  const faint = (s) => (upto != null && s > upto ? ' dg-future' : '') + (upto != null && s === upto ? ' dg-hl' : '');
  const fragTop = [];   /* fragment labels are drawn last, so lifelines and activations never cover them */
  frags.forEach((f) => {
    k.push(sv('g', { class: 'dg-frag' + faint(f.step) },
      sv('rect', { x: f.x1, y: f.y1, width: f.x2 - f.x1, height: f.y2 - f.y1, class: 'dg-fragbox' }),
      f.els.map((e) => sv('path', { d: `M${f.x1} ${e.y} H${f.x2}`, class: 'dg-ln dg-dash' }))));
    fragTop.push(sv('g', { class: 'dg-frag' + faint(f.step) },
      sv('path', { d: `M${f.x1} ${f.y1} V${f.y1 + 20} H${f.x1 + 44} L${f.x1 + 52} ${f.y1 + 12} V${f.y1} Z`, class: 'dg-fragtab' }),
      sv('path', { d: `M${f.x1} ${f.y1 + 20} H${f.x1 + 44} L${f.x1 + 52} ${f.y1 + 12} V${f.y1}`, class: 'dg-ln' }),
      D.T(f.x1 + 22, f.y1 + 10, f.type, 'dg-t'),
      D.T(f.x1 + 60, f.y1 + 10, f.guard, 'dg-s dg-guard', 'start'),
      f.els.map((e) => D.T(f.x1 + 10, e.y + 11, e.guard, 'dg-s dg-guard', 'start'))));
  });
  spec.parts.forEach((p) => {
    const x = p.x;
    if (p.actor) k.push(D.actor(x, top - 6, null), D.T(x, top + headH + 18 - 6, p.label, 'dg-t'));
    else k.push(D.rect(x - (p.w || 110) / 2, top, p.w || 110, headH - 6, p.label, { cls: 'dg-fill1', rx: 3, tcls: 'dg-t dg-u' }));
    const lTop = p.actor ? top + headH + 30 : top + headH - 6;
    k.push(sv('path', { d: `M${x} ${lTop} V${bottom}`, class: 'dg-ln dg-dash dg-life' }));
    const u = used[p.id];
    if (u && !p.noAct) k.push(sv('rect', { x: x - 5, y: Math.min(u.first, lTop + 4) - (p.actor ? 0 : 6), width: 10, height: (u.last - Math.min(u.first, lTop + 4)) + 14, class: 'dg-box dg-act' }));
  });
  msgs.forEach((m) => {
    if (m.note) { k.push(D.rect(m.note[0], m.y - 12, m.note[2] || 200, 28, m.note[1], { cls: 'dg-fill2', rx: 2, tcls: 'dg-s' })); return; }
    const A = parts[m.a], B = parts[m.b];
    const cls = faint(m.n);
    const lbl = (spec.numbered === false ? '' : m.n + ': ') + m.text;
    if (m.type === 'self') {
      const x = A.x + 5;
      k.push(sv('g', { class: 'dg-msg' + cls }, D.line([[x, m.y - 6], [x + 34, m.y - 6], [x + 34, m.y + 14], [x + 1, m.y + 14]], { end: 'arrow' }), D.T(x + 42, m.y + 4, lbl, 'dg-s dg-mlbl', 'start')));
      return;
    }
    if (m.type === 'found' || m.type === 'lost') {
      const tx = (m.type === 'found' ? B.x : A.x), dir = m.type === 'found' ? 1 : -1;
      const x1 = m.type === 'found' ? tx - 150 : tx + 5, x2 = m.type === 'found' ? tx - 5 : tx + 150;
      k.push(sv('g', { class: 'dg-msg' + cls }, D.line([[x1, m.y], [x2, m.y]], { end: 'arrow', start: m.type === 'found' ? 'dot' : null }),
        m.type === 'lost' ? sv('circle', { cx: x2 + 6, cy: m.y, r: 6, class: 'dg-solid' }) : null,
        D.T((x1 + x2) / 2, m.y - 11, lbl, 'dg-s dg-mlbl')));
      return void dir;
    }
    const dir = B.x > A.x ? 1 : -1;
    let x1 = A.x + 5 * dir, x2 = B.x - 5 * dir;
    if (m.type === 'create') x2 = B.x - dir * ((B.w || 110) / 2);
    const o = { end: m.type === 'reply' || m.type === 'async' || m.type === 'create' ? 'open' : 'arrow', dash: m.type === 'reply' || m.type === 'create' };
    const g = sv('g', { class: 'dg-msg' + cls }, D.line([[x1, m.y], [x2, m.y]], o), D.T((x1 + x2) / 2, m.y - 11, lbl, 'dg-s dg-mlbl'));
    if (m.type === 'destroy') g.append(D.head('x', [B.x, m.y + 16], [1, 0], ''));
    k.push(g);
  });
  k.push(...fragTop);
  return D.svg(spec.w, spec.h || H, label || 'Sequence diagram', k, { scale: spec.scale || 1.2, min: spec.min });
}
