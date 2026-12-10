/* ===================== art.js : one decorative illustration per topic (Design Project II) ===================== */
/* <span class="topic-art" data-art="3" aria-hidden="true"></span>; colours come from the theme, so the drawings follow light and dark mode. */
const TOPIC_ART = (() => {
  const bg = '<circle cx="200" cy="165" r="142" class="ta-bg"/>';
  const head = (id) => `<defs><marker id="ta${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ta-fill-ink"/></marker></defs>`;
  const arrow = (id) => `marker-end="url(#ta${id})"`;
  return {
    0: `${bg}<rect x="110" y="70" width="180" height="190" rx="14" class="ta-card"/><rect x="160" y="56" width="80" height="28" rx="8" class="ta-ac"/>
      <rect x="136" y="110" width="128" height="18" rx="5" class="ta-soft1"/><rect x="136" y="140" width="96" height="18" rx="5" class="ta-faint"/><rect x="136" y="170" width="112" height="18" rx="5" class="ta-faint"/>
      <circle cx="252" cy="222" r="26" class="ta-acc"/><path d="M240,222 l9,9 l16,-18" class="ta-check"/><text x="200" y="292" class="ta-s">CampusCare, built</text>`,
    1: `${bg}<rect x="110" y="62" width="180" height="44" rx="8" class="ta-soft1"/><text x="200" y="90" class="ta-s">Vue app</text>
      <rect x="110" y="128" width="180" height="44" rx="8" class="ta-ac"/><text x="200" y="156" class="ta-s ta-on-ac">REST API</text>
      <rect x="110" y="194" width="180" height="44" rx="8" class="ta-soft2"/><text x="200" y="222" class="ta-s">PostgreSQL</text>
      <path d="M200,106 V128 M200,172 V194" class="ta-line"/><rect x="306" y="128" width="54" height="44" rx="8" class="ta-faint"/><path d="M290,150 H306" class="ta-line-thin"/>`,
    2: `${bg}<path d="M70,200 H330" class="ta-line"/><path d="M130,200 C150,200 160,130 190,130 H270 C300,130 300,200 320,200" class="ta-line-acc"/>
      <circle cx="90" cy="200" r="12" class="ta-ac"/><circle cx="130" cy="200" r="12" class="ta-ac"/><circle cx="320" cy="200" r="14" class="ta-ac"/>
      <circle cx="200" cy="130" r="12" class="ta-acc"/><circle cx="250" cy="130" r="12" class="ta-acc"/><text x="200" y="104" class="ta-s">feature/booking</text><text x="94" y="236" class="ta-s">main</text><text x="320" y="236" class="ta-s">merge</text>`,
    3: `${bg}<rect x="90" y="80" width="56" height="56" rx="10" class="ta-ac"/><rect x="156" y="80" width="56" height="56" rx="10" class="ta-soft1"/><rect x="222" y="80" width="56" height="56" rx="10" class="ta-acc"/><rect x="288" y="80" width="24" height="56" rx="6" class="ta-faint"/>
      <rect x="110" y="170" width="180" height="46" rx="12" class="ta-ac"/><text x="200" y="199" class="ta-s ta-on-ac">bg-primary-600</text><text x="200" y="256" class="ta-m">px-4 py-2 rounded-lg</text>`,
    4: `${bg}<rect x="160" y="62" width="80" height="40" rx="8" class="ta-ac"/><text x="200" y="88" class="ta-s ta-on-ac">App</text>
      <path d="M200,102 L130,150 M200,102 L270,150" class="ta-line"/><rect x="90" y="150" width="80" height="40" rx="8" class="ta-soft1"/><rect x="230" y="150" width="80" height="40" rx="8" class="ta-soft1"/>
      <path d="M130,190 L130,224" class="ta-line"/><rect x="90" y="224" width="80" height="36" rx="8" class="ta-acc"/><text x="200" y="288" class="ta-m">{{ count }}</text>`,
    5: `${bg}${head(5)}<rect x="80" y="80" width="110" height="150" rx="12" class="ta-card"/><text x="135" y="110" class="ta-s">/book/1</text><rect x="98" y="128" width="74" height="16" rx="4" class="ta-faint"/><rect x="98" y="154" width="54" height="16" rx="4" class="ta-faint"/>
      <ellipse cx="290" cy="150" rx="62" ry="44" class="ta-ac"/><text x="290" y="156" class="ta-s ta-on-ac">store</text><path d="M190,150 H226" class="ta-line" ${arrow(5)}/><path d="M228,176 C210,200 200,210 190,212" class="ta-dash" ${arrow(5)}/>`,
    6: `${bg}<ellipse cx="200" cy="92" rx="90" ry="24" class="ta-ac"/><path d="M110,92 V222 A90,24 0 0 0 290,222 V92" class="ta-soft1"/><ellipse cx="200" cy="92" rx="90" ry="24" class="ta-ac"/>
      <path d="M110,140 A90,24 0 0 0 290,140 M110,184 A90,24 0 0 0 290,184" class="ta-line-thin"/><text x="200" y="98" class="ta-s ta-on-ac">PostgreSQL</text><text x="200" y="282" class="ta-m">Slot.objects.filter(…)</text>`,
    7: `${bg}${head(7)}<rect x="70" y="100" width="110" height="120" rx="12" class="ta-card"/><text x="125" y="134" class="ta-m">GET</text><text x="125" y="164" class="ta-m">/doctors</text>
      <rect x="220" y="100" width="110" height="120" rx="12" class="ta-soft1"/><text x="275" y="134" class="ta-m">200 OK</text><text x="275" y="166" class="ta-m">{ … }</text>
      <path d="M180,140 H216" class="ta-line" ${arrow(7)}/><path d="M220,182 H184" class="ta-line" ${arrow(7)}/>`,
    8: `${bg}${head(8)}<path d="M120,200 a40,40 0 0 1 8,-78 a56,56 0 0 1 106,-12 a44,44 0 0 1 50,88 z" class="ta-soft1"/>
      <rect x="140" y="226" width="120" height="40" rx="8" class="ta-ac"/><text x="200" y="252" class="ta-s ta-on-ac">staging</text><path d="M200,226 V180" class="ta-line" ${arrow(8)}/><circle cx="276" cy="120" r="14" class="ta-acc"/>`,
  };
})();

(function mountTopicArt() {
  document.querySelectorAll('[data-art]').forEach((el) => {
    const art = TOPIC_ART[el.getAttribute('data-art')];
    if (art) el.innerHTML = `<svg viewBox="0 0 400 320" class="ta-svg" focusable="false">${art}</svg>`;
  });
})();
