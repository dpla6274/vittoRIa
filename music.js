/* 음악 페이지. 곡 목록과 글은 music-tracks.js 에 있어요. */
/* ================= 바꾸는 곳 ================= */
const PLAYLIST = 'https://youtube.com/playlist?list=PLPOv65CdoMiw&si=R1mKH4y3lfv6whMW';   // 유튜브 재생목록
const AUTOPLAY = true;       // 페이지에 들어오면 바로 노래를 틀지
/* ============================================= */

const $ = id => document.getElementById(id), G = $('g'), col = $('c');
const pad = n => String(n).padStart(2, '0');
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
$('sheet').src = MO ? 'img/note-mo.webp' : 'img/note-pc.webp';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ── 화면 맞춤 ── */
let V = 1000, boxW = 0, Z = 1, rise = 0;      // rise: 폰에서 종이가 올라오는 거리
function fit(){
  const s = (boxW || innerWidth) / (MO ? 390 : 1600); V = innerHeight / s; Z = s;
  G.style.transform = `translateY(${-Math.min(MO ? scrollY : 0, rise * s)}px) scale(${s})`;
  if (!MO) $('set').style.transform = `translateY(${(V - 792) / 2}px) scale(${Math.min(1, (V - 44) / 748)})`;
  col.style.top = (MO ? 338 : V > 1000 ? 88 + (V - 1000) * .25 : Math.max(36, V * .088)) + 'px';
  titleFit();
}
function titleFit(){
  const t = $('t'), max = MO ? 76 : Math.min(172, V * .2), min = MO ? 40 : 60;
  let f = max; for (;;){ t.style.fontSize = f + 'px'; const lines = Math.round(t.offsetHeight / (f * .93)); if ((lines <= 2 && t.scrollWidth <= t.clientWidth + 1) || f <= min) break; f -= MO ? 2 : 4; }
  // g, 쉼표처럼 아래로 내려오는 글자가 마지막 줄에 있으면 그만큼 더 띄운다
  const n = t.firstChild, r = document.createRange(); let top = -1, k = n ? n.length : 0;
  while (k > 0){ r.setStart(n, k - 1); r.setEnd(n, k); const b = r.getBoundingClientRect(); if (b.width){ if (top < 0) top = b.top; else if (top - b.top > b.height / 3) break; } k--; }
  pen.font = f + 'px Y'; const m = n ? pen.measureText(n.data.slice(k).trim()) : 0;
  t.style.marginBottom = (MO ? 12 : 24) + (m ? Math.max(0, m.actualBoundingBoxDescent - f * .03) : 0) + 'px';
  noteFit();
}
const pen = document.createElement('canvas').getContext('2d');
/* 글이 줄에 딱 맞게 끝나도록 종이 안의 높이를 32px(한 줄) 단위로 */
function noteFit(){
  const w = $('w'), l = $('l'), y0 = col.offsetTop + $('x').offsetTop + 38; rise = MO ? Math.max(0, y0 - 34 - V / 2) : 0; const y = y0 - rise, h = Math.max(96, Math.floor((V - y - 14) / 32) * 32);
  w.style.maxHeight = l.style.height = h + 'px'; w.classList.toggle('more', w.scrollHeight > h + 44); fade(); long();
  list.forEach(r => { const q = r.lastChild, m = q.previousSibling, room = l.clientWidth - m.offsetLeft - 4; m.style.fontSize = ''; if (m.offsetWidth > room) m.style.fontSize = Math.floor(parseFloat(getComputedStyle(m).fontSize) * room / m.offsetWidth * 10) / 10 + 'px';   // 긴 곡명은 조금 작게
    q.classList.toggle('no', q.offsetLeft + q.offsetWidth > l.clientWidth); });   // 잘리는 가수 이름은 숨김
}
/* 폰: 스크롤 하나로 종이를 올리고, 다 올라오면 그 안의 글을 넘긴다 */
const text_ = () => col.classList.contains('list') ? $('l') : $('w');
function long(){ if (!MO) return; const e = text_(); document.body.style.setProperty('--long', Math.ceil((V + rise + Math.max(0, e.scrollHeight - e.clientHeight)) * Z) + 'px'); roll(); }
function roll(){ const y = Math.max(0, scrollY) / Z; G.style.transform = `translateY(${-Math.min(y, rise) * Z}px) scale(${Z})`; text_().scrollTop = Math.max(0, y - rise); }
if (MO) addEventListener('scroll', roll, {passive: true});
const fade = () => { const l = $('l'), e = l.scrollHeight - l.clientHeight - l.scrollTop; l.style.setProperty('--a', Math.min(30, l.scrollTop) + 'px'); l.style.setProperty('--b', Math.min(34, Math.max(0, e)) + 'px'); };
$('l').addEventListener('scroll', fade, {passive: true});
on_('box', b => { boxW = b.W; fit(); });

/* ── 톤암: 축을 중심으로 돌고 들리는 모습을 원근에 맞게 계산 ── */
const ARM = (() => {
  const P = [[37.185501, 20.019638, -8.994398, 1626.225539], [5.703537, -19.890597, -37.66274, 1600.04338], [-0.001949, 0.006797, -0.007071, 1.004595]], X = 8, Y = 4.7, Z = 8.6, U = [-.6952, -.7188], O = [1606, 1214];       // 카메라, 축의 위치, 암이 놓인 방향
  const col3 = (th, up) => { const c = Math.cos(th), s = Math.sin(th), u = [U[0] * c - U[1] * s, U[0] * s + U[1] * c], cu = Math.cos(up), su = Math.sin(up);
    const e = [[u[0] * cu, u[1] * cu, su, 0], [-u[1], u[0], 0, 0], [X, Y, Z, 1]]; return P.map(r => e.map(v => r[0] * v[0] + r[1] * v[1] + r[2] * v[2] + r[3] * v[3])); };
  const mul = (a, b) => a.map(r => [0, 1, 2].map(j => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));
  const inv = m => { const [[a, b, c], [d, e, f], [g, h, i]] = m, D = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
    return [[e * i - f * h, c * h - b * i, b * f - c * e], [f * g - d * i, a * i - c * g, c * d - a * f], [d * h - e * g, b * g - a * h, a * e - b * d]].map(r => r.map(v => v / D)); };
  const back = mul(inv(col3(0, 0)), [[1, 0, O[0]], [0, 1, O[1]], [0, 0, 1]]);
  return (th, up) => { let m = mul([[1, 0, -O[0]], [0, 1, -O[1]], [0, 0, 1]], mul(col3(th, up), back)); const k = m[2][2]; m = m.map(r => r.map(v => v / k));
    return `matrix3d(${[m[0][0], m[1][0], 0, m[2][0], m[0][1], m[1][1], 0, m[2][1], 0, 0, 1, 0, m[0][2], m[1][2], 0, 1].map(v => +v.toFixed(8)).join()})`; };
})();
const PARK = .44, LIFT = .1;                  // 쉬는 자리까지의 각도, 들리는 각도
let th = PARK, up = 0, armRun = 0;
const pose = () => $('arm').style.transform = ARM(th, up);
const glide = (get, to, ms, id) => new Promise(done => { const [a, b] = get, t0 = performance.now();
  if (calm || ms <= 0){ th = to[0]; up = to[1]; pose(); return done(id === armRun); }
  const f = n => { if (id !== armRun) return done(false); const k = Math.min(1, Math.max(0, (n - t0) / ms)), e = k * k * (3 - 2 * k); th = a + (to[0] - a) * e; up = b + (to[1] - b) * e; pose(); k < 1 ? requestAnimationFrame(f) : done(true); };
  requestAnimationFrame(f); });
async function arm(to){                       // play: LP 위에 내려놓기 · up: 들기 · park: 제자리
  const id = ++armRun, goal = to === 'park' ? PARK : to === 'up' ? th > .02 ? PARK : 0 : 0;
  if (Math.abs(th - goal) > .01){ if (!await glide([th, up], [th, LIFT], 320 * (1 - up / LIFT), id) || !await glide([th, up], [goal, LIFT], 850, id)) return; }
  await glide([th, up], [goal, to === 'up' && goal === 0 ? LIFT : 0], to === 'up' ? 300 : 420, id);
}
pose();
/* LP: 천천히 돌기 시작하고 천천히 멈춘다 */
const disc = $('sp').animate({transform: ['rotate(0deg)', 'rotate(360deg)']}, {duration: 2400, iterations: Infinity}); disc.pause();
let rate = 0, want = 0, spinT = 0;
function spin(on){ want = on && !calm ? 1 : 0; if (spinT) return; spinT = setInterval(() => { rate = want > rate ? Math.min(1, rate + .08) : Math.max(0, rate - .07);
  if (rate > 0){ disc.playbackRate = rate; if (disc.playState !== 'running') disc.play(); } else disc.pause(); if (rate === want){ clearInterval(spinT); spinT = 0; } }, 60); }

/* ── 커버 자리의 영상: 옛날 필름처럼 ── */
let film = false, reveal = 0;
function screen_(on, now){ clearTimeout(reveal); document.body.classList.toggle('cut', !!now); document.body.classList.toggle('show', on); if (on && !film){ film = true; requestAnimationFrame(reel); } else if (!on) reveal = setTimeout(() => film = false, 1200); }
/* 유튜브 제목·버튼은 시작하고 4초쯤 떠 있다. 그동안 그 영상의 한 장면을 덮어 두었다가 진짜 영상으로 이어 준다 */
const still = $('still'); let bare = 0;
const frame = (id, big) => `https://i.ytimg.com/vi/${id}/${big ? 'maxres1' : 'hq1'}.jpg`;
const small = () => { if (still.src.includes('maxres1')) still.src = frame(vid[shown], false); };
still.onerror = small; still.onload = () => { if (still.naturalWidth <= 120) small(); };        // 큰 장면이 없는 영상은 작은 것으로
function cover_(){ clearTimeout(bare); still.classList.remove('off'); }
function setStill(i){ cover_(); still.removeAttribute('src'); still.classList.toggle('tall', TRACKS[i].film === '4:3'); still.src = frame(vid[i], true); }
const peek = i => { i = (i + TRACKS.length) % TRACKS.length; if (vid[i]) new Image().src = frame(vid[i], true); };       // 앞뒤 곡 장면은 미리
function soon(){ clearTimeout(reveal); clearTimeout(bare); const ok = () => { const d = player.getDuration(), t = player.getCurrentTime(); return vst === 1 && !(d && d - t < 4); };
  const open = n => { if (!ok()) return; if (still.complete && still.naturalWidth > 120 || n > 24) screen_(true); else reveal = setTimeout(() => open(n + 1), 100); };
  open(0); bare = setTimeout(() => { if (vst === 1) still.classList.add('off'); }, 4400); peek(cur + 1); if (!MO) peek(cur - 1); }
function frameVideo(i){ const [z, x, b] = TRACKS[i].view || [1, .5, 1.2], k = z * 1012 / 506; $('vid').style.transform = `translate(${500 - 900 * k * x}px,0) scale(${k})`; $('vid').style.filter = `grayscale(1) contrast(1.14) brightness(${b}) blur(${(.6 / k).toFixed(2)}px)`; }
const dust = $('du').getContext('2d'); dust.scale(.5, .5); let fr = 0, lastF = 0, scr = [];
function reel(n){
  if (!film) return; requestAnimationFrame(reel); if (n - lastF < 40 || !here) return; lastF = n;
  const q = n / 1000, r = Math.random, x = dust; fr++;
  $('sway').style.transform = `translate(${Math.sin(q * 2.1) * 1.1 + Math.sin(q * 5.3) * .5}px,${Math.sin(q * 1.7 + 1) * 1.4 + Math.sin(q * 6.1) * .6}px)`;
  $('gr').style.backgroundPosition = `${r() * 760 | 0}px ${r() * 760 | 0}px`; $('fl').style.opacity = .05 + .03 * Math.sin(q * 9) + .025 * Math.sin(q * 23 + 2);
  if (fr % 16 === 1) scr = [0, 1].filter(() => r() < .62).map(() => [r() * 1000, 1 + r() * 1.4, r() < .7]);
  x.clearRect(0, 0, 1000, 1000);
  for (const [X, w, c] of scr){ x.strokeStyle = c ? `rgba(240,228,200,${.22 + r() * .3})` : `rgba(10,6,4,${.3 + r() * .3})`; x.lineWidth = w; x.beginPath(); x.moveTo(X + r() * 3, 0); x.bezierCurveTo(X + 4, 330, X - 4, 660, X + r() * 4, 1000); x.stroke(); }
  for (let k = r() < .45 ? r() * 3 | 0 : 0; k--;){ x.fillStyle = r() < .6 ? 'rgba(10,6,4,.8)' : 'rgba(243,232,206,.8)'; x.beginPath(); x.ellipse(r() * 1000, r() * 1000, 1 + r() * 5, 1 + r() * 3, r() * 3, 0, 7); x.fill(); }
  if (r() < .04){ const X = r() * 1000, Y = r() * 1000; x.strokeStyle = 'rgba(10,6,4,.75)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X, Y); x.bezierCurveTo(X + r() * 90 - 45, Y + r() * 90 - 45, X + r() * 120 - 60, Y + r() * 120 - 60, X + r() * 140 - 70, Y + r() * 140 - 70); x.stroke(); }
}

/* ── 들어오고 나갈 때 ── */
let here = false;
on_('arrive', () => { here = true; if (AUTOPLAY && !playing && !byHand) begin(); });
let resume = 0;
on_('leave', () => { closeList(); if (MO) try { sessionStorage.song = JSON.stringify([cur, P.time()]); } catch (e) {} });       // 폰은 나가면 페이지가 닫히므로 듣던 자리를 적어 둔다
on_('left', () => { here = false; });
on_('stop', () => stopSound());

/* ── 곡 표시 ── */
let cur = 0;
const list = TRACKS.map((t, i) => { const r = document.createElement('a'); r.tabIndex = 0; r.innerHTML = `<u>${pad(i + 1)}</u><em>${esc(t.t)}</em><q>${esc(t.a)}</q>`;
  const pick = () => { closeList(); choose(i, 1); }; r.onclick = pick; r.onkeydown = e => { if (e.key === 'Enter') pick(); }; $('l').appendChild(r); return r; });
/* 종이에 적기: 비토리오의 수첩 [ ] 은 손글씨로, 나머지는 타자기로 */
function words(t){
  const o = [], add = (c, s) => s && o.push([c, s]); add('sub ty', t.sub);
  for (const L of t.lines) if (L[0] === 'v'){ add('v hw gap', L[1]); add('ko hw', L[2]); } else if (L[0] === 'o'){ add('en ty gap', `‘${L[1]}’`); add('ko ty', L[2]); }
    else if (L[0] === 's'){ add('en ty gap', `"${L[2]}"`); add('ko ty', L[3]); } else if (L[0] === 'p') add('p ty gap', L[1]); else if (L[0] === 'n') add('n ty gap', L[1]);
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647 - .5, w = $('w'); w.textContent = '';
  for (const [c, text] of o){ const e = document.createElement('div'); e.className = c; const pen = c.includes('hw');
    text.split(' ').forEach((q, k) => { if (k) e.append(' '); const d = document.createElement('span');
      if (pen){ d.textContent = q; d.style.transform = `translateY(${(r() * 2.2).toFixed(2)}px) rotate(${(r() * 1.5).toFixed(2)}deg)`; }
      else for (const ch of q){ const i = document.createElement('i'), h = (i.textContent = ch, r()); i.style.width = /[가-힣]/.test(ch) ? '.965em' : /[.,'"’‘“”!?]/.test(ch) ? '.42em' : ''; i.style.transform = `translate(${(r() * .7).toFixed(2)}px,${(r() * 1.5).toFixed(2)}px) rotate(${(r() * 2).toFixed(2)}deg)`; if (h > .36) i.style.webkitTextStroke = '.35px'; d.append(i); }
      e.append(d); }); w.append(e); }
}
function showTrack(i, dir = 0){
  const y0 = $('x').offsetTop, up_ = MO && scrollY >= (rise - 2) * Z; cur = i; const t = TRACKS[i]; $('t').textContent = t.t; $('t').setAttribute('aria-label', t.t + ' — 첫 페이지로'); $('a').innerHTML = `<b>${pad(i + 1)}</b>${esc(t.a)}`; words(t); $('w').scrollTop = 0;
  list.forEach((r, k) => r.classList.toggle('on', k === i)); titleFit(); if (up_ && scrollY > 0) scrollTo(0, rise * Z);
  if (!dir || calm) return; const d = y0 - $('x').offsetTop, o = {duration: 420, easing: 'cubic-bezier(.3,0,.2,1)'};
  $('now').animate({opacity: [0, 1]}, {duration: 320}); $('w').animate({opacity: [0, 1]}, {duration: 420}); if (d) for (const e of [$('x'), document.querySelector('.bar')]) e.animate({transform: [`translateY(${d}px)`, 'none']}, o);   // 제목 길이가 달라지면 종이가 미끄러져 자리를 잡는다
}
{ let s = [0, 0]; if (MO) try { s = JSON.parse(sessionStorage.song || '[0,0]'); } catch (e) {} showTrack(TRACKS[s[0]] ? s[0] : 0); resume = s[1]; }
document.fonts.ready.then(titleFit);

/* 제목은 첫 페이지로, 가수 이름은 올리면(폰은 누르면) 곡 목록을 연다. */
const songs = $('a');
function setList(open){
  const was = col.classList.contains('list');
  col.classList.toggle('list', open);
  songs.setAttribute('aria-expanded', String(open));
  $('l').toggleAttribute('inert', !open);
  $('w').toggleAttribute('inert', open);
  if (open){
    const r = list[cur];
    const mid = Math.round((r.offsetTop - $('l').clientHeight / 2) / 32) * 32;
    if (MO){ long(); scrollTo({top: (rise + Math.max(0, mid)) * Z, behavior: calm ? 'auto' : 'smooth'}); } else $('l').scrollTop = mid;
    fade();
  } else if (MO && was){ const top = Math.min(scrollY, rise * Z); long(); scrollTo(0, top); }
}
function closeList(){
  if ($('l').contains(document.activeElement)) songs.focus({preventScroll:true});
  setList(false);
}
songs.addEventListener('mouseenter', () => { if (!MO && !col.classList.contains('list')) setList(true); });
col.addEventListener('mouseleave', () => { if (!MO) closeList(); });
$('t').addEventListener('mouseenter', () => { if (!MO) closeList(); });
let byTouch = false; songs.addEventListener('pointerdown', e => { byTouch = e.pointerType === 'touch'; });
songs.addEventListener('click', () => { setList(MO || byTouch ? !col.classList.contains('list') : true); });
songs.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); setList(!col.classList.contains('list')); } });
window.escBusy = () => col.classList.contains('list');
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && col.classList.contains('list')){ closeList(); songs.focus({preventScroll:true}); }
});
$('t').addEventListener('click', e => { go('index.html'); });
$('t').addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go('index.html'); }
});

/* ═════════ 유튜브 ═════════ */
const listId = (PLAYLIST.match(/[?&]list=([\w-]+)/) || [])[1];
const ytIdOf = u => { const m = (u || '').match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/); return m ? m[1] : null; };
let vst = -1, player = null, ready = false, queued = null, vid = TRACKS.map(t => ytIdOf(t.youtube)), loaded = -1, playing = false;
function boot(){
  window.onYouTubeIframeAPIReady = () => {
    player = new YT.Player('yt', {
      width: 900, height: 506, host: 'https://www.youtube-nocookie.com',
      playerVars: {listType: 'playlist', list: listId, playsinline: 1, controls: 0, disablekb: 1, rel: 0, fs: 0, iv_load_policy: 3, cc_load_policy: 0, autoplay: 0},
      events: {
        onReady: () => { player.setVolume(vol * 100 / 7); player.cuePlaylist({listType: 'playlist', list: listId}); waitList(0); },
        onStateChange: e => {
          vst = e.data; if (vst === 1 && off){ player.pauseVideo(); return; } if (vst === 1) soon(); else if (vst === 2 || vst === 0) screen_(false, 1);
          if (useFile) return;      // 직접 올린 음원이 나오는 중이면 유튜브 신호는 무시
          const S = YT.PlayerState;
          if (e.data === S.PLAYING) setPlaying(true);
          else if (e.data === S.PAUSED) setPlaying(false);
          else if (e.data === S.ENDED){ setPlaying(false); next(); }
        },
        onError: () => { vst = -1; screen_(false, 1); if (useFile) return; setPlaying(false); if (location.protocol !== 'file:') next(); }   // 폴더에서 바로 열면 유튜브가 안 나온다. 그때는 커버 그대로
      }
    });
  };
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
}
function waitList(n){
  const l = player.getPlaylist && player.getPlaylist();
  if (l && l.length){ assign(l); ready = true; if (queued){ const q = queued; queued = null; q(); } return; }
  if (n < 60) setTimeout(() => waitList(n + 1), 250);
}
/* 재생목록 영상 ↔ 곡: 기본은 순서대로, 영상 제목을 받아오면 제목이 맞는 것끼리 */
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 1 && !['the','in','of','no','op','a','to','you'].includes(w));
function assign(list){
  TRACKS.forEach((t, i) => { if (!vid[i]) vid[i] = list[i] || null; });
  const free = TRACKS.map(t => !ytIdOf(t.youtube));
  Promise.all(list.map(id => fetch('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id))
    .then(r => r.json()).then(j => [id, j.title || '']).catch(() => [id, ''])))
  .then(pairs => {
    const used = new Set(), nx = vid.slice();
    TRACKS.forEach((t, i) => {
      if (!free[i]) return; const want = norm(t.t); let best = null, score = 0;
      for (const [id, title] of pairs){ if (used.has(id) || !title) continue;
        const got = norm(title), hit = want.filter(w => got.includes(w)).length / (want.length || 1);
        if (hit > score){ score = hit; best = id; } }
      if (best && score >= .6){ nx[i] = best; used.add(best); }
    });
    if (used.size >= Math.min(8, TRACKS.length / 2)) vid = nx;
  });
}
const whenReady = fn => ready ? fn() : (queued = fn);

/* ── 직접 올린 음원 (music-tracks.js 에서 file:'assets/music/파일.mp3') → 광고 없음 ── */
const audio = new Audio(); audio.preload = 'auto';
audio.addEventListener('play', () => setPlaying(true));
audio.addEventListener('pause', () => setPlaying(false));
audio.addEventListener('ended', () => { setPlaying(false); next(); });
// 음원 파일을 못 찾으면 그 곡은 유튜브로 대신 재생
const noFile = new Set();
audio.addEventListener('error', () => { const i = cur; if (!TRACKS[i].file || noFile.has(i)) return; noFile.add(i); useFile = false; loaded = -1; play(i); });
let useFile = false, cutT = 0, shown = -1;     // shown: 유튜브 화면에 올라가 있는 곡
/* 유튜브/음원 어느 쪽이든 같은 방식으로 다루기 */
const P = {
  dur: () => useFile ? (audio.duration || 0) : (player && player.getDuration ? player.getDuration() : 0),
  time: () => useFile ? audio.currentTime : (player && player.getCurrentTime ? player.getCurrentTime() : 0),
  seek: s => { if (useFile) audio.currentTime = s; if (player && player.seekTo && loaded === shown){ cover_(); player.seekTo(s, true); bare = setTimeout(() => { if (vst === 1) still.classList.add('off'); }, 4400); } },
  pause: () => { screen_(false, 1); clearTimeout(cutT); cutT = setTimeout(() => player && player.pauseVideo && player.pauseVideo(), 190); if (useFile) audio.pause(); },   // 커버가 덮인 다음에 영상이 멈춘다
  play: () => { clearTimeout(cutT); cover_(); if (useFile) audio.play().catch(() => {}); if (player && player.playVideo && loaded === shown) player.playVideo(); },
  vol: v => { audio.volume = v / 100; if (player && player.setVolume) player.setVolume(v); },
  ok: () => useFile || !!(player && player.getDuration)
};

/* ── 재생 ── */
let raf = 0, byHand = false, poke = 0;     // byHand: 직접 멈춘 상태
function setPlaying(p){
  playing = p; col.classList.toggle('on-air', p); clearInterval(raf); clearTimeout(calmT);
  startT = p || byHand ? 0 : startT;
  if (p && resume > 2){ const t = resume; resume = 0; setTimeout(() => P.seek(t), 0); }
  if (p){ tell({playing: 1}); byHand = false; raf = setInterval(paint, 250); arm('play'); spin(true); }
  else calmT = setTimeout(() => { if (!playing && !starting()){ arm('up'); spin(false); } }, byHand ? 0 : 500);
  paint();
}
let calmT = 0, startT = 0; const starting = () => performance.now() < startT;
/* 노래를 틀기 시작: 바늘을 옮기고 LP를 돌린다. 끝내 소리가 안 나면 도로 멈춘다 */
function warm(){ clearTimeout(calmT); startT = performance.now() + 7000; spin(true); calmT = setTimeout(() => { startT = 0; if (!playing){ arm('up'); spin(false); } }, 7000); }
function play(i){
  off = false; warm(); clearTimeout(cutT);
  if (TRACKS[i].file && !noFile.has(i)){
    useFile = true; if (loaded !== i){ loaded = i; audio.src = encodeURI(TRACKS[i].file); }
    audio.play().catch(() => { startT = 0; if (!playing){ arm('up'); spin(false); } });
    whenReady(() => { if (!useFile || loaded !== i || !vid[i]) return; player.mute(); load_(i); });   // 영상은 소리 없이 그림만
    return;
  }
  if (useFile){ useFile = false; audio.pause(); }
  whenReady(() => { const id = vid[i]; if (!id) return next(); player.unMute(); loaded = i; load_(i); });
}
function load_(i){ if (shown !== i){ screen_(false, 1); shown = i; setStill(i); frameVideo(i); player.loadVideoById(vid[i]); } else { cover_(); player.playVideo(); } }
let off = false;                           // 다른 페이지로 나가 있는 동안은 아무것도 틀지 않는다
function stopSound(){ off = true; queued = null; startT = 0; clearTimeout(poke); clearTimeout(calmT); P.pause(); setPlaying(false); arm('up'); spin(false); }
function choose(i, dir = 0){ byHand = false; resume = 0; if (i !== cur && !useFile && playing) player.pauseVideo(); if (th < .02) arm('up'); showTrack(i, dir); play(i); if (th > .02) arm('play'); }
const step = d => choose((cur + d + TRACKS.length) % TRACKS.length, d);
let errs = 0; const next = () => { if (!off && errs++ < TRACKS.length) step(1); };
function toggle(){ if (playing){ byHand = true; P.pause(); setPlaying(false); } else { off = byHand = false; if (loaded !== cur || !P.ok()) play(cur); else { warm(); P.play(); } arm('play'); } }
/* 브라우저가 소리를 막으면, 화면을 처음 누를 때 시작한다 */
function begin(){
  off = false; arm('play'); spin(true); warm(); clearTimeout(poke); setTimeout(() => { if (!off && !playing && !byHand) play(cur); }, calm ? 0 : 1300);      // 바늘이 내려앉으면 소리가 난다
  const first = e => { if (!off && !playing && !byHand && !(e.target.closest && e.target.closest('#disc,#arm,#now,#l,button'))) play(cur); };
  poke = setTimeout(() => { if (!playing && !byHand) document.addEventListener('pointerup', first, {once: true}); }, 3800);
}
$('bPlay').onclick = toggle; $('bNext').onclick = () => step(1);
$('bPrev').onclick = () => { if (P.ok() && P.time() > 4) P.seek(0); else step(-1); };
document.addEventListener('keydown', e => { if (e.key === ' ' && !e.target.closest('button,[role=slider],#now,#l')){ e.preventDefault(); toggle(); } });

/* ── 재생바 ── */
const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + pad(s % 60); };
function paint(){ if (!P.ok()) return; const d = P.dur() || 0, t = P.time() || 0, k = d ? Math.min(1, t / d) : 0; if (t > 2) errs = 0; if (d && d - t < 1.3 && document.body.classList.contains('show')) screen_(false);
  $('fill').style.width = $('tick').style.left = k * 100 + '%'; $('tm').textContent = fmt(t) + ' / ' + fmt(d); $('track').setAttribute('aria-valuenow', Math.round(k * 100)); }
function seekAt(x){ if (!P.ok() || loaded < 0) return; const r = $('track').getBoundingClientRect(); P.seek(Math.min(1, Math.max(0, (x - r.left) / r.width)) * P.dur()); setTimeout(paint, 60); }
$('track').addEventListener('pointerdown', e => { seekAt(e.clientX); $('track').setPointerCapture(e.pointerId); $('track').onpointermove = v => seekAt(v.clientX); });
$('track').addEventListener('pointerup', () => $('track').onpointermove = null); $('track').addEventListener('pointercancel', () => $('track').onpointermove = null);
$('track').addEventListener('keydown', e => { const d = {ArrowRight: 5, ArrowLeft: -5}[e.key]; if (d && P.ok() && loaded >= 0){ P.seek(Math.max(0, P.time() + d)); e.preventDefault(); } });

/* ── 음량 7칸 (PC) ── */
let vol = 5;
const bars = [5, 7, 9, 11, 13, 15, 17].map((h, k) => { const s = document.createElement('s'); s.style.setProperty('--h', h + 'px'); s.onclick = () => setVol(vol === k + 1 ? k : k + 1); $('vol').appendChild(s); return s; });
function setVol(v){ vol = Math.max(0, Math.min(7, v)); bars.forEach((b, k) => b.classList.toggle('on', k < vol)); $('vol').setAttribute('aria-valuenow', vol); P.vol(vol * 100 / 7); }
setVol(vol);
$('vol').addEventListener('wheel', e => { e.preventDefault(); setVol(vol - Math.sign(e.deltaY)); }, {passive: false});
$('vol').addEventListener('keydown', e => { const d = {ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1}[e.key]; if (d){ e.preventDefault(); setVol(vol + d); } });

fit(); addEventListener('resize', fit); boot();
