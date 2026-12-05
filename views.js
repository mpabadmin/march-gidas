'use strict';
const W_LIST = [50, 60, 70, 80, 90, 100, 120];
const tabBtn = (lb, r, on, rep) => `<button class="${on ? 'on' : ''}" data-act="go"${rep ? ' data-rep="1"' : ''} data-r="${r}">${esc(lb)}</button>`;
const ul = a => '<ul>' + a.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
const drugById = id => (E.vaistai || []).find(x => x.id === id);
const skillById = id => (E.igudziai || []).find(x => String(x.id) === String(id));
const fazeById = id => (E.fazes || []).find(x => x.id === id);
const ratings = () => LS.get('mg-ivert', {});
const progBar = (n, tot) => `<div class="prog"><i style="width:${tot ? Math.round(n / tot * 100) : 0}%"></i></div>`;
// Paciento svoris: wNow() – nurodytas (0 – nenurodytas), wCalc() – skaičiavimui (nenurodžius – 80 kg)
const wNow = () => { const w = +LS.get('mg-svoris', 0); return w > 0 ? w : 0; };
const wCalc = () => wNow() || 80;
const wChips = w => '<div class="chips" role="group" aria-label="Paciento svoris">' + W_LIST.map(x => `<button class="${x === w ? 'on' : ''}" data-act="w" data-w="${x}" aria-pressed="${x === w}">${x}</button>`).join('') + '</div>' +
  (w ? '' : '<p class="muted mt0">Svoris nenurodytas – dozės skaičiuojamos 80 kg (numatytas).</p>');
const rateBadge = (R, id) => R[id] ? `<span class="tag ${R[id] >= 3 ? 'grn' : 'amb'}">${R[id]} / 4</span>` : '';
const listDone = id => {
  const L = (E.sarasai || {})[id]; if (!L) return [0, 0];
  const d = ckAll()[id] || []; let n = 0, t = 0;
  (L.items || []).forEach((it, i) => { if (it.h || !ok(it.g)) return; t++; if (d.indexOf(i) >= 0) n++; });
  return [n, t];
};
const listRow = id => {
  const L = (E.sarasai || {})[id]; if (!L) return '';
  const [n, t] = listDone(id);
  return row(listRoute(id), L.title, '', n ? `<span class="tag ${n === t ? 'grn' : 'amb'}">${n} / ${t}</span>` : '');
};
function doseShort(v, w) {
  const d = (v.dozes || [])[0]; if (!d) return v.klase || '';
  return d.k + ': ' + (d.c ? calc(d.c, w) + ' (' + w + ' kg)' + (d.c.alt ? ' · ' + d.c.alt : '') : d.d);
}
function tocHtml(html) {
  const hs = []; let i = 0;
  const out = html.replace(/<h3>([\s\S]*?)<\/h3>/g, (m, t) => { const id = 'h' + (i++); hs.push([id, strip(t)]); return `<h3 id="${id}">${t}</h3>`; });
  if (hs.length < 3) return html;
  return '<div class="toc">' + hs.map(([id, t]) => `<button data-act="toc" data-t="${id}">${esc(t)}</button>`).join('') + '</div>' + out;
}
const videos = a => (a || []).length ? '<h2>Vaizdo įrašai</h2>' + a.map(videoHtml).join('') : '';
const brand = () => '<div class="brand"><img class="lg-d" src="img/badge-balt.png" alt="LŠS Vilniaus 1040 medicinos šaulių kuopa"><img class="lg-l" src="img/badge-juod.png" alt="LŠS Vilniaus 1040 medicinos šaulių kuopa"><span><b>March gidas</b> · TCCC 2026</span><button class="ghelp" data-g="open" aria-label="Kaip naudotis"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z"/><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.3-2.5 3.8"/><path d="M12 17h.01"/></svg><span>Kaip naudotis</span></button></div>';
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
// Plytelių piktogramos ir plytelė: paantraštė rodoma tik kai yra būsena (užpildyta, skaičiai) – be pasikartojančių aprašymų
const ic = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO = {
  scan: ic('<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M8 9h8M8 12h8M8 15h5"/>'),
  mist: ic('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="11" r="2"/><path d="M6 16c.6-1.4 1.5-2 2.5-2s1.9.6 2.5 2M14 10h4M14 14h3"/>'),
  sitrep: ic('<path d="M9 3h6v3H9z"/><path d="M8 4.5H6a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5.5a1 1 0 0 0-1-1h-2M9 11h6M9 15h4"/>'),
  contrep: ic('<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>'),
  salute: ic('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  gks: ic('<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8M9 9.5h.01M15 9.5h.01"/>'),
  mascal: ic('<circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="7" r="2.5"/><path d="M3 20c0-3 2-5 4-5s4 2 4 5M13 20c0-3 2-5 4-5s4 2 4 5"/>'),
  vz: ic('<path d="M10.5 4.5a5 5 0 0 1 7 7l-6 6a5 5 0 0 1-7-7z"/><path d="M8 8l8 8"/>'),
  burn: ic('<path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z"/>'),
  drop: ic('<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>'),
  bag: ic('<path d="M7 3h10v9a5 5 0 0 1-10 0z"/><path d="M7 7h10M12 17v4"/>'),
  syr: ic('<path d="M14 4l6 6M17 7l-9 9-3.5 1 1-3.5 9-9M4 20l1.5-1.5M10 9l2 2M8 11l2 2"/>'),
  scen: ic('<path d="M8 5v14l11-7z"/>'),
  cards: ic('<rect x="3" y="7" width="13" height="13" rx="2"/><path d="M8 4h11a2 2 0 0 1 2 2v11"/>'),
  exam: ic('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>'),
  eval: ic('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4M9 12l2 2 4-4"/>')
};
// Nukentėjusiojo kortelė (DD1380) ir popierinės kortelės nuskaitymas – atskiros plytelės
const cardTile = (href, cls) => { const st = stOf(() => MC); return tile(href, ICO.mist, 'Nukentėju\u00adsiojo kortelė', 'DD1380' + (st ? ' · ' + st : ''), 'Nukentėjusiojo kortelė DD1380', cls || 'wr'); };
const scanTile = cls => tile('#/skenuoti', ICO.scan, 'Nuskaityti kortelę', 'popierinė DD1380', 'Nuskaityti popierinę kortelę DD1380', cls || 'wr');
const tile = (href, ti, b, sm, lb, cls) => `<a class="tool${cls ? ' ' + cls : ''}" href="${href}" aria-label="${esc((lb || b) + (sm ? ': ' + sm : ''))}"><span class="ti">${ti}</span><b>${esc(b)}</b>${sm ? '<small>' + esc(sm) + '</small>' : ''}</a>`;
const stOf = m => { try { return m().status(); } catch (e) { return ''; } }; // tools.js gali būti neįkeltas
const installRow = () => installed() ? '' : row('#/idiegimas', 'Įdiegti programėlę', 'Veikia be interneto');

const GRUPES = [['K', 'Principai, apžiūra, ištraukimas'], ['M', 'M – masyvus kraujavimas'], ['A', 'A – kvėpavimo takai'], ['R', 'R – kvėpavimas'], ['C', 'C – kraujotaka ir šokas'], ['H', 'H – hipotermija, galva, akys'], ['P', 'P · A – skausmas ir antibiotikai'], ['W', 'W · S – žaizdos, nudegimai, įtvėrimas'], ['E', 'Evakuacija (MEDEVAC)']];
const grupesPav = g => (GRUPES.find(x => x[0] === g) || ['', ''])[1];
const skillOrder = () => GRUPES.reduce((a, [g]) => a.concat((E.igudziai || []).filter(s => s.grupe === g)), []);
const figHtml = f => `<figure class="fig"><a href="${esc(f.src)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(f.src)}" alt="${esc(f.cap)}" onerror="this.closest('figure').classList.add('noimg')"></a><figcaption>${esc(f.cap)}<small>Iliustracija: Joint Trauma System (Deployed Medicine)${f.orig ? ` · <a href="${esc(f.orig)}" target="_blank" rel="noopener">tccc.org.ua</a>` : ''}</small></figcaption></figure>`;
// „#14“, „#5–#7“ įgūdžių tekstuose – nuorodos į įgūdžius (jei įgūdis yra ir matomas)
const skRefs = t => esc(t).replace(/#(\d{1,2})(?![\d])/g, (m, n) => { const k = skillById(+n); return k && ok(k.lygis) ? `<a href="#/igudis/${n}">#${n}</a>` : m; });
// Susiję įrankiai įgūdžio puslapyje
const SKILL_TOOLS = {
  31: [['#/mist', 'Nukentėjusiojo kortelė (DD1380)', 'Kūno schema, požymiai, gydymas – užpildykite ir perskaitykite']], 32: [['#/9line', '9-Line MEDEVAC forma', 'Užpildykite ir perskaitykite per radiją'], ['#/mist', 'Nukentėjusiojo kortelė (DD1380)', 'Kūno schema, požymiai, gydymas']],
  34: [['#/mist', 'Nukentėjusiojo kortelė (DD1380)', 'Perduokite perskaitydami kortelę']], 36: [['#/tst', '10s triažas', 'Ten Second Triage – masinei nelaimei']]
};
// Įrankiai (tools.js): būsena rodoma po pavadinimu
const toolRows = () => typeof MC === 'undefined' ? '' :
  row('#/9line', '9-Line MEDEVAC', NL.status()) + row('#/mist', 'Nukentėjusiojo kortelė (DD1380)', MC.status()) + row('#/tst', '10s triažas', TS.status()) + row('#/sitrep', 'SITREP – padėties pranešimas', SR.status()) + row('#/scenarijai', 'Treniruočių scenarijai', SC.status()) +
  row('#/vertinimas', 'CLS vertinimo lapas', VL.status()) + row('#/korteles', 'Dozių kortelės', FC.status());
const lvTag = s => s.lygis && s.lygis !== 'CLS' ? tag(s.lygis) : '<span class="tag grn">CLS</span>';

const V = {
  // v31: viena pradžia – tik piktogramos (fazės, MEDEVAC). Sąrašai, vaistai, nustatymai – apatinėje juostoje ir antraštėje.
  home() {
    // v37: lygio pasirinkimas – po MEDEVAC plytelėmis (9-Line / SITREP matomi be slinkimo; numatytas lygis CLS ir taip galioja)
    return brand() + disclaimer() + REM.banners() +
      '<h2>Fazė</h2>' + V.phaseTiles() +
      '<h2>MEDEVAC</h2>' + V.toolTiles() + lvStrip();
  },

  phaseTiles() {
    const PI = {
      CUF: ['<path d="M12 5a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM12 1v5M12 18v5M1 12h5M18 12h5"/>', 'Apšaudymo metu'],
      TFC: ['<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>', 'MARCH PAWS'],
      TACEVAC: ['<path d="M3 4h18M12 4v4M6 12a6 4 0 0 1 6-4h3a4 4 0 0 1 4 4v1a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM8 19h12M10 15v4M16 15v4M3 10l3 2"/>', 'Evakuacija']
    };
    return '<div class="phases">' + (E.fazes || []).map(f => { const x = PI[f.id] || ['', f.sub];
      return `<a class="phase big ${f.cls}" href="#/f/${f.id}" aria-label="${esc(f.id + ' – ' + f.pav)}"><svg class="pi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x[0]}</svg><b>${esc(f.id)}</b><span>${esc(x[1])}</span></a>`; }).join('') + '</div>';
  },

  toolTiles() {
    return '<div class="tools">' +
      tile('#/tst', '10s', '10s triažas', stOf(() => TS)) + cardTile('#/pacientas?t=kortele') + scanTile() + tile('#/gks', ICO.gks, 'GKS', stOf(() => GK), 'GKS skaičiuoklė') +
      tile('#/9line', '9', '9-Line', stOf(() => NL), '9-Line MEDEVAC') + tile('#/sitrep', ICO.sitrep, 'SITREP', stOf(() => SR)) +
      tile('#/contrep', ICO.contrep, 'CONTREP', stOf(() => CR), 'CONTREP – kontakto pranešimas') + tile('#/salute', ICO.salute, 'SALUTE', stOf(() => SU), 'SALUTE – priešo stebėjimas') + '</div>';
  },

  // Treniruotė: atsitiktinė situacija, dozių patikra, situacijos pagal fazę, pažanga, temos
  train(q) {
    const S = (E.scenarijai || []).filter(s => s && Array.isArray(s.q) && s.q.length && ok(s.lygis)), f = (q && q.t) || '';
    const B = LS.get(TCFG.pre + 'scen', {}) || {};
    const CL = { CUF: 'fCUF', TFC: 'fTFC', TACEVAC: 'fTAC', 'Rūšiavimas': 'tRUS' };
    const temos = ['CUF', 'TFC', 'TACEVAC', 'Rūšiavimas'].filter(t => S.some(s => s.tema === t)).concat([...new Set(S.map(s => s.tema))].filter(t => t && !CL[t]));
    let due = 0; try { const st = FC.status(), m = st.match(/Laukia kartoti: (\d+)/); due = m ? +m[1] : 0; } catch (e) {}
    let h = '<h1>Treniruotė</h1><div class="trt">' +
      `<button class="tra" data-act="sc-rand"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v16H4zM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/></svg><span><b>Atsitiktinė situacija</b><br><small>${lt(S.length, ['situacija', 'situacijos', 'situacijų'])}</small></span></button>` +
      `<a class="trd" href="#/korteles"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 4.5a5 5 0 0 1 7 7l-6 6a5 5 0 0 1-7-7zM8 8l8 8"/></svg>${due ? '<span class="bdg" aria-label="Laukia kartoti: ' + due + '">' + due + '</span>' : ''}<span><b>Dozių patikra</b><br><small>${esc(stOf(() => FC))}</small></span></a></div>`;
    h += '<div class="trf" role="group" aria-label="Fazė">' + `<a href="#/treniruote" data-act="go" data-rep="1" data-r="#/treniruote" class="${f ? '' : 'on'}" aria-current="${f ? 'false' : 'true'}"><b>Visos</b><small>${S.length}</small></a>` +
      temos.map(t => `<a href="#/treniruote?t=${encodeURIComponent(t)}" data-act="go" data-rep="1" data-r="#/treniruote?t=${encodeURIComponent(t)}" class="${CL[t] || ''}${f === t ? ' on' : ''}" aria-current="${f === t}"><b${t.length > 5 ? ' class="sm"' : ''}>${esc(t === 'Rūšiavimas' ? 'Rūšiav.' : t)}</b><small>${S.filter(s => s.tema === t).length}</small></a>`).join('') + '</div>';
    h += S.filter(s => !f || s.tema === f).map(s => { const b = B[s.id], n = s.q.length;
      return `<a class="scr" href="#/scenarijai/${s.id}"><i class="${CL[s.tema] || ''}"></i><b>${esc(s.pav)}</b>${b != null ? `<span class="tag ${b === n ? 'grn' : 'amb'}">${b} / ${n}</span>` : ''}${lvTag(s)}</a>`; }).join('');
    h += '<h2>Mokymasis</h2>' + row('#/igudziai', 'Mano pažanga', 'Įgūdžių įsivertinimas 1–4') + row('#/temos', 'Temos', 'Medžiaga, įgūdžiai, sąrašai ir vaistai pagal temą');
    return h;
  },

  topicCards() {
    const R = ratings();
    return '<div class="tgrid">' + (E.temos || []).map(t => {
      const ids = (t.igudziai || []).filter(id => { const s = skillById(id); return s && ok(s.lygis); });
      const r = ids.filter(id => R[id]).length;
      return `<a class="tcard" href="#/tema/${t.id}"><span class="tz ${t.cls || ''}">${esc(t.zenklas)}</span><b>${esc(t.pav)}</b><small>${esc(t.sub)}</small>${ids.length ? '<small class="muted">Įgūdžiai: ' + r + ' / ' + ids.length + '</small>' + progBar(r, ids.length) : ''}</a>`;
    }).join('') + '</div>';
  },

  topics() { return '<h1>Temos</h1><p class="muted">Kiekviena tema sujungia mokymosi medžiagą, įgūdžius, kontrolinius sąrašus ir vaistus.</p>' + V.topicCards(); },

  topic(id) {
    const t = (E.temos || []).find(x => x.id === id);
    if (!t) return notFound();
    const P = E.puslapiai || {}, R = ratings();
    const sk = (t.igudziai || []).map(skillById).filter(s => s && ok(s.lygis));
    const r = sk.filter(s => R[s.id]).length;
    let h = `<h1>${esc(t.pav)}</h1><p class="muted">${esc(t.sub)}</p>`;
    const pg = (t.puslapiai || []).filter(x => P[x]);
    if (pg.length) h += '<h2>Mokymosi medžiaga</h2>' + pg.map(x => row('#/p/' + x, P[x].title, P[x].sub)).join('');
    if (sk.length) h += `<h2>Įgūdžiai · įsivertinta ${r} / ${sk.length}</h2>` + progBar(r, sk.length) +
      sk.map(s => row('#/igudis/' + s.id, s.pav, '#' + s.id + ' · ' + s.lygis + ((s.video || []).length ? ' · ▶ ' + s.video.length : ''), rateBadge(R, s.id))).join('');
    const ls = (t.sarasai || []).filter(x => (E.sarasai || {})[x]);
    if (ls.length) h += '<h2>Kontroliniai sąrašai</h2>' + ls.map(listRow).join('');
    const dr = (t.vaistai || []).map(drugById).filter(v => v && ok(v.lygis));
    if (dr.length) h += '<h2>Vaistai</h2>' + dr.map(v => row('#/vaistas/' + v.id, v.name, v.klase, lvTag(v))).join('');
    return h;
  },

  lists() {
    let h = '<h1>Kontroliniai sąrašai</h1><p class="muted">Pagal TCCC fazes. Žymėjimai priklauso dabartiniam sužeistajam; išvalyti – mygtukas „Išvalyti žymėjimus“ sąrašo apačioje.</p>' + row('#/vertinimas', 'CLS vertinimo lapas', VL.status());
    (E.fazes || []).forEach(f => {
      h += `<h2>${esc(f.id)} – ${esc(f.pav)}</h2>` + (f.lists || []).map(listRow).join('');
    });
    return h;
  },

  phase(id, t) {
    const f = fazeById(id);
    if (!f) return notFound();
    t = Math.min(Math.max(0, t | 0), f.lists.length - 1);
    const S = E.sarasai || {}, lid = f.lists[t];
    let h = `<div class="phead ${f.cls}"><b>${esc(f.id)}</b><h1 class="pht" data-title="${esc(f.id + (f.lists.length > 1 ? ' · ' + ((S[lid] || {}).short || '') : '') + ' – ' + f.pav)}">${esc(f.pav)} <small>${esc(f.en)}${f.lists.length > 1 ? ' · ' + esc((S[lid] || {}).short || '') : ''}</small></h1></div>`;
    h += '<div class="tmini-box">' + timersMini() + '</div>';
    if (f.aprasymas) h += `<button class="phib" data-act="ckinfo" aria-expanded="false" aria-controls="ix-f-${esc(f.id)}"><i class="cki" aria-hidden="true">i</i>Apie fazę</button>` + infoTxt(esc(f.aprasymas), 'f-' + f.id);
    if (f.lists.length > 1) h += '<div class="tabs ph">' + f.lists.map((l, i) => {
      const [n, tot] = listDone(l);
      return `<button class="${i === t ? 'on' : ''}${n && n === tot ? ' done' : ''}" data-act="go" data-rep="1" data-r="#/f/${id}?t=${i}" aria-current="${i === t ? 'step' : 'false'}">${esc((S[l] || {}).short || l)}</button>`;
    }).join('') + '</div>';
    if (S[lid] && S[lid].intro) h += '<p class="muted">' + br(S[lid].intro) + '</p>';
    h += renderList(lid);
    if (t < f.lists.length - 1) h += `<button class="row nxt" data-act="go" data-rep="1" data-r="#/f/${id}?t=${t + 1}">Toliau: ${esc(((S[f.lists[t + 1]] || {}).title || '').replace(/^(CUF|TFC|TACEVAC): /, ''))}<span class="ar">›</span></button>`;
    else {
      const i = (E.fazes || []).indexOf(f), nf = (E.fazes || [])[i + 1];
      if (nf) h += `<button class="row nxt" data-act="go" data-r="#/f/${nf.id}">Kita fazė: ${esc(nf.id)} – ${esc(nf.pav)}<span class="ar">›</span></button>`;
    }
    if (id !== 'CUF') h += '<div class="tools sm">' + `<a class="tool" href="#/9line"><span class="ti">9</span><b>9-Line</b></a>` + cardTile('#/mist') + `` + '</div>';
    return h;
  },

  list(id) {
    const L = (E.sarasai || {})[id];
    if (!L) return notFound();
    let h = `<h1>${esc(L.title)}</h1>`;
    if (L.intro) h += '<p class="muted">' + br(L.intro) + '</p>';
    return h + renderList(id);
  },

  drugs() {
    const D = (E.vaistai || []).filter(v => ok(v.lygis)), w = wCalc();
    let h = '<h1>Vaistai</h1><p class="muted">Pagal TCCC 2026 gaires. Žyma CMC – skiria kovos medikas, CPP – kovos paramedikas ar gydytojas. „Ne TCCC 2026“ – tik pagal vieneto SOP.</p>';
    (E.vaistuGrupes || []).forEach(g => {
      const a = D.filter(v => v.grupe === g.id);
      if (!a.length) return;
      h += '<h2>' + esc(g.pav) + '</h2>' + a.map(v => row('#/vaistas/' + v.id, v.name, doseShort(v, w), lvTag(v) + (v.ne26 ? '<span class="tag amb">Ne TCCC 2026</span>' : ''))).join('');
    });
    return h + '<p class="muted">Vaistai skiriami tik pagal kompetenciją, vieneto protokolus ir mediko nurodymus.</p>' + row('#/p/vaistai26', 'TCCC 2026 vaistai trumpai');
  },

  drug(id) {
    const v = drugById(id);
    if (!v) return notFound();
    const w = wCalc();
    const doseHtml = d => `<div class="dose"><div class="lb">${esc(d.k)}${d.c ? ' · ' + esc(d.d) : ''}</div><div class="big">${esc(d.c ? calc(d.c, w) : d.d)}</div>${d.p ? '<div class="lb">' + br(d.p) + '</div>' : ''}</div>`;
    let h = `<h1>${esc(v.name)}</h1><p class="muted">${esc(v.klase || '')}</p>`;
    h += (v.ne26 ? '<span class="tag amb">Ne TCCC 2026</span>' : '<span class="tag grn">TCCC 2026</span>') + (v.lygis === 'CLS' ? '<span class="tag grn">CLS</span>' : tag(v.lygis));
    if (!ok(v.lygis)) h += `<div class="warn">${esc(v.lygis)} lygio vaistas – pasirinktas lygis CLS, todėl jo nėra sąrašuose. <button class="btn sm" data-act="lvl" data-k="CMC">Perjungti į CMC</button></div>`; // v37: kaip įgūdžiuose
    if (v.ind) h += `<p class="ind">${esc(v.ind)}</p>`;
    if ((v.dozes || []).some(d => d.c)) h += '<h2>Paciento svoris, kg</h2>' + wChips(wNow());
    if ((v.dozes || []).length) h += '<h2>Dozė</h2>' + v.dozes.map(doseHtml).join('');
    const iw = v.ispejimai || [];
    if (iw.length) h += '<div class="warn wl"><b>Įspėjimai</b>' + (iw.length > 1 ? ul(iw) : '<div>' + esc(iw[0]) + '</div>') + '</div>';
    let more = '';
    if (v.kontra) more += `<div class="kv"><b>Kontraindikacijos</b><span>${esc(v.kontra)}</span></div>`;
    if (v.pakuote) more += `<div class="kv"><b>Pakuotė</b><span>${br(v.pakuote)}</span></div>`;
    if ((v.pastabos || []).length) more += '<h3>Pastabos</h3>' + ul(v.pastabos);
    if (v.saltinis) more += '<p class="muted" style="margin-top:10px">Šaltiniai: ' + esc(v.saltinis) + '</p>';
    if ((v.nuorodos || []).length) more += v.nuorodos.map(([t, u]) => `<a class="row" href="${esc(u)}" target="_blank" rel="noopener"><div>${esc(t)}</div><span class="ar">↗</span></a>`).join('');
    if (more) h += `<details class="alt"><summary>Kontraindikacijos ir daugiau</summary>${more}</details>`;
    h += V.drugLt(v);
    if ((v.susije || []).length) h += '<h2>Susiję vaistai</h2>' + v.susije.map(s => { const o = drugById(s); return o && ok(o.lygis) ? row('#/vaistas/' + o.id, o.name, o.klase, lvTag(o)) : ''; }).join('');
    return h;
  },

  // Lietuvoje registruoti preparatai (VVKT VAPRIS) – papildoma vaisto aprašo skiltis (kaip ETC ir PCC giduose)
  drugLt(v) {
    const L = v.lt; if (!L || !((L.p || []).length || L.ne || L.pa)) return '';
    const ST = { T: ['Tiekiamas', 'grn'], L: ['Lygiagretus importas', 'grn'], U: ['Be registracijos numerio', 'amb'], N: ['Netiekiamas', 'red'] };
    let h = (L.p || []).map(p => { const s = ST[p.s] || ['', '']; return `<div class="ltp"><div class="ltn"><b>${esc(p.n)}</b>${s[0] ? `<span class="tag ${s[1]}">${s[0]}</span>` : ''}</div><div class="ltd">${esc(p.d)}${p.r ? ' · ' + esc(p.r) : ''}</div></div>`; }).join('');
    if (L.ne) h += `<div class="ltp"><div class="ltn"><span class="tag red">Netiekiami</span></div><div class="ltd">${esc(L.ne)}</div></div>`;
    if (L.pa) h += `<p class="ltpa">${esc(L.pa)}</p>`;
    h += '<p class="muted ltsrc">VVKT vaistinių preparatų registras, tikrinta 2026-10-14. Tiekimas keičiasi – naudokite tai, kas yra jūsų komplekte, ir tikrinkite koncentraciją ant ampulės.</p>';
    return `<details class="alt lt"><summary>Lietuvoje: preparatai ir pakuotės</summary>${h}</details>`;
  },

  skills(q) {
    const all = (E.igudziai || []).filter(s => ok(s.lygis)), R = ratings();
    const F = [['', 'Visi'], ['CUF', 'CUF'], ['TFC', 'TFC'], ['TACEVAC', 'TACEVAC']].concat(tikCLS() ? [] : [['CLS', 'Tik CLS']], [['N', 'Neįsivertinti']]);
    const f = q.f || '';
    const S = all.filter(s => !f || (f === 'N' ? !R[s.id] : f === 'CLS' ? s.lygis === 'CLS' : (s.fazes || []).indexOf(f) >= 0));
    const rated = all.filter(s => R[s.id]).length;
    let h = `<h1>Įgūdžiai</h1><p class="muted">${lt(all.length, ['įgūdis', 'įgūdžiai', 'įgūdžių'])} · įsivertinta ${rated}</p>` + progBar(rated, all.length);
    h += row('#/scenarijai', 'Treniruočių scenarijai', SC.status());
    h += '<div class="tabs">' + F.map(([k, l]) => tabBtn(l, '#/igudziai' + (k ? '?f=' + k : ''), k === f, true)).join('') + '</div>';
    GRUPES.forEach(([g, gp]) => {
      const a = S.filter(s => s.grupe === g);
      if (!a.length) return;
      h += '<h2>' + esc(gp) + '</h2>' + a.map(s => row('#/igudis/' + s.id, s.pav, '#' + s.id + ' · ' + s.lygis + ((s.vaizdai || []).length ? ' · ▣ ' + s.vaizdai.length : '') + ((s.video || []).length ? ' · ▶ ' + s.video.length : ''), rateBadge(R, s.id))).join('');
    });
    return h + (S.length ? '' : '<p class="muted">Nėra įgūdžių pagal šį filtrą.</p>');
  },

  skill(id) {
    const s = skillById(id);
    if (!s) return notFound();
    const r = ratings()[s.id] || 0;
    const all = skillOrder().filter(x => ok(x.lygis)), i = all.indexOf(s);
    let h = `<h1>${esc(s.pav)}</h1><span class="tag">#${s.id}</span>${lvTag(s)}` + (s.fazes || []).map(f => `<span class="tag ph${f}">${esc(f)}</span>`).join('');
    if (s.aprasas) h += `<p class="lead">${esc(s.aprasas)}</p>`;
    const ulr = a => '<ul>' + a.map(x => '<li>' + skRefs(x) + '</li>').join('') + '</ul>';
    if (!ok(s.lygis)) h += '<div class="warn">CMC lygio įgūdis – pasirinktas lygis CLS, todėl jo nėra sąrašuose. <button class="btn sm" data-act="lvl" data-k="CMC">Perjungti į CMC</button></div>';
    if ((s.zingsniai || []).length) h += '<h2>Žingsniai</h2><ol class="steps">' + s.zingsniai.map(x => '<li>' + skRefs(x) + '</li>').join('') + '</ol>';
    if ((s.esme || []).length) h += '<div class="card esme"><b>Svarbu</b>' + ulr(s.esme) + '</div>';
    if ((s.klaidos || []).length) h += '<div class="warn wl"><b>Dažnos klaidos ir pavojai</b>' + ulr(s.klaidos) + '</div>';
    h += (SKILL_TOOLS[s.id] || []).map(([r, t, sub]) => row(r, t, sub)).join('');
    if ((s.vaizdai || []).length) h += '<div class="figs">' + s.vaizdai.map(figHtml).join('') + '</div>';
    h += videos(s.video);
    if (s.kortele) h += `<a class="row" href="${esc(s.kortele.url)}" target="_blank" rel="noopener"><div>JTS įgūdžio kortelė<small>${esc(s.kortele.pav)}</small></div><span class="ar">↗</span></a>`;
    if ((s.saltiniai || []).length) h += '<p class="muted">Šaltiniai: ' + esc(s.saltiniai.join('; ')) + '</p>';
    h += '<h2>Mano įsivertinimas</h2><div class="chips">' + [1, 2, 3, 4].map(x => `<button class="${x === r ? 'on' : ''}" data-act="rate" data-id="${s.id}" data-v="${x}">${x}</button>`).join('') + '</div>';
    h += '<p class="muted">1 – nežinau · 2 – žinau teoriją · 3 – atlieku su pagalba · 4 – atlieku savarankiškai</p>';
    const prev = i >= 0 ? all[i - 1] : null, next = i >= 0 ? all[i + 1] : null;
    h += '<div class="pn">' + (prev ? `<a class="btn" href="#/igudis/${prev.id}">‹ #${prev.id}</a>` : '<span></span>') + '<a class="btn" href="#/igudziai">Visi įgūdžiai</a>' + (next ? `<a class="btn" href="#/igudis/${next.id}">#${next.id} ›</a>` : '<span></span>') + '</div>';
    return h;
  },

  page(id) {
    const p = (E.puslapiai || {})[id];
    if (!p) return notFound();
    const lv = p.lygis && !ok(p.lygis) ? `<div class="warn">Puslapyje yra ${esc(p.lygis)} lygio turinio (lentelėje – stulpelis „Lygis“) – pasirinktas lygis CLS. <button class="btn sm" data-act="lvl" data-k="CMC">Perjungti į CMC</button></div>` : ''; // v37
    return `<h1>${esc(p.title)}</h1>` + (p.sub ? '<p class="muted">' + esc(p.sub) + '</p>' : '') + lv + tocHtml(p.html || '') + videos(p.video) +
      (p.saltinis ? '<p class="muted" style="margin-top:12px">Šaltiniai: ' + esc(p.saltinis) + '</p>' : '');
  },

  search(q) {
    return `<h1>Paieška</h1><input type="search" id="qs" placeholder="Vaistas, įgūdis, veiksmas" autocomplete="off" value="${esc(q)}" aria-label="Paieška"><div id="res">${results(q)}</div>`;
  },

  install() {
    let h = '<h1>Kaip įsidiegti programėlę</h1><p class="muted">Programėlė įsidiegia iš naršyklės – parduotuvės nereikia. Įdiegta ji atsidaro visame ekrane ir veikia be interneto.</p>';
    if (installed()) h += '<div class="card">Ši programėlė jau įdiegta šiame įrenginyje.</div>';
    else if (installEv) h += '<button class="btn pri" data-act="install">Įdiegti dabar</button>';
    h += '<h2>Android (Chrome)</h2><ol class="steps">' +
      '<li>Atidarykite <b>march.1040medkuopa.lt</b> naršyklėje <b>Chrome</b>.</li>' +
      '<li>Jei apačioje pasirodo pasiūlymas „Įdiegti programą“ – paspauskite jį. Jei ne – viršuje dešinėje paspauskite meniu <b>⋮</b>.</li>' +
      '<li>Pasirinkite <b>„Įdiegti programą“</b> arba <b>„Pridėti prie pradžios ekrano“</b> ir patvirtinkite.</li>' +
      '<li>Ženkliukas <b>„March gidas“</b> atsiras pradžios ekrane.</li></ol>' +
      '<p class="muted">Samsung naršyklėje: meniu ☰ → „Pridėti puslapį prie“ → „Pradžios ekranas“.</p>' +
      '<h2>iPhone / iPad</h2>' +
      '<p class="muted">iPhone neturi mygtuko „Įdiegti“ – programėlė pridedama per „Bendrinti“. Tinka Safari arba Chrome (iOS 16.4 ar naujesnė). Jei nuorodą atidarėte Messenger, Facebook ar kitoje programėlėje, pirmiausia atidarykite ją naršyklėje: <b>⋯</b> arba kompaso ženkliukas → <b>„Atidaryti Safari“</b> (angl. „Open in Safari“).</p>' +
      '<p><b>Safari</b></p><ol class="steps">' +
      '<li>Adreso juostoje įveskite <b>march.1040medkuopa.lt</b> ir palaukite, kol puslapis visiškai įsikels.</li>' +
      '<li>Paspauskite <b>„Bendrinti“</b> – kvadratą su rodykle aukštyn. iOS 26: pirmiausia paspauskite <b>⋯</b> apačioje, tada <b>„Bendrinti“</b>. Senesnėse iOS mygtukas yra apačioje per vidurį.</li>' +
      '<li>Sąraše slinkite žemyn ir pasirinkite <b>„Įtraukti į pradžios ekraną“</b> (angl. „Add to Home Screen“). Nematote – paspauskite <b>„Rodyti daugiau“</b> (angl. „View More“) arba sąrašo apačioje <b>„Redaguoti veiksmus…“</b> ir jį pridėkite.</li>' +
      '<li>Pavadinimą palikite <b>„March gidas“</b>. Jei matote jungiklį <b>„Atidaryti kaip žiniatinklio programą“</b> (angl. „Open as Web App“) – jis turi būti įjungtas.</li>' +
      '<li>Paspauskite <b>„Įtraukti“</b> (angl. „Add“) viršuje dešinėje – ženkliukas atsiras pradžios ekrane.</li></ol>' +
      '<p><b>Chrome</b></p><ol class="steps">' +
      '<li>Atidarykite <b>march.1040medkuopa.lt</b>.</li>' +
      '<li>Adreso juostoje paspauskite <b>„Bendrinti“</b> (kvadratas su rodykle aukštyn) arba meniu <b>⋯</b> → <b>„Bendrinti…“</b>.</li>' +
      '<li>Pasirinkite <b>„Įtraukti į pradžios ekraną“</b> (jei reikia – slinkite žemyn arba „Daugiau“), tada <b>„Įtraukti“</b>.</li></ol>' +
      '<p class="muted">Toliau programėlę atidarykite iš pradžios ekrano ženkliuko, ne iš naršyklės – tada ji veikia visame ekrane ir be interneto. Įdiegtą programėlę ištrinti galima kaip įprastą: palaikykite ženkliuką → „Pašalinti“.</p>' +
      '<h2>Po įdiegimo</h2><ul><li>Pirmą kartą atidarykite su internetu – turinys išsisaugos telefone.</li><li>Programėlė atsinaujina pati, kai atidaroma su internetu.</li><li>Vaizdo įrašams reikia interneto; iliustracijos išsisaugo jas peržiūrėjus.</li></ul>' +
      '<h2>Pasidalinkite</h2><p class="muted">Nuskenuokite telefono kamera:</p><img class="qr" src="img/qr.svg" alt="QR kodas: march.1040medkuopa.lt"><p style="text-align:center"><b>march.1040medkuopa.lt</b></p>';
    return h;
  },

  settings() {
    const b = (act, t, s) => `<button class="row" data-act="${act}"><div>${t}<small>${s}</small></div></button>`;
    let h = '<h1>Nustatymai</h1>' + disclaimer() + '<a class="row" href="#" data-g="open"><div>Kaip naudotis<small>Trumpa instrukcija su pagrindiniais mygtukais</small></div><span class="ar">›</span></a>' + GL.settingRow();
    h += '<h2>Lygis</h2>' + lvlPick();
    h += '<h2>Sužeistasis</h2>' + (typeof MC !== 'undefined' && MC.profileView ? MC.profileView() : '') + row('#/pacientas', 'Pacientas', 'Sužeistųjų sąrašas, įvykių eiga, perdavimas QR') + b('new-pt', '+ Kitas sužeistasis', 'Ankstesni lieka sąraše; naujam – švarūs laikai ir žymėjimai') + REM.settings() + OP.settings();
    h += '<h2>Atsiliepimai</h2>' + b('fb', 'Pranešti apie klaidą ar pasiūlyti', 'Komentaras ir ekrano vaizdas');
    const nOut = FB.pending();
    if (nOut) h += b('fb-flush', 'Neišsiųsti pranešimai: ' + nOut, 'Siųsti dabar (reikia interneto)');
    h += '<h2>Mokymasis</h2>' + row('#/vertinimas', 'CLS vertinimo lapas', VL.status()) + row('#/korteles', 'Dozių kortelės', FC.status()) + row('#/scenarijai', 'Treniruočių scenarijai', SC.status()) + b('reset-ivert', 'Ištrinti įsivertinimus', 'Visi 1–4 balai bus pašalinti');
    h += '<h2>Programėlė</h2>';
    if (installed()) h += '<p class="muted">Programėlė įdiegta ir veikia be interneto (vaizdo įrašams reikia interneto).</p>';
    else if (installEv) h += b('install', 'Įdiegti į telefoną', '');
    else h += row('#/idiegimas', 'Kaip įsidiegti telefone', 'Android, iPhone, QR');
    const nImg = allImgs().length, have = LS.get('mg-img', 0);
    h += b('img-dl', have >= nImg ? 'Iliustracijos išsaugotos telefone ✓' : 'Išsaugoti iliustracijas naudojimui be interneto', have >= nImg ? lt(nImg, ['vaizdas', 'vaizdai', 'vaizdų']) + ' · paspauskite, jei norite atnaujinti' : lt(nImg, ['vaizdas', 'vaizdai', 'vaizdų']) + ', apie 5 MB · rekomenduojama per Wi-Fi');
    h += b('upd', 'Tikrinti naujinimus', 'Atsisiunčiama naujausia versija · reikia interneto ryšio');
    const verM = String(E.versija || '').match(/^(\S+)\s+(v\d+)\s*\((.*)\)$/);
    h += '<h2>Apie</h2><p class="muted">' + (verM ? 'Versija ' + esc(verM[2]) + ' · ' + esc(verM[1]) : 'Versija ' + esc(E.versija || '—')) + '. Parengė LŠS Vilniaus 1040 medicinos šaulių kuopa pagal TCCC 2026, JTS CLS / CMC kursus ir M. Grinevičiaus TCCC kursą. Atminties priemonė, ne oficialus vadovas.</p>' +
      (verM ? '<details class="alt"><summary>Kas naujo</summary><p class="muted">' + esc(verM[3]) + '</p></details>' : '');
    h += '<a class="row" href="https://tccc.org.ua/en/collection/tccc-cls" target="_blank" rel="noopener"><div>TCCC CLS kursas (JTS)<small>tccc.org.ua</small></div><span class="ar">↗</span></a>';
    h += '<a class="row" href="https://deployedmedicine.allogy.net/learner/collections/11" target="_blank" rel="noopener"><div>TCCC gairės<small>Deployed Medicine</small></div><span class="ar">↗</span></a>';
    h += '<a class="row" href="https://mindaugas-grinevicius-s-school.teachable.com/p/tactical-combat-casualty-care-tccc" target="_blank" rel="noopener"><div>TCCC kursas lietuviškai (nemokamas)<small>M. Grinevičius · Stop The Bleed Lietuva</small></div><span class="ar">↗</span></a>';
    // Kitos 1040 med. kuopos programėlės
    const app = (u, p, t, s) => `<a class="row apr" href="${u}" target="_blank" rel="noopener"><svg class="api" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg><div>${t}<small>${s}</small></div><span class="ar">↗</span></a>`;
    h += '<h2>Kitos programėlės</h2>' +
      app('https://sim.1040medkuopa.lt', 'M3 5h18v12H3zM8 21h8M12 17v4M5 11h3l2-3 2 6 2-3h5', 'SIM', 'Paciento monitoriaus simuliatorius treniruotėms') +
      app('https://role.1040medkuopa.lt', 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', 'Role 1 gidas', 'Traumos komanda Role 1 punkte') +
      app('https://pcc.1040medkuopa.lt', 'M12 7v5l3 2M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z', 'PCC gidas', 'Ilgalaikė sužeistojo priežiūra lauke') +
      app('https://apps.1040medkuopa.lt', 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', 'Visos programėlės', 'apps.1040medkuopa.lt – aprašymai ir įdiegimas');
    return h;
  }
};
