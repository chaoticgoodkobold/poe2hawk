'use strict';

const ACCENTS = ['#e3a54a', '#55c3e8'];
const $ = (s, el) => (el || document).querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let setup = { count: 2, players: [{ urls: [], levels: {} }, { urls: [], levels: {} }] };
const loaded = [false, false];
const sections = [];

function urlsOf(i) { return $('.urls', sections[i]).value.split(/\s+/).map((u) => u.trim()).filter(Boolean); }

function levelsOf(i) {
  const out = Object.assign({}, setup.players[i].levels || {});
  sections[i].querySelectorAll('input[data-key]').forEach((inp) => {
    if (inp.dataset.touched === '1' && inp.value !== '') out[inp.dataset.key] = Math.max(1, Math.min(100, +inp.value));
  });
  return out;
}

async function load(i) {
  const sec = sections[i];
  const pv = $('.preview', sec);
  const urls = urlsOf(i);
  pv.innerHTML = '<span class="dim">Loading ' + urls.length + ' page' + (urls.length === 1 ? '' : 's') + ' from Mobalytics...</span>';
  $('.load', sec).disabled = true;
  const res = await window.overlay.setupPreview({ urls, levels: levelsOf(i), index: i });
  $('.load', sec).disabled = false;
  if (res.error) { pv.innerHTML = '<span class="err">' + esc(res.error) + '</span>'; loaded[i] = false; return; }
  const b = res.build;
  loaded[i] = true;
  setup.players[i].urls = urls;
  pv.innerHTML = '<div class="head"><b>' + esc(b.className) + (b.ascendancy ? ' · ' + esc(b.ascendancy) : '') + '</b> · ' + esc(b.title) +
    ' <span class="dim">(' + esc(b.style) + ' build' + (b.vendor ? ', ' + b.vendor + ' vendor search string' + (b.vendor > 1 ? 's' : '') : '') + ')</span></div>' +
    '<table><tr><th>Stage</th><th>Starts at level</th><th>Ends</th><th>Skills</th><th>Tree points</th></tr>' +
    b.phases.map((p) => '<tr><td>' + esc(p.name) + '</td><td><input type="number" min="1" max="100" data-key="' + esc(p.key) + '" value="' + p.min + '">' +
      (p.guessed ? ' <span class="guess">guessed</span>' : '') + '</td><td>' + p.max + '</td><td>' + p.gems + '</td><td>' + (p.tree || '<span class="dim">none</span>') + '</td></tr>').join('') +
    '</table><div class="dim" style="margin-top:4px">Change a starting level if a guess is off, then press Load build again to re-sort.</div>';
  pv.querySelectorAll('input[data-key]').forEach((inp) => inp.addEventListener('input', () => { inp.dataset.touched = '1'; }));
}

function render() {
  const wrap = $('#players');
  wrap.innerHTML = '';
  sections.length = 0;
  for (let i = 0; i < 2; i++) {
    const node = $('#ptpl').content.firstElementChild.cloneNode(true);
    node.style.setProperty('--accent', ACCENTS[i]);
    $('.tag', node).textContent = 'P' + (i + 1);
    $('.ptitle', node).textContent = i === 0 ? 'Player 1' : 'Player 2';
    $('.urls', node).value = (setup.players[i].urls || []).join('\n');
    $('.load', node).addEventListener('click', () => load(i));
    wrap.appendChild(node);
    sections.push(node);
  }
  showCount();
}

function showCount() {
  const n = +document.querySelector('input[name=count]:checked').value;
  sections[1].classList.toggle('hidden', n === 1);
}

(async function init() {
  const s = await window.overlay.setupGet();
  setup = s.setup;
  while (setup.players.length < 2) setup.players.push({ urls: [], levels: {} });
  document.querySelector('input[name=count][value="' + (setup.count === 1 ? 1 : 2) + '"]').checked = true;
  document.querySelector('input[name=mode][value="' + (s.mode || 'dashboard') + '"]').checked = true;
  render();
  s.players.forEach((p, i) => { if (sections[i]) $('.char', sections[i]).value = p.charName || ''; });
  document.querySelectorAll('input[name=count]').forEach((r) => r.addEventListener('change', showCount));
  for (let i = 0; i < 2; i++) if ((setup.players[i].urls || []).length) load(i);
})();

$('#save').addEventListener('click', async () => {
  const n = +document.querySelector('input[name=count]:checked').value;
  const status = $('#status');
  for (let i = 0; i < n; i++) {
    if (!urlsOf(i).length) { status.innerHTML = '<span class="err">Paste a build link for Player ' + (i + 1) + '.</span>'; return; }
  }
  const players = [0, 1].map((i) => ({ urls: urlsOf(i), levels: levelsOf(i) }));
  status.textContent = 'Saving...';
  $('#save').disabled = true;
  const res = await window.overlay.setupSave({
    setup: { count: n, players },
    charNames: sections.map((sec) => $('.char', sec).value),
    mode: document.querySelector('input[name=mode]:checked').value
  });
  $('#save').disabled = false;
  status.innerHTML = res.error ? '<span class="err">' + esc(res.error) + '</span>' : '<span class="ok">Saved.</span>';
});
