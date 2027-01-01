'use strict';
// Center rail: the strip of icons between the two players. Main says which tab is open (src/rail.js).
const LOOKS = ['stone', 'vellum', 'frost', 'ember', 'vaal'];
const RETIRED = { classic: 'stone', glass: 'stone', glassw: 'ember', pixel: 'frost', moon: 'frost', comic: 'vellum', term: 'vaal' };
let R = null;
function draw() {
  if (!R) return;
  let l = null; try { l = localStorage.getItem('look:0'); } catch (_) {}
  document.body.className = 'railbar rv L-' + (LOOKS.includes(l) ? l : RETIRED[l] || 'stone');
  const px = Math.max(19.7, 23 * (R.ww || 2560) / 2560);
  document.documentElement.style.fontSize = px.toFixed(2) + 'px';
  const bar = document.getElementById('bar');
  const cur = R.item ? null : R.page;
  bar.innerHTML = R.pages.map(([id, label, icon]) => '<button role="tab" aria-selected="' + (cur === id) + '" class="' + (cur === id ? 'on' : '') + '" data-page="' + id + '">' + window.ic(icon, 44) + '<span>' + label + '</span></button>').join('');
  // low windows and big text: shorter buttons, never a hidden one
  bar.classList.toggle('low', innerHeight / px < R.pages.length * 5.3); bar.classList.toggle('vlow', innerHeight / px < R.pages.length * 4.3);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-page]'); if (b) window.overlay.act({ type: 'railOpen', pid: 0, page: b.dataset.page }); });
addEventListener('resize', draw);
window.overlay.onState((s) => { R = s; draw(); });
