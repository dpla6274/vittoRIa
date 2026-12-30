/* 신문. 윗부분(제호·재생바·큰 제목)은 그대로 있고 아래 지면만 1면 → 3면 → 4면으로 넘어간다 */
const $ = id => document.getElementById(id), Z = $('z'), GV = GALLERY.v;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const hot = (list, dx = 0) => list.map(([u, x, y, w, h]) => {
  const to = u === 'hand' ? HAND || '#story' : u === 'foot' ? FOOT : u, name = u === 'hand' ? '이야기 읽기' : u === 'foot' ? 'PLATTSBURGH 1941' : NEWS.t[u] || '';
  return `<a class="h" href="${to}"${to[0] === '#' || /^\w+\.html/.test(to) ? '' : ' target="_blank" rel="noopener"'} aria-label="${name.replace(/"/g, '&quot;')}" style="left:${x - dx}px;top:${y}px;width:${w}px;height:${h}px"></a>`;
}).join('');
// 첫 사진은 모바일 기사 또는 PC 사진란의 머릿사진으로 한 번만 표시한다.
const firstGroup=GALLERY.groups[0];
const gallery = GALLERY.groups.slice(1).map(g => `<div class="gr" style="aspect-ratio:${g.r}"><img src="news/gallery/${g.src}?${GV}" alt="" loading="lazy" draggable="false" style="aspect-ratio:${g.r}">` +
  g.a.map(([u, t, x, y, w, h]) => `<a class="h" href="${u}" target="_blank" rel="noopener" title="${t.replace(/"/g, '&quot;')}" aria-label="${t.replace(/"/g, '&quot;')}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></a>`).join('') + '</div>').join('');
const player = `<div id="pl"><button id="bp" aria-label="재생 / 정지"><svg class="i-pause" width="13" height="13" viewBox="0 0 12 12"><path d="M2.5 1.5h2.6v9H2.5zM6.9 1.5h2.6v9H6.9z"/></svg><svg class="i-play" width="13" height="13" viewBox="0 0 12 12"><path d="M2.5 1v10L10.5 6z"/></svg></button><div class="tr" id="track" role="slider" tabindex="0" aria-label="재생 위치" aria-valuemin="0" aria-valuemax="100"><b id="tick"></b></div><span id="tm">0:00 / 0:00</span></div>`;

const newsDay=new Date(),dateKey=(newsDay.getMonth()+1)*100+newsDay.getDate();
const snowDay=dateKey===1231||dateKey===101;
function leadPhoto(index=0){
 const group=GALLERY.groups[0]; if(!group?.a.length)return '';
 const [url,title,x,y,w,h]=group.a[index];
 const pos=(n,k)=>k>=100?50:n*100/(100-k);
 return '<a class="lead" target="_blank" rel="noopener" href="'+url+'" aria-label="'+title.replace(/"/g,'&quot;')+'" style="--ratio:'+group.r*w/h+';background-image:url(news/gallery/'+group.src+'?'+GV+');background-size:'+10000/w+'% '+10000/h+'%;background-position:'+pos(x,w)+'% '+pos(y,h)+'%"></a>'
}
function openingPhotos(){
 if(!firstGroup)return '';
 const count=firstGroup.a.length;
 const photos=firstGroup.a.map((_,i)=>leadPhoto(i));
 if(MO)return photos.slice(1).join('');
 if(count<2)return photos[0];
 const [,,x,y,w,h]=firstGroup.a[0],ratio=firstGroup.r*w/h;
 if(ratio>=1.18)return '<div class="leadwide">'+photos[0]+'</div><div class="others">'+photos.slice(1).join('')+'</div>';

 return '<div class="opening">'+photos[0]+'<div class="partner">'+photos[1]+'<div class="others">'+photos.slice(2).join('')+'</div></div></div>';
}
/* 글씨 그림에서 그 제목 자리만 잘라 붉게 덮을 준비 */
function inked(){
 for(const a of Z.querySelectorAll('.pg .h,#up')){
  if(a.closest('#gal'))continue; const p=a.previousElementSibling;
  if(p&&p.href===a.href){a.classList.add('text');continue}      // 본문까지 눌리는 기사는 본문 대신 제목만 붉게
  const box=a.parentElement,img=box.querySelector('img');if(!img)continue;
  a.style.setProperty('--ink','url("'+img.src+'") -'+parseFloat(a.style.left)+'px -'+parseFloat(a.style.top)+'px / '+img.offsetWidth+'px '+parseFloat(img.style.height)+'px no-repeat');
 }
}
function decorate(){
 inked();
 const link=Z.querySelector('a[aria-label="Happy 31"]');
 if(!link||link.classList.contains('anniversary'))return;
 link.classList.add('anniversary');
 const panel=link.closest('.pg');
 const x=parseFloat(link.style.left),y=parseFloat(link.style.top),w=parseFloat(link.style.width),h=parseFloat(link.style.height);
 if(snowDay){
   const ad=document.createElement('button');
   ad.className='mercury';ad.setAttribute('aria-label','Mercury — 눈길의 사진 보기');
   Object.assign(ad.style,{top:(y+h+5)+'px',left:x+'px',width:w+'px',bottom:'8px'});
   ad.onclick=()=>{const pop=$('snow');$('snowFlip').setAttribute('aria-pressed','false');pop.showModal()};
   const img=panel.querySelector('img');
   ad.style.setProperty('--ink','url("'+img.src+'") -'+x+'px -'+(y+h+5)+'px / '+img.offsetWidth+'px '+parseFloat(img.style.height)+'px no-repeat');
   ad.style.setProperty('--cut',(MO?17:2+(h-24)*.93)+'px');      // 광고 위의 구분선은 빼고 테두리부터 붉게
   if(dateKey===1231)ad.classList.add('birthday');
   panel.appendChild(ad)
 }
}
function mobileFront(){
 const split=(key,name,year,y,h)=>'<a href="'+(key==='hand'?HAND||'#story':FOOT)+'"><div style="background-position:-8px -'+y+'px;height:'+h+'px"></div>'+name+' <span>'+year+'</span></a>';
 return '<section id="feature"><div class="leadrow"><div class="leadtext"><b>SILVIO</b><strong>TAKES CONTROL</strong>Gunfire broke the quiet of the Upper East Side shortly after midnight yesterday when a battle erupted at the Salvatore mansion.</div><div class="leadwrap">'+leadPhoto()+'<i>M. — No harm will come to you.</i></div></div><div id="split">'+split('hand','MANHATTAN',1940,426,92)+split('foot','PLATTSBURGH',1941,524,87)+'</div></section>'
}

let pg = 0, view = 0, cur = null, gs = 0;           // pg: 0 = 1면, 1 = 3면, 2 = 4면
const NAMES = ['', '3', '4'];

/* ── PC: 창 비율에 맞는 판을 골라 폭에 꽉 채운다 ── */
function pc(){
  const s0 = innerWidth / 1600, need = innerHeight / s0, L = NEWS.pc;
  let e = L[0]; for (const k of L) if (Math.abs(Math.log(k.H / need)) < Math.abs(Math.log(e.H / need))) e = k;
  const L_ = e.H - e.T, sy = Math.min(1.045, Math.max(.955, need / e.H)), s = need / sy < L[0].H * .955 ? innerHeight / (e.H * .955) : s0;
  if (cur !== e){
    cur = e; view = L_; gs = $('gal') ? $('gal').scrollTop / $('gal').clientWidth : 0;
    const three = e.T > 300, up = [500, 5, 600, 88];
    const head = document.createElement('div'); if (!$('head')){
      Z.innerHTML = `<div id="head"><img id="hi" alt="" draggable="false"><a class="h" id="up" href="#up" aria-label="The New York Times. 앞으로"></a>${player}</div><div id="view"><div id="roll"></div></div>`; wire(); }
    $('hi').src = `news/head-${three ? 3 : 2}.webp`; $('hi').style.height = e.T + 'px'; $('head').style.height = e.T + 'px';
    Object.assign($('up').style, {left: '390px', top: '4px', width: '820px', height: (three ? 118 : 88) + 'px'});
    Object.assign($('pl').style, {left: '34px', right: '34px', top: (three ? 137 : 104) + 'px', height: '26px'});
    $('view').style.height = L_ + 'px';
    const x0 = e.x - 4, page = n => `<div class="pg" style="height:${L_}px"><img src="news/page${n}-${e.H}.webp" alt="" draggable="false" style="height:${L_}px">${hot(e['p' + n])}</div>`;
    $('roll').innerHTML = `<div class="pg" style="height:${L_}px"><div id="gal" style="width:${e.g}px;height:${L_ - 18}px">${openingPhotos()}${gallery}</div><div style="position:absolute;left:${x0}px;top:0;width:${1600 - x0}px;height:${L_}px"><img src="news/front-${e.H}.webp" alt="" draggable="false" style="height:${L_}px">${hot(e.f, x0)}</div></div>${page(3)}${page(4)}`;
    decorate();
    $('gal').scrollTop = gs * e.g; gs = 0; ta && ta.cancel(); seat();
  }
  Z.style.transform = `scale(${s},${s * (s === s0 ? sy : innerHeight / (e.H * s))})`; Z.style.marginLeft = (innerWidth - 1600 * s) / 2 + 'px';
}
let ta = null; const y = n => `translateY(${-view * n}px)`, seat = () => $('roll').style.transform = y(pg);
function turn(n, quick){
  n = Math.max(0, Math.min(2, n)); if (n === pg) return;
  const from = y(pg); pg = n; seat(); if (ta) ta.cancel(); if (quick || calm) return;
  ta = $('roll').animate({transform: [from, y(n)]}, {duration: 850, easing: 'cubic-bezier(.65,0,.25,1)'});
}

/* ── 폰: 전부 세로로 이어서 읽는다 ── */
function mo(){
  Z.style.zoom = innerWidth / 390; if ($('head')) return;
  const m = NEWS.mo;
  Z.innerHTML = `<div id="head"><img src="news/mo-head.webp" alt="" style="height:${m.head}px" draggable="false"><a class="h" id="up" href="#up" aria-label="The New York Times. 앞으로" style="left:16px;top:8px;width:358px;height:58px"></a>${player}</div><div id="roll"></div>`;
  Object.assign($('pl').style, {left: '20px', right: '20px', top: '80px', height: '28px'}); wire();
  const mast=$('head').querySelector('img');mast.style.clipPath='inset(0 0 369px 0)';
  for(const [y,H] of [[120,40],[165,38],[210,43]]){
    const clip=document.createElement('div');clip.className='cut';
    clip.style.top=(y===120?114:y===165?151:187)+'px';clip.style.transform='scaleY(.84)';clip.style.transformOrigin='top';clip.style.height=H+'px';clip.innerHTML='<img src="news/mo-head.webp" alt="" style="top:-'+y+'px">';$('head').appendChild(clip)
  }
  $('head').insertAdjacentHTML('beforeend','<div id="deckline">GIANCARLO SALVATORE MISSING,<small>SILVIO REPORTEDLY ASSUMES TEMPORARY CONTROL</small></div>');
  lay();
}
function lay(){
  const m = NEWS.mo, part = (src, [H, r]) => `<div class="pg" style="height:${H}px"><img src="news/${src}.webp" alt="" style="height:${H}px" loading="lazy" draggable="false">${hot(r)}</div>`;
  $('roll').innerHTML = pg ? m.story.map((q, i) => part('mo-story-' + (i + 1), q)).join('') : mobileFront()+'<div id="gal">'+openingPhotos()+gallery+'</div><div class="below"><div class="pg" style="height:860px"><img src="news/mo-front.webp" alt="" style="height:1498px"></div><div class="pg" style="height:245px"><img src="news/mo-front.webp" alt="" style="height:1498px;margin-top:-1253px"></div></div>';
  decorate();
}
function show(n, quick){
  if (!MO) return turn(n, quick); n = n ? 1 : 0; if (n === pg) return; pg = n; const back = scrollY; lay(); scrollTo(0, 0);
  if (!quick && !calm) $('roll').animate({transform: ['translateY(60vh)', 'none']}, {duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)'});
}
const goTo = (n, quick) => { const was = pg; show(n, quick); if (pg !== was) tell({sub: NAMES[pg]}); };
on_('sub', s => show(Math.max(0, NAMES.indexOf(String(s)))));
on_('left', () => show(0, true));

document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); e.stopImmediatePropagation();
  if (a.hash === '#story') goTo(1); else if (pg) goTo(0); else go('index.html');
}, true);

/* 휠·키보드·손가락으로 면 넘기기 (갤러리 위에서는 갤러리만 움직인다) */
if (!MO){
  let lock = 0, sum = 0, idle = 0;
  const flip = d => { if (pg) goTo(pg + d); };                       // 1면에서는 스크롤로 넘어가지 않는다. 이야기 면은 손 사진을 눌러야 열린다
  addEventListener('wheel', e => {
    if ($('snow').open || e.ctrlKey) return; if (pg === 0 && e.target.closest('#gal')) return;
    const now = performance.now(); if (now - idle > 180) sum = 0; idle = now; if (now < lock) return; sum += e.deltaY;
    if (Math.abs(sum) > 30){ flip(Math.sign(sum)); sum = 0; lock = now + 1000; }
  }, {passive: true});
  addEventListener('keydown', e => { if ($('snow').open || e.target.closest('#track')) return; const d = {ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1}[e.key]; if (d){ e.preventDefault(); flip(d); } if (e.key === ' ' && !e.target.closest('button,a')){ e.preventDefault(); toggle(); } });
  let ty = null; addEventListener('touchstart', e => ty = $('snow').open || pg === 0 && e.target.closest('#gal') ? null : e.touches[0].clientY, {passive: true});
  addEventListener('touchend', e => { if (ty == null) return; const d = ty - e.changedTouches[0].clientY; if (Math.abs(d) > 50) flip(Math.sign(d)); });
}

/* ── 재생바 ── */
let eng = null, loading = null, playing = false, tick = 0;
const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const paint = () => { if (!eng) return; const d = eng.dur() || 0, t = eng.time() || 0; $('tick').style.left = (d ? Math.min(100, t / d * 100) : 0) + '%'; $('tm').textContent = fmt(t) + ' / ' + fmt(d); };
const state = p => { playing = p; $('pl').classList.toggle('on', p); clearInterval(tick); if (p){ tell({playing: 1}); tick = setInterval(paint, 250); } paint(); };
function engine(){
  if (loading) return loading; const id = (SONG.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/) || [])[1];
  return loading = new Promise(done => {
    if (!id){ const a = new Audio(SONG); a.volume = VOLUME / 100; a.loop = true; a.onplay = () => state(true); a.onpause = () => state(false); a.onloadedmetadata = paint; return done(eng = {play: () => a.play().catch(() => {}), pause: () => a.pause(), time: () => a.currentTime, dur: () => a.duration, seek: s => a.currentTime = s}); }
    window.onYouTubeIframeAPIReady = () => { const p = new YT.Player('yt', {width: 200, height: 200, videoId: id, playerVars: {playsinline: 1, controls: 0, disablekb: 1, rel: 0}, events: {
      onReady: () => { p.setVolume(VOLUME); done(eng = {play: () => p.playVideo(), pause: () => p.pauseVideo(), time: () => p.getCurrentTime(), dur: () => p.getDuration(), seek: s => p.seekTo(s, true)}); paint(); },
      onStateChange: e => { if (e.data === 1) state(true); else if (e.data === 2) state(false); else if (e.data === 0){ p.seekTo(0); p.playVideo(); } }, onError: () => state(false)}}); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
  });
}
const toggle = () => engine().then(e => playing ? e.pause() : e.play());
on_('arrive', () => { if (SONG) engine(); });
on_('stop', () => { if (playing && eng) eng.pause(); });
function wire(){
  $('bp').onclick = toggle; const T = $('track'), at = x => engine().then(e => { const r = T.getBoundingClientRect(); e.seek(Math.min(1, Math.max(0, (x - r.left) / r.width)) * (e.dur() || 0)); setTimeout(paint, 60); });
  T.onpointerdown = e => { T.setPointerCapture(e.pointerId); at(e.clientX); T.onpointermove = v => at(v.clientX); }; T.onpointerup = T.onpointercancel = () => T.onpointermove = null;
  T.onkeydown = e => { const d = {ArrowRight: 5, ArrowLeft: -5}[e.key]; if (d && eng){ e.preventDefault(); eng.seek(Math.max(0, eng.time() + d)); } };
}
const fit = MO ? mo : pc; fit(); addEventListener('resize', fit);

window.escBusy=()=>$('snow').open;
$('snowFlip').onclick=()=>{const b=$('snowFlip');b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')};
$('snow').addEventListener('click', e=>{if(e.target===$('snow')) $('snow').close()});
on_('leave',()=> $('snow').close());
