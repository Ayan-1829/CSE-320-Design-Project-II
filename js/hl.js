/* ===================== hl.js : syntax colours for the code on the Design Project II and III sites ===================== */
/* <pre class="code py|js|vue|html|css|sql|yaml|docker|bash|json|http|plain"> — one class picks the language.
   Lines become <span class="cl"> with a number <span class="cn">; tokens use the shared tk-* colours.
   data-mark="3,5" highlights lines; class "nonum" hides the numbers. */
const HL = (() => {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const KW = {
    py: 'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield self',
    js: 'async await break case catch class const continue default delete do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield',
    sql: 'select from where and or not insert into values update set delete create table primary key foreign references unique index on join left right inner outer group by order having limit offset as null default check constraint alter add drop distinct count sum avg min max begin commit rollback serial integer int varchar text timestamp boolean date cascade policy enable row level security using for to grant',
    yaml: 'true false null yes no on',
    docker: 'FROM RUN CMD COPY ADD WORKDIR ENV EXPOSE ENTRYPOINT ARG USER VOLUME HEALTHCHECK LABEL AS',
    bash: 'git docker npm npx pip python cd ls cat echo export curl newman pytest sudo mkdir rm cp mv source if then fi for do done in exit',
    http: 'GET POST PUT PATCH DELETE HTTP'
  };
  const sets = {}; Object.keys(KW).forEach((k) => { sets[k] = new Set(KW[k].split(' ')); });
  const lang = (pre) => ['py', 'js', 'vue', 'html', 'css', 'sql', 'yaml', 'docker', 'bash', 'json', 'http', 'plain'].find((c) => pre.classList.contains(c)) || 'plain';
  const wrap = (cls, s) => `<span class="${cls}">${esc(s)}</span>`;
  function words(s, set, ci) {
    /* identifiers, numbers and the rest of a code fragment that is not a string or comment */
    return s.replace(/[A-Za-z_][\w$]*|\d+(?:\.\d+)?|[^A-Za-z_\d]+/g, (w, off, str) => {
      if (/^\d/.test(w)) return wrap('tk-num', w);
      if (/^[A-Za-z_]/.test(w)) {
        if (set && set.has(ci ? w.toLowerCase() : w)) return wrap('tk-kw', w);
        if (/^\s*\(/.test(str.slice(off + w.length))) return wrap('tk-fn', w);
        if (/^[A-Z][a-z]+[A-Z]?\w*$/.test(w) && w.length > 1) return wrap('tk-ty', w);
        return esc(w);
      }
      return esc(w);
    });
  }
  function codeLine(l, lg) {
    const comment = lg === 'py' || lg === 'yaml' || lg === 'docker' || lg === 'bash' ? /#.*$/ : lg === 'sql' ? /--.*$/ : lg === 'js' ? /\/\/.*$/ : null;
    let out = '', rest = l;
    const strRe = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/;
    while (rest.length) {
      const sm = strRe.exec(rest), cm = comment ? comment.exec(rest) : null;
      const si = sm ? sm.index : Infinity, ci = cm ? cm.index : Infinity;
      if (si === Infinity && ci === Infinity) { out += words(rest, sets[lg === 'vue' ? 'js' : lg], lg === 'sql'); break; }
      if (ci < si) { out += words(rest.slice(0, ci), sets[lg], lg === 'sql') + wrap('tk-com', rest.slice(ci)); break; }
      out += words(rest.slice(0, si), sets[lg === 'vue' ? 'js' : lg], lg === 'sql') + wrap('tk-str', sm[0]);
      rest = rest.slice(si + sm[0].length);
    }
    return out;
  }
  function yamlLine(l) {
    const m = /^(\s*-?\s*)([\w.$/-]+)(:)(.*)$/.exec(l);
    if (m && !/^\s*#/.test(l)) return esc(m[1]) + wrap('tk-fn', m[2]) + esc(m[3]) + codeLine(m[4], 'yaml');
    return codeLine(l, 'yaml');
  }
  function htmlLine(l) {
    /* tags, attributes (including Vue's v-*, :prop and @event) and {{ moustaches }} */
    return l.replace(/(<!--.*?-->)|(<\/?)([\w-]+)((?:\s+[^\s=>]+(?:="[^"]*")?)*)(\s*\/?>)?|(\{\{.*?\}\})|([^<{]+|[<{])/g, (all, com, open, tag, attrs, close, mus, text) => {
      if (com) return wrap('tk-com', com);
      if (open) {
        const a = (attrs || '').replace(/(\s+)([^\s=>]+)(?:(=)("[^"]*"))?/g, (x, sp, name, eq, val) => esc(sp) + wrap(/^(v-|:|@|#)/.test(name) ? 'tk-kw' : 'tk-an', name) + (eq ? esc(eq) + wrap('tk-str', val) : ''));
        return esc(open) + wrap('tk-ty', tag) + a + esc(close || '');
      }
      if (mus) return wrap('tk-lit', mus);
      return esc(text);
    });
  }
  function cssLine(l) {
    return l.replace(/(\/\*.*?\*\/)|([.#@]?[\w-]+)(\s*:)(?!\s*[\w-]+\s*\{)|(@[\w-]+)|("[^"]*"|'[^']*')|(#[0-9a-fA-F]{3,8}\b|\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|s|ms)?)|([^"'#\d/@]+|.)/g, (all, com, prop, colon, at, str, num, other) => {
      if (com) return wrap('tk-com', com);
      if (prop) return wrap('tk-fn', prop) + esc(colon);
      if (at) return wrap('tk-kw', at);
      if (str) return wrap('tk-str', str);
      if (num) return wrap('tk-num', num);
      return esc(other || all);
    });
  }
  function jsonLine(l) {
    return l.replace(/("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?)|(true|false|null)|([^"\d\-tfn]+|.)/g, (all, s, colon, n, lit, other) =>
      s ? wrap(colon ? 'tk-fn' : 'tk-str', s) + (colon ? esc(colon) : '') : n ? wrap('tk-num', n) : lit ? wrap('tk-kw', lit) : esc(other || all));
  }
  function httpLine(l, i) {
    if (i === 0) return l.replace(/^(\w+)(\s+)(\S+)(.*)$/, (a, m, sp, path, rest) => wrap('tk-kw', m) + esc(sp) + wrap('tk-str', path) + esc(rest)) || esc(l);
    const m = /^([\w-]+)(:)(.*)$/.exec(l);
    if (m) return wrap('tk-fn', m[1]) + esc(m[2]) + esc(m[3]);
    return /^\s*[{["]/.test(l) ? jsonLine(l) : esc(l);
  }
  function lineHtml(l, lg, i, state) {
    if (lg === 'plain') return esc(l);
    if (lg === 'yaml') return yamlLine(l);
    if (lg === 'json') return jsonLine(l);
    if (lg === 'http') return httpLine(l, i);
    if (lg === 'css') return cssLine(l);
    if (lg === 'html') return htmlLine(l);
    if (lg === 'vue') {
      /* a single-file component: <template> is HTML, <script> is JavaScript, <style> is CSS */
      const t = l.trim();
      if (/^<template/.test(t)) state.part = 'html'; else if (/^<script/.test(t)) { state.part = 'js'; return htmlLine(l); } else if (/^<style/.test(t)) { state.part = 'css'; return htmlLine(l); }
      if (/^<\/(script|style|template)>/.test(t)) { const p = state.part; state.part = 'html'; return p === 'html' ? htmlLine(l) : htmlLine(l); }
      return state.part === 'js' ? codeLine(l, 'js') : state.part === 'css' ? cssLine(l) : htmlLine(l);
    }
    return codeLine(l, lg);
  }
  function render(pre) {
    const lg = lang(pre), nonum = pre.classList.contains('nonum');
    const src = pre.textContent.replace(/^\n/, '').replace(/\s+$/, '');
    const marks = (pre.getAttribute('data-mark') || '').split(',').map(Number), st = +pre.getAttribute('data-start') || 1, state = { part: 'html' };
    pre.innerHTML = src.split('\n').map((l, i) => '<span class="cl' + (marks.includes(i + st) ? ' mk' : '') + '">' + (nonum ? '' : '<span class="cn">' + (i + st) + '</span>') + (lineHtml(l, lg, i, state) || ' ') + '</span>').join('');
    pre.setAttribute('data-hl', '1');
  }
  return { render, esc };
})();
