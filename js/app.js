/* STA@70 site script. Content comes from data/*.json and, once set in config.js, the family Google Sheet. */
{
const C = window.STA || {};
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = !RM && window.gsap ? window.gsap : null;
if (G && window.ScrollTrigger) G.registerPlugin(window.ScrollTrigger);
document.documentElement.classList.add('js');
if (!G) document.documentElement.classList.add('no-motion');

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const paras = t => String(t || '').split(/\n+/).filter(x => x.trim()).map(p => `<p>${esc(p)}</p>`).join('');
const REL = { family: 'Family', church: 'Church family', school: "Christ's School", work: 'Work and business', friends: 'Friends and well-wishers' };
const SHORT = { all: 'All', family: 'Family', church: 'Church', school: "Christ's School", work: 'Work', friends: 'Friends' };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} } };
const BASE = location.href.split('#')[0];
const intl = v => { let d = String(v || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '234' + d.slice(1); return d };
const fmtLocal = d => d.startsWith('234') && d.length === 13 ? `0${d.slice(3, 6)} ${d.slice(6, 9)} ${d.slice(9)}` : '+' + d;
const waLink = (d, t) => `https://wa.me/${d}?text=` + encodeURIComponent(t);
const TRAITS = [
  ['Humility', /\bhumb(le|ly)|humility/i, 'mention his humility'],
  ['Wisdom', /\bwis(e|dom)\b/i, 'speak of his wisdom'],
  ['Generosity', /generous|generosity|\bgiver\b|\bgives\b|\bgiving\b/i, 'recall his giving'],
  ['Kindness', /\bkindness|kind-hearted|kind heart|\bkind\b(?! of)/i, 'remember his kindness'],
  ['A father to many', /father figure|fatherly|a father to|father to many|a true father|father in the lord|fathers in the faith|remarkable father|father in a million|a father,/i, 'call him a father'],
  ['Quiet strength', /\bgentle|\bcalm\b|\bquiet/i, 'note his calm, gentle way']
];

/* ---------- data ---------- */
async function getJSON(u) { try { const r = await fetch(u, { cache: 'no-cache' }); return r.ok ? await r.json() : [] } catch (e) { return [] } }
function parseCSV(t) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++ } else q = false } else f += c }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = '' }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = '' }
    else if (c !== '\r') f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row) }
  return rows;
}
async function sheet(name) {
  if (!C.sheetId) return [];
  try {
    const g = (C.sheetTabs || {})[name], sel = g != null && g !== '' ? `gid=${encodeURIComponent(g)}` : `sheet=${encodeURIComponent(name)}`;
    const r = await fetch(`https://docs.google.com/spreadsheets/d/${encodeURIComponent(C.sheetId)}/gviz/tq?tqx=out:csv&${sel}&t=${Date.now()}`);
    if (!r.ok) return [];
    const t = await r.text(); if (t.trim().startsWith('<')) return [];
    const rows = parseCSV(t); if (!rows.length) return [];
    const h = rows[0].map(x => x.trim().toLowerCase());
    return rows.slice(1).filter(r => r.some(v => v.trim())).map(r => Object.fromEntries(h.map((k, i) => [k, (r[i] || '').trim()])));
  } catch (e) { return [] }
}
const pick = (o, re) => { for (const k in o) if (re.test(k)) return o[k]; return '' };
function relKey(t) {
  t = String(t || '').toLowerCase();
  if (REL[t]) return t;
  if (/school|class|christ|old boy|set/.test(t)) return 'school';
  if (/church|abundant|algc|unit|fellowship|pastor/.test(t)) return 'church';
  if (/family|son|daughter|brother|sister|in-law|niece|nephew|grand|cousin|uncle|aunt/.test(t)) return 'family';
  if (/work|business|colleague|client|office|firm|professional/.test(t)) return 'work';
  return 'friends';
}
function autoQuote(text) {
  const s = String(text).replace(/\n+/g, ' ').split(/(?<=[.!?])\s+/).map(x => x.trim()).filter(Boolean);
  let best = s[0] || '', score = -1;
  for (const x of s) {
    const w = x.split(/\s+/).length; if (w < 5) continue;
    let sc = TRAITS.reduce((a, t) => a + (t[1].test(x) ? 2 : 0), 0) + (w <= 22 ? 2 : 0) - (/birthday|congratulat/i.test(x) ? 1 : 0);
    if (sc > score) { score = sc; best = x }
  }
  const w = best.split(/\s+/);
  return w.length > 24 ? w.slice(0, 22).join(' ') + '…' : best;
}
const sig = m => (m.name + '|' + m.text.slice(0, 60)).toLowerCase().replace(/\s+/g, ' ');
function ytId(u) {
  u = String(u || '').trim(); if (/^[\w-]{11}$/.test(u)) return u;
  const m = u.match(/(?:v=|youtu\.be\/|embed\/|live\/|shorts\/)([\w-]{11})/); return m ? m[1] : '';
}

const S = { pinned: new Set(), msgs: [], vids: [], photos: [], chapters: [], filter: 'all', q: '', shown: 18, pf: 'all', pshown: 24, order: [] };

async function load() {
  const [local, chapters, vids, photos, sm, sf, sv, ss, sp] = await Promise.all([
    getJSON('data/messages.json'), getJSON('data/chapters.json'), getJSON('data/videos.json'), getJSON('data/photos.json'),
    sheet('Messages'), sheet('Form responses 1'), sheet('Videos'), sheet('Settings'), sheet('Photos')]);
  const fromSheet = (r, guest) => ({
    name: pick(r, /name/), rel: relKey(pick(r, /know|relation|rel|group/)), text: pick(r, /message|tribute|text/),
    quote: pick(r, /quote|snippet/), title: pick(r, /title/), hidden: !!pick(r, /hide/), guest
  });
  let all = [...local.map(m => ({ ...m })), ...sm.map(r => fromSheet(r, false)), ...sf.map(r => fromSheet(r, true))]
    .filter(m => m.name && m.text && !m.hidden);
  const tkey = m => m.text.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 80), seenT = new Set();
  all = all.filter(m => { const k = tkey(m); if (seenT.has(k)) return false; seenT.add(k); return true });
  const seen = new Set(all.map(sig));
  const mine = store.get('sta70-mine', []).filter(m => !seen.has(sig(m)));
  store.set('sta70-mine', mine);
  all = all.concat(mine.map(m => ({ ...m, guest: true, mine: true })));
  all.forEach((m, i) => { m.no = i + 1; m.quote = m.quote || autoQuote(m.text) });
  S.msgs = all;
  const sh = shuffle(all), bi = sh.findIndex(m => m.id === 'bisi');
  if (bi > -1) { const [b] = sh.splice(bi, 1); sh.splice(Math.floor(Math.random() * 3), 0, b) }
  S.shuffled = sh;
  S.chapters = chapters;
  S.vids = [...vids, ...sv.map(r => ({ youtube: pick(r, /youtube|link|url|video/), name: pick(r, /name|from/), caption: pick(r, /caption|note/), hidden: !!pick(r, /hide/) }))]
    .filter(v => ytId(v.youtube) && !v.hidden);
  /* captions typed by the family in the Sheet's Photos tab win over data/photos.json; "-" clears one; anything in Hide removes the photo */
  const byId = new Map(sp.map(r => [r['photo id'] || pick(r, /^id$/), r]).filter(([k]) => k));
  photos.forEach(p => {
    const r = byId.get(p.id); if (!r) return;
    const c = pick(r, /caption/); if (c) p.caption = c === '-' ? '' : c;
    if (pick(r, /hide/)) p.hidden = true;
  });
  S.photos = photos;
  for (const r of ss) {
    const k = (pick(r, /key|setting|name/) || '').toLowerCase(), v = pick(r, /value/);
    if (!v) continue;
    (C.streams || []).forEach(s => { if (k.includes(s.key)) s.youtube = v });
    if (k.includes('whatsapp')) C.whatsapp = intl(v);
    C.rsvp?.forEach(p => { if (k.includes(p.name.split(' ')[0].toLowerCase())) p.phone = v });
  }
}

/* ---------- hero ---------- */
const T0 = Date.parse(C.streams?.[0]?.start || '2026-12-03T10:00:00+01:00');
const T1 = Date.parse(C.streams?.at(-1)?.end || '2026-12-03T15:00:00+01:00');
function tick() {
  const el = $('#count'), now = Date.now();
  if (now >= T1) { el.innerHTML = '<p>Celebrated on Thursday 3 December 2026</p>'; return }
  if (now >= T0) { el.innerHTML = '<p>The celebration is happening now</p>'; $('#heroWatch').textContent = 'Watch live now'; return }
  let d = Math.floor((T0 - now) / 1000);
  const parts = [[Math.floor(d / 86400), 'days'], [Math.floor(d % 86400 / 3600), 'hours'], [Math.floor(d % 3600 / 60), 'minutes'], [d % 60, 'seconds']];
  el.innerHTML = parts.map(([n, l]) => `<div><b>${String(n).padStart(2, '0')}</b><span>${l}</span></div>`).join('');
}
function noteHTML(m) { return `“${esc(m.quote)}”<b>${esc(m.name)}</b>` }
function hero() {
  const hasP = !!C.portrait;
  if (hasP) {
    const f = $('#portrait'), im = f.querySelector('img'); f.hidden = false;
    if (C.portraitSmall) { im.srcset = `${C.portraitSmall} 576w, ${C.portrait} 1280w`; im.sizes = '(min-width: 1000px) 46vw, 90vw' }
    im.src = C.portrait;
  }
  fit70(); document.fonts?.ready.then(fit70);
  if (RM) $('#foilAnim')?.remove();
  tick(); setInterval(tick, 1000);
  const pool = shuffle(S.msgs.filter(m => m.quote.split(' ').length <= 26));
  // marquee for phones and tablets
  const strip = pool.slice(0, 14).map(m => `<button class="note" type="button" data-no="${m.no}">${noteHTML(m)}</button>`).join('');
  $('#stripTrack').innerHTML = strip + strip.replace(/<button/g, '<button tabindex="-1" aria-hidden="true"');
  // drifting notes for wide screens
  const slots = [['3%', '15%'], ['5%', '44%'], ['2.5%', '72%'], ['r3%', '13%'], ['r5%', '43%'], ['r2.5%', '71%']];
  const notes = $('#notes');
  if (getComputedStyle(notes).display === 'none') slots.length = 0;
  notes.innerHTML = slots.map(([x, y], i) => {
    const m = pool[i % pool.length]; if (!m) return '';
    const side = x[0] === 'r' ? `right:${x.slice(1)}` : `left:${x}`;
    return `<button class="note" type="button" style="${side};top:${y}" data-no="${m.no}">${noteHTML(m)}</button>`;
  }).join('');
  let k = slots.length;
  if (G && slots.length && pool.length > slots.length) {
    $$('.note', notes).forEach((n, i) => G.to(n, { y: G.utils.random(-16, 16), x: G.utils.random(-10, 10), rotation: G.utils.random(-1.6, 1.6), duration: G.utils.random(4, 7), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * .3 }));
    setInterval(() => {
      if (document.hidden) return;
      const list = $$('.note', notes), n = list[Math.floor(Math.random() * list.length)], m = pool[k++ % pool.length];
      G.to(n, { opacity: 0, scale: .94, duration: .6, onComplete() { n.innerHTML = noteHTML(m); n.dataset.no = m.no; G.to(n, { opacity: 1, scale: 1, duration: .8 }) } });
    }, 5200);
  }
  // sparkles
  const sp = $('#sparks');
  sp.innerHTML = Array.from({ length: 26 }, () => `<i class="spark" style="left:${Math.random() * 100}%;top:${Math.random() * 100}%"></i>`).join('');
  if (G) {
    $$('.spark', sp).forEach(s => G.to(s, { opacity: G.utils.random(.1, 1), scale: G.utils.random(.4, 1.6), duration: G.utils.random(1.4, 3.2), repeat: -1, yoyo: true, ease: 'sine.inOut', delay: Math.random() * 2 }));
    G.timeline({ defaults: { ease: 'power3.out' } })
      .from(hasP ? '#portrait' : '.s1', { y: 30, opacity: 0, scale: hasP ? .94 : 1, duration: hasP ? 1.1 : .8 })
      .from('.s1', { y: 20, opacity: 0, duration: .8 }, hasP ? '-=.6' : 0)
      .from('.seventy', { y: 40, opacity: 0, scale: .88, duration: 1.3 }, '-=.4')
      .from('.s2', { y: 16, opacity: 0, duration: .8 }, '-=.8')
      .from('.name', { y: 24, opacity: 0, duration: .9 }, '-=.5')
      .from('.when, .count, .cta', { y: 18, opacity: 0, duration: .7, stagger: .12 }, '-=.5')
      .from('#notes .note, #strip', { opacity: 0, y: 24, duration: .9, stagger: .12 }, '-=.4');
    G.to('.seventy', { yPercent: 18, opacity: .35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    G.to('.rays', { rotation: 25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    if (hasP) {
      G.fromTo('#portrait img', { scale: 1.16 }, { scale: 1.04, duration: 3.2, ease: 'power2.out' });
      G.to('#portrait', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }
  }
}
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a }

/* ---------- the day ---------- */
function day() {
  $('#rsvp').innerHTML = (C.rsvp || []).map(p => {
    const d = intl(p.phone), first = p.name.split(' ')[0];
    const msg = `Good day ${first}. I am writing to RSVP for Rev. Samuel Taiwo Adewole's 70th birthday celebration on Thursday 3 December 2026.\n\nName: \nNumber attending: `;
    return `<li><span class="who">${esc(p.name)}</span>${d ? `<span class="how"><a href="tel:+${d}">${esc(fmtLocal(d))}</a><a class="wa" target="_blank" rel="noopener" href="${esc(waLink(d, msg))}" aria-label="Message ${esc(first)} on WhatsApp">WhatsApp</a></span>` : ''}</li>`;
  }).join('');
  $('#ics').addEventListener('click', () => {
    const f = d => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const ev = (C.streams || []).map(s => ['BEGIN:VEVENT', `UID:${s.key}-sta70@adewole`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(s.start)}`, `DTEND:${f(s.end)}`,
      `SUMMARY:STA@70 ${s.title}`, `LOCATION:${s.place}, Iju Road, Agege, Lagos`, `DESCRIPTION:Rev. Samuel Taiwo Adewole at 70. Watch live: ${BASE}#watch`, 'END:VEVENT'].join('\r\n'));
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//STA70//EN', ...ev, 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'STA70.ics';
    document.body.append(a); a.click(); a.remove();
  });
}

/* ---------- streams ---------- */
const tf = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Africa/Lagos' });
const tfLocal = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZoneName: 'short' });
const playing = new Set();
function streams() {
  const now = Date.now(); let anyLive = false;
  $('#streams').innerHTML = (C.streams || []).map(s => {
    const id = ytId(s.youtube), a = Date.parse(s.start), b = Date.parse(s.end);
    const phase = now >= b + 36e5 ? 'after' : now >= a ? 'live' : now >= a - 18e5 ? 'soon' : 'before';
    if (phase === 'live') anyLive = true;
    const pill = { before: 'Thursday 3 December', soon: 'Starting soon', live: 'Live now', after: 'Watch the recording' }[phase];
    const local = (-new Date().getTimezoneOffset() !== 60) ? `<p>Your time: ${esc(tfLocal.format(a))}</p>` : '';
    let screen;
    const poster = s.thumb ? `<img src="${esc(s.thumb)}" alt="${esc(s.title)}, Thursday 3 December 2026" loading="lazy">` : '';
    if (id && (playing.has(s.key) || phase === 'live')) screen = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&amp;modestbranding=1" title="${esc(s.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    else if (id) screen = `${poster || `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy">`}<button class="play" type="button" data-play="${s.key}" aria-label="Play ${esc(s.title)}"><i></i></button>`;
    else screen = poster ? `${poster}<span class="soon">${phase === 'after' ? 'Recording coming soon' : 'Stream link coming soon'}</span>` : `<div><p class="mono">STA<span>@70</span></p><small>${phase === 'after' ? 'Recording coming soon' : 'Stream link coming soon'}</small></div>`;
    return `<article class="stream reveal-in"><div class="screen">${screen}</div><div class="stream-b">
      <span class="pill ${phase === 'live' ? 'live' : ''}">${pill}</span>
      <h3>${esc(s.title)}</h3><p>${esc(tf.format(a))} to ${esc(tf.format(b))}, Lagos time. ${esc(s.place)}</p>${local}
      ${id ? `<a class="yt" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${id}">${phase === 'before' ? 'Set a reminder on YouTube' : 'Open on YouTube'}</a>` : ''}</div></article>`;
  }).join('');
  $('#navWatch').classList.toggle('live', anyLive);
  $('#navWatch').textContent = anyLive ? 'Live now' : 'Watch live';
}

/* ---------- tributes ---------- */
const visible = () => {
  const q = S.q.trim().toLowerCase();
  const ok = m => (S.filter === 'all' || m.rel === S.filter) && (!q || (m.name + ' ' + m.text).toLowerCase().includes(q));
  const pinned = S.msgs.filter(m => m.guest && ok(m)).slice(-4).reverse();
  S.pinned = new Set(pinned);
  return [...pinned, ...(S.shuffled || S.msgs).filter(m => ok(m) && !S.pinned.has(m))];
};
function traits() {
  const vis = S.msgs;
  $('#msgCount').textContent = vis.length;
  $('#traits').innerHTML = TRAITS.map(([w, re, say]) => {
    const n = vis.filter(m => re.test(m.text)).length;
    return `<div class="trait reveal-in"><b data-n="${n}">${n}</b><span>${esc(w)}</span><small>messages ${esc(say)}</small></div>`;
  }).join('');
  if (G) $$('.trait b').forEach(b => { const o = { v: 0 }, n = +b.dataset.n; G.to(o, { v: n, duration: 1.6, ease: 'power2.out', onUpdate: () => b.textContent = Math.round(o.v), scrollTrigger: { trigger: b, start: 'top 90%', once: true } }) });
}
function chips() {
  const counts = S.msgs.reduce((a, m) => (a[m.rel] = (a[m.rel] || 0) + 1, a), {});
  $('#chips').innerHTML = ['all', 'family', 'church', 'school', 'work', 'friends'].filter(k => k === 'all' || counts[k])
    .map(k => `<button class="chip" type="button" data-f="${k}" aria-pressed="${S.filter === k}">${esc(SHORT[k])}<span>${k === 'all' ? S.msgs.length : counts[k]}</span></button>`).join('');
}
let io;
function wall() {
  const list = visible(); S.order = list;
  const show = list.slice(0, S.shown);
  $('#wall').innerHTML = show.map(m => `<button class="card pre ${m.mine ? 'mine' : ''}" type="button" data-no="${m.no}">
    <span class="no"><span>Reason ${m.no}</span>${S.pinned.has(m) ? '<span class="new">New</span>' : ''}</span>
    <q>${esc(m.quote)}</q><span class="ex">${esc(m.text.replace(/\n+/g, ' '))}</span>
    <span class="who">${esc(m.name)}</span><span class="rel">${esc(REL[m.rel] || '')}</span></button>`).join('');
  $('#none').hidden = list.length > 0;
  $('#more').hidden = list.length <= S.shown;
  $('#more').textContent = `Show more messages (${list.length - S.shown} more)`;
  io?.disconnect();
  io = new IntersectionObserver(es => es.forEach((e, i) => { if (e.isIntersecting) { setTimeout(() => e.target.classList.remove('pre'), i * 70); io.unobserve(e.target) } }), { rootMargin: '0px 0px -40px 0px' });
  $$('#wall .card').forEach(c => io.observe(c));
}

/* ---------- reader ---------- */
const dlg = $('#reader'); let cur = null;
function openReader(no) {
  const m = S.msgs.find(x => x.no === +no); if (!m) return;
  cur = m;
  $('#rNo').textContent = `Reason ${m.no}`;
  $('#rTitle').textContent = m.title || `\u201C${m.quote}\u201D`;
  $('#rTitle').classList.toggle('q', !m.title);
  $('#rBody').innerHTML = paras(m.text);
  $('#rWho').textContent = m.name;
  $('#rRel').textContent = REL[m.rel] || '';
  $('#rShare').href = 'https://wa.me/?text=' + encodeURIComponent(`"${m.quote}" ${m.name}, on Rev. Samuel Taiwo Adewole at 70. Read more: ${BASE}#reason-${m.no}`);
  $('#rIn').scrollTop = 0;
  if (!dlg.open) { try { dlg.showModal() } catch (e) { dlg.setAttribute('open', '') } }
  try { history.replaceState(null, '', '#reason-' + m.no) } catch (e) {}
  whisper.pause = true;
}
function step(d) {
  const list = S.order.length ? S.order : S.msgs; let i = list.indexOf(cur);
  if (i < 0) i = S.msgs.indexOf(cur);
  openReader(list[(i + d + list.length) % list.length].no);
}
function closeReader() { dlg.close?.(); dlg.removeAttribute('open'); try { history.replaceState(null, '', '#reasons') } catch (e) {} whisper.pause = false }

/* ---------- write ---------- */
function form() {
  const f = $('#form'), st = $('#fStatus'), wd = $('#waDirect');
  if (wd && C.whatsapp) { wd.href = `https://wa.me/${C.whatsapp}`; wd.textContent = `Message the family on ${fmtLocal(C.whatsapp)}` }
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const name = $('#fName').value.trim(), rel = $('#fRel').value, text = $('#fMsg').value.trim();
    if (name.length < 2) { st.textContent = 'Please add your name.'; $('#fName').focus(); return }
    if (text.length < 10) { st.textContent = 'Please write a few words for him.'; $('#fMsg').focus(); return }
    $('#fBtn').disabled = true;
    const m = { name, rel, text, quote: autoQuote(text), guest: true, mine: true, at: Date.now() };
    const ff = C.formFields || {};
    const wa = C.whatsapp ? waLink(C.whatsapp, `Goodwill message for Rev. Samuel Taiwo Adewole at 70\n\n${text}\n\n${name} (${REL[rel]})`) : '';
    if (wa) window.open(wa, '_blank', 'noopener');
    if (C.formAction && ff.name && ff.message) {
      try { fetch(C.formAction, { method: 'POST', mode: 'no-cors', keepalive: true, body: new URLSearchParams({ [ff.name]: name, [ff.relation || 'x']: REL[rel], [ff.message]: text }) }).catch(() => {}) } catch (err) {}
      st.innerHTML = wa ? `Thank you. Your message is now on the wall. WhatsApp has also opened so you can send it to the family; if it did not open, <a href="${esc(wa)}" target="_blank" rel="noopener">tap here</a>.` : 'Thank you. Your message is now on the wall.';
    } else if (wa) {
      st.innerHTML = `Thank you. WhatsApp has opened with your message; press send there so the family receives it. If it did not open, <a href="${esc(wa)}" target="_blank" rel="noopener">tap here</a>.`;
    } else st.textContent = 'Thank you. Your message is on the wall on this device. Sharing with everyone opens shortly.';
    const mine = store.get('sta70-mine', []); mine.push(m); store.set('sta70-mine', mine);
    m.no = S.msgs.length + 1; S.msgs.push(m); S.shuffled?.push(m);
    S.filter = 'all'; S.q = ''; $('#q').value = '';
    chips(); traits(); wall();
    f.reset(); $('#fRel').value = 'friends'; $('#fBtn').disabled = false;
    burst($('#fBtn'));
    setTimeout(() => $('#reasons .tools').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }), 900);
  });
}
function burst(el) {
  if (!G) return;
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (let i = 0; i < 22; i++) {
    const d = document.createElement('i'); d.className = 'burst'; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.append(d);
    G.to(d, { x: G.utils.random(-160, 160), y: G.utils.random(-170, 40), scale: G.utils.random(.4, 1.4), opacity: 0, duration: G.utils.random(.8, 1.4), ease: 'power2.out', onComplete: () => d.remove() });
  }
}

/* ---------- chapters ---------- */
function chapters() {
  const tl = $('#timeline');
  const list = (a) => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a[0] || '';
  tl.insertAdjacentHTML('beforeend', S.chapters.map(c => {
    const ph = S.photos.filter(p => p.chapter === c.id).slice(0, 4);
    const photos = ph.length ? ph.map(p => `<figure class="arch-wrap"><div class="arch"><button class="ph-btn" type="button" data-ph="${esc(p.id)}" data-set="ch-${esc(c.id)}"><img src="${esc(p.thumb || p.src)}" alt="${esc(p.caption || '')}" loading="lazy"></button></div>${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}</figure>`).join('')
      : `<div class="arch ph">Photo to come</div><div class="arch ph">Photo to come</div>`;
    return `<article class="chapter" id="ch-${esc(c.id)}"><div>
      <p class="ch-when">${esc(c.when)}</p><p class="ch-label">${esc(c.label)}</p><h3 class="ch-title">${esc(c.title)}</h3>
      <div class="ch-text">${paras(c.text)}</div>
      ${c.words?.length ? `<div class="ch-words"><p class="ch-words-k">In his own words</p>${c.words.map(w => `<p>\u201C${esc(w)}\u201D</p>`).join('')}</div>` : ''}
      ${c.quote ? `<blockquote class="ch-quote">${esc(c.quote)}<cite>${esc(c.quoteBy)}</cite></blockquote>` : ''}
      ${c.told && c.sources?.length ? `<p class="ch-src">${esc(c.told.replace(/\.$/, ''))}, and from the messages of ${esc(list(c.sources))}.</p>` : c.told ? `<p class="ch-src">${esc(c.told)}</p>` : c.sources?.length ? `<p class="ch-src">Told from the messages of ${esc(list(c.sources))}.</p>` : ''}
      </div><div class="ch-photos">${photos}</div></article>`;
  }).join(''));
  if (G) {
    G.to('.tl-fill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#timeline', start: 'top 65%', end: 'bottom 65%', scrub: .4 } });
    $$('.chapter').forEach(ch => {
      window.ScrollTrigger.create({ trigger: ch, start: 'top 65%', onEnter: () => ch.classList.add('lit'), onLeaveBack: () => ch.classList.remove('lit') });
      G.from(ch.children, { y: 40, opacity: 0, duration: 1, stagger: .15, ease: 'power3.out', scrollTrigger: { trigger: ch, start: 'top 82%' } });
    });
  } else $$('.chapter').forEach(c => c.classList.add('lit'));
}

/* ---------- videos and photos ---------- */
function videos() {
  const v = $('#vids');
  v.innerHTML = S.vids.length ? S.vids.map((x, i) => {
    const id = ytId(x.youtube);
    return `<article class="vid"><div class="screen" data-vid="${i}"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy"><button class="play" type="button" data-v="${id}" aria-label="Play video from ${esc(x.name)}"><i></i></button></div><p>${esc(x.name)}${x.caption ? `<small>${esc(x.caption)}</small>` : ''}</p></article>`;
  }).join('') : `<div class="empty"><strong>Video messages are on their way</strong>The family is gathering short videos from loved ones far and near. They will appear here as they come in.</div>`;
}
function photos() {
  const all = S.photos.filter(p => !p.hidden);
  const has = { older: all.some(p => p.era === 'older'), newer: all.some(p => p.era === 'newer') };
  const count = k => k === 'all' ? all.length : all.filter(p => p.era === k).length;
  $('#pchips').innerHTML = all.length ? ['all', 'older', 'newer'].filter(k => k === 'all' || has[k]).map(k => `<button class="chip" type="button" data-p="${k}" aria-pressed="${S.pf === k}">${{ all: 'All photos', older: 'Earlier years', newer: 'Recent years' }[k]} <span>${count(k)}</span></button>`).join('') : '';
  const list = all.filter(p => S.pf === 'all' || p.era === S.pf);
  $('#photos').className = list.length ? 'photos' : 'ph-grid';
  S.gallery = list;
  const pm = $('#pmore'); pm.hidden = list.length <= S.pshown;
  pm.textContent = `Show more photos (${list.length - S.pshown} more)`;
  $('#photos').innerHTML = list.length ? list.slice(0, S.pshown).map(p => `<figure><button class="ph-btn" type="button" data-ph="${esc(p.id)}" data-set="gallery"><img src="${esc(p.thumb || p.src)}" alt="${esc(p.caption || 'Photograph')}" loading="lazy" width="${+p.w || ''}" height="${+p.h || ''}"></button>${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}</figure>`).join('')
    : Array.from({ length: 6 }, () => '<div class="arch ph">Photo to come</div>').join('');
}


/* ---------- photo viewer ---------- */
const lb = $('#lb'); let lbList = [], lbI = 0;
function openLb(id, set) {
  lbList = set && set.startsWith('ch-') ? S.photos.filter(p => p.chapter === set.slice(3)) : set === 'site' ? S.photos.filter(p => !p.hidden) : (S.gallery || S.photos);
  lbI = Math.max(0, lbList.findIndex(p => p.id === id));
  showLb();
  if (!lb.open) { try { lb.showModal() } catch (e) { lb.setAttribute('open', '') } }
  whisper.pause = true;
}
function showLb() {
  const p = lbList[lbI]; if (!p) return;
  const img = $('#lbImg'); img.src = p.src; img.alt = p.caption || 'Photograph';
  $('#lbCap').textContent = p.caption || '';
  $('#lbN').textContent = `${lbI + 1} of ${lbList.length}`;
}
const lbStep = d => { lbI = (lbI + d + lbList.length) % lbList.length; showLb() };
const lbClose = () => { lb.close?.(); lb.removeAttribute('open'); whisper.pause = false };
$('#lbX').addEventListener('click', lbClose);
$('#lbPrev').addEventListener('click', () => lbStep(-1));
$('#lbNext').addEventListener('click', () => lbStep(1));
lb.addEventListener('click', e => { if (e.target === lb) lbClose() });
lb.addEventListener('close', () => { whisper.pause = false });
document.addEventListener('keydown', e => { if (!lb.open) return; if (e.key === 'ArrowRight') lbStep(1); if (e.key === 'ArrowLeft') lbStep(-1) });
let tx = null;
lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX }, { passive: true });
lb.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) lbStep(dx < 0 ? 1 : -1); tx = null });


/* ---------- gold 70 sized to its digits ---------- */
function fit70() {
  try {
    const t = $('#seventyText'), b = t.getBBox(); if (!b.width) return;
    const cap = 330 * .72;
    $('#seventy').setAttribute('viewBox', `${(b.x - 6).toFixed(1)} ${(262 - cap - 6).toFixed(1)} ${(b.width + 12).toFixed(1)} ${(cap + 14).toFixed(1)}`);
  } catch (e) {}
}

/* ---------- confetti once the page has loaded ---------- */
function confetti() {
  if (RM) return;
  const c = $('#confetti'), x = c?.getContext?.('2d'); if (!x) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2); let W = 0, H = 0;
  const size = () => { W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0) };
  size(); addEventListener('resize', size);
  const cols = ['#f7df98', '#d9ad4f', '#a87a24', '#fff3cc', '#7d3cc0', '#b48be0', '#ffffff'];
  const n = W < 600 ? 120 : 220, P = [];
  for (let i = 0; i < n; i++) {
    const side = i % 3, fromTop = side === 2;
    P.push({
      x: fromTop ? Math.random() * W : side === 0 ? -10 : W + 10,
      y: fromTop ? -20 - Math.random() * H * .4 : H * (.55 + Math.random() * .25),
      vx: fromTop ? (Math.random() - .5) * 2 : (side === 0 ? 1 : -1) * (4 + Math.random() * 9),
      vy: fromTop ? 1 + Math.random() * 2 : -(9 + Math.random() * 10),
      w: 5 + Math.random() * 6, h: 8 + Math.random() * 9, r: Math.random() * 6.3, vr: (Math.random() - .5) * .35,
      t: Math.random() * 6.3, c: cols[i % cols.length], round: Math.random() < .22
    });
  }
  const t0 = performance.now(), LIFE = 6200;
  const frame = now => {
    const el = now - t0, fade = el > LIFE - 1400 ? Math.max(0, (LIFE - el) / 1400) : 1;
    x.clearRect(0, 0, W, H);
    for (const p of P) {
      p.vy += .22; p.vx *= .985; p.vy *= .985; p.t += .06;
      p.x += p.vx + Math.sin(p.t) * .9; p.y += p.vy; p.r += p.vr;
      if (p.y > H + 30) continue;
      x.save(); x.globalAlpha = fade; x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
      if (p.round) { x.beginPath(); x.arc(0, 0, p.w / 2, 0, 6.3); x.fill() }
      else x.fillRect(-p.w / 2, -p.h / 2 * Math.abs(Math.cos(p.t)), p.w, p.h * Math.abs(Math.cos(p.t)) + 1);
      x.restore();
    }
    if (el < LIFE) requestAnimationFrame(frame); else { x.clearRect(0, 0, W, H); removeEventListener('resize', size); c.remove() }
  };
  requestAnimationFrame(frame);
}

/* ---------- whisper (rotating snippets while reading) ---------- */
const whisper = { pause: false, off: store.get('sta70-whisper-off', false), i: 0, pool: [] };
function startWhisper() {
  const w = $('#whisper'), body = $('#wBody');
  whisper.pool = shuffle(S.msgs.filter(m => m.quote.split(' ').length <= 24));
  if (!whisper.pool.length) return;
  let inHero = true, inForm = false;
  new IntersectionObserver(([e]) => { inHero = e.isIntersecting; if (inHero) w.classList.remove('on') }).observe($('.hero'));
  new IntersectionObserver(([e]) => { inForm = e.isIntersecting; if (inForm) w.classList.remove('on') }, { threshold: .15 }).observe($('#write'));
  const show = () => {
    if (whisper.off || whisper.pause || inHero || inForm || document.hidden) { w.classList.remove('on'); return }
    const m = whisper.pool[whisper.i++ % whisper.pool.length];
    w.classList.remove('on');
    setTimeout(() => { body.innerHTML = `\u201C${esc(m.quote)}\u201D<b>${esc(m.name)}</b>`; body.dataset.no = m.no; w.classList.add('on'); clearTimeout(whisper.t); whisper.t = setTimeout(() => w.classList.remove('on'), 7000) }, 600);
  };
  setInterval(show, 12000); setTimeout(show, 6000);
  $('#wX').addEventListener('click', () => { whisper.off = true; store.set('sta70-whisper-off', true); w.classList.remove('on') });
}

/* ---------- reveals ---------- */
function reveals() {
  if (!G) return;
  $$('.reveal').forEach(el => G.from(el, { y: 34, opacity: 0, duration: .95, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%' } }));
  G.from('#streams .stream, #traits .trait', { y: 30, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '#streams', start: 'top 85%' } });
  /* photos through the page: a slow rise and settle, nothing louder */
  $$('.sec-ph, .side-ph').forEach(el => {
    G.from(el, { y: 44, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
    G.fromTo(el.querySelector('img'), { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: .6 } });
  });
  $$('.il-fig').forEach(el => {
    const wide = matchMedia('(min-width: 701px)').matches;
    G.fromTo(el.querySelector('img'), wide ? { yPercent: -4, scale: 1.04 } : { scale: 1.08 }, { yPercent: wide ? 4 : 0, scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: .6 } });
    G.from(el.querySelector('figcaption'), { y: 26, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 60%' } });
  });
}

/* ---------- wiring ---------- */
document.addEventListener('click', e => {
  const ph = e.target.closest('[data-ph]'); if (ph) { openLb(ph.dataset.ph, ph.dataset.set); return }
  const t = e.target.closest('[data-no]'); if (t && !t.closest('#reader')) { openReader(t.dataset.no); return }
  const f = e.target.closest('[data-f]'); if (f) { S.filter = f.dataset.f; S.shown = 18; chips(); wall(); return }
  const p = e.target.closest('[data-p]'); if (p) { S.pf = p.dataset.p; S.pshown = 24; photos(); return }
  const pl = e.target.closest('[data-play]'); if (pl) { playing.add(pl.dataset.play); streams(); return }
  const v = e.target.closest('[data-v]'); if (v) { v.parentElement.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.v}?autoplay=1&amp;rel=0" title="Video message" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`; return }
});
$('#more').addEventListener('click', () => { S.shown += 18; wall() });
$('#pmore').addEventListener('click', () => { S.pshown += 36; photos(); window.ScrollTrigger?.refresh() });
let qt; $('#q').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { S.q = e.target.value; S.shown = 18; wall() }, 180) });
$('#rClose').addEventListener('click', closeReader);
dlg.addEventListener('close', () => { whisper.pause = false });
dlg.addEventListener('click', e => { if (e.target === dlg) closeReader() });
$('#rPrev').addEventListener('click', () => step(-1));
$('#rNext').addEventListener('click', () => step(1));
document.addEventListener('keydown', e => { if (!dlg.open) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) });
const nav = $('#nav'); const onScroll = () => nav.classList.toggle('solid', scrollY > 40); addEventListener('scroll', onScroll, { passive: true }); onScroll();
$('#shareWa').href = 'https://wa.me/?text=' + encodeURIComponent(`Celebrating Rev. Samuel Taiwo Adewole at 70. Read the tributes, watch live on 3 December and leave a message: ${BASE}`);
$('#copyLink').addEventListener('click', async e => { try { await navigator.clipboard.writeText(BASE); e.target.textContent = 'Link copied' } catch (err) { e.target.textContent = BASE } });

load().then(() => {
  hero(); day(); streams(); setInterval(streams, 30000);
  traits(); chips(); wall(); form(); chapters(); videos(); photos(); reveals(); startWhisper();
  const h = location.hash.match(/^#reason-(\d+)$/); if (h) openReader(h[1]);
  if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 400);
  /* Links such as /#reasons (the programme QR code) must land on the section even though content above it loads late. */
  const sec = !h && /^#[a-z][\w-]*$/i.test(location.hash) ? document.getElementById(location.hash.slice(1)) : null;
  if (sec) {
    let moved = false; const stop = () => { moved = true };
    ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, stop, { once: true, passive: true }));
    const land = () => { if (!moved) sec.scrollIntoView({ behavior: 'instant', block: 'start' }) };
    land(); setTimeout(land, 450); setTimeout(land, 1200);
    if (document.readyState === 'complete') setTimeout(land, 1800); else addEventListener('load', () => setTimeout(land, 60), { once: true });
  }
  const go = () => setTimeout(confetti, 900);
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
});
}
