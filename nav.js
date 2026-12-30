/* 모든 페이지가 같이 쓰는 이동 코드. index.html(큰 종이) 안에서 열린다. */
const PAGE = location.pathname.split('/').pop().replace('.html', '');
if (parent === window) location.replace('index.html#' + PAGE);      // 혼자 열리면 큰 종이로
const MO = /[?&]m=1/.test(location.search);                         // 세로 화면(폰)인지
document.documentElement.classList.add(MO ? 'mo' : 'pc');
const tell = m => parent.postMessage({from: PAGE, ...m}, '*');
/* 사이트 안의 페이지면 카메라가 이동하고, 다른 주소면 그 주소로 간다 */
function go(u){
  if (!u) return;
  const m = /^(?:\.\/)?(index|main|maria|vittorio|music|news)\.html/.exec(u);
  tell(m ? {go: m[1] === 'index' ? 'main' : m[1]} : {ext: new URL(u, location.href).href});
}
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a || a.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault(); go(a.getAttribute('href'));
});
const HEAR = {};                                                    // arrive · leave · left · stop · sub
const on_ = (k, f) => (HEAR[k] = HEAR[k] || []).push(f);
addEventListener('message', e => { if (e.source === parent && e.data) for (const k in e.data) (HEAR[k] || []).forEach(f => f(e.data[k])); });
/* 닫히기 전에 그림 메모리를 바로 돌려준다 */
window.bye = () => { for (const c of document.querySelectorAll('canvas')){ try { const g = c.getContext('webgl'), x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) {} c.width = c.height = 0; } for (const a of document.images) a.removeAttribute('src'); };
addEventListener('load', () => tell({ready: 1}));
/* Esc: 열려 있는 것(곡 목록·선물·수첩·사진)이 있으면 그것만 닫고, 없으면 첫 페이지로 */
let escHeld = false;
addEventListener('keydown', e => { if (e.key === 'Escape') escHeld = !!(window.escBusy && window.escBusy()); }, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && !escHeld) tell({esc: 1}); });
on_('left', () => { if (PAGE !== 'news') scrollTo(0, 0); });
