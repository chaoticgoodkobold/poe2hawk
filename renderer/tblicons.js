'use strict';
// Line icons for the shared table layout (from the redesign concept, 24x24, stroke = currentColor).
window.IC={
star:'<path d="M12 2.8L14.9 8.9L21.5 9.7L16.6 14.3L17.9 20.9L12 17.6L6.1 20.9L7.4 14.3L2.5 9.7L9.1 8.9Z"/>',
gloves:'<path d="M7 21V12L5 8.5C4.4 7.3 6.2 6.3 7 7.5L9 10V4.5C9 3 11 3 11 4.5V9V3.5C11 2 13 2 13 3.5V9V4.5C13 3 15 3 15 4.5V10V6.5C15 5 17 5 17 6.5V14C17 17 16 18 16 21Z"/>',
amulet:'<path d="M5 3C5 10 8 13 12 14C16 13 19 10 19 3"/><circle cx="12" cy="17.5" r="3.5"/>',
belt:'<path d="M2 9H8M16 9H22M2 15H8M16 15H22"/><rect x="8" y="7" width="8" height="10" rx="1"/><path d="M12 12H17"/>',
helmet:'<path d="M4 20V12C4 7 7 3 12 3C17 3 20 7 20 12V20H15V14H9V20Z"/><path d="M12 3V10"/>',
body:'<path d="M8 3L4 5.5L5 11L7 11V21H17V11L19 11L20 5.5L16 3C15 6 9 6 8 3Z"/>',
boots:'<path d="M8 3H14V13L20 16.5V20H7Z"/><path d="M7 17H20"/>',
ring:'<circle cx="12" cy="15" r="6.5"/><path d="M9 6L12 2.5L15 6L12 8.5Z"/>',
weapon:'<path d="M6 3C16 5 19 8 21 18"/><path d="M6 3L21 18"/><path d="M4 20L15 9M4 20L4 16M4 20L8 20"/>',
wand:'<path d="M4 20L15 9"/><path d="M17.5 2.5L18.6 5.4L21.5 6.5L18.6 7.6L17.5 10.5L16.4 7.6L13.5 6.5L16.4 5.4Z"/>',
staff:'<path d="M5 21L15.5 8.5"/><path d="M13 6.5C13 3.5 17 2 19.5 4C22 6.5 20 10.5 17 10.5"/>',
quarterstaff:'<path d="M4 20L20 4M3 17L7 21M17 3L21 7"/>',
mace:'<path d="M4 20L12.5 11.5"/><path d="M11 8L16 3L21 8L16 13Z"/>',
sword:'<path d="M20 3V7L10 17L7 14L17 4Z"/><path d="M5 12L12 19M8 16L3.5 20.5"/>',
axe:'<path d="M5 21L16 6"/><path d="M13 4C17 2.5 21 6 20.5 12C18 11 15 11.5 13 10.5Z"/>',
spear:'<path d="M4 20L14 10"/><path d="M20.5 3.5L18.5 10.5L13.5 5.5Z"/>',
crossbow:'<path d="M5 19L18 6"/><path d="M10 3C15 4 20 9 21 14M10 3L8 13L11 16L21 14"/>',
flail:'<path d="M4 20L11 9L15 7"/><circle cx="17.5" cy="12" r="3.6"/><path d="M15 7L16.5 8.6"/>',
sceptre:'<path d="M5 21L14 10"/><circle cx="16.5" cy="7.5" r="4"/><path d="M12 5L19 13"/>',
quiver:'<path d="M7 9L15 5L18 17L10 21Z"/><path d="M9 7.5L6 2M12 6L10 2M14.5 5L14 2"/>',
offhand:'<path d="M12 3L20 6V12C20 17 16 20 12 21.5C8 20 4 17 4 12V6Z"/>',
tree:'<circle cx="12" cy="5" r="2.6"/><circle cx="5" cy="13" r="2.6"/><circle cx="19" cy="13" r="2.6"/><circle cx="12" cy="20" r="2.6"/><path d="M10.2 7L6.7 11M13.8 7L17.3 11M7 14.8L10 18.4M17 14.8L14 18.4"/>',
gem:'<path d="M12 2L20 9L16.5 21H7.5L4 9Z"/><path d="M4 9H20M12 2L9 9L12 21L15 9Z"/>',
flask:'<path d="M9 2H15M10 2V8L5 18C4.4 20 5.6 21.5 7 21.5H17C18.4 21.5 19.6 20 19 18L14 8V2"/><path d="M7.3 14H16.7"/>',
ascend:'<circle cx="12" cy="20" r="2.4"/><circle cx="5" cy="5" r="2.4"/><circle cx="12" cy="7" r="2.4"/><circle cx="19" cy="5" r="2.4"/><path d="M12 17.6V9.4M10.6 18L6 7.2M13.4 18L18 7.2"/>',
atlas:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5L13.5 13.5L8.5 15.5L10.5 10.5Z"/>',
quest:'<path d="M12 3V14"/><circle cx="12" cy="19.5" r="1.2" fill="currentColor"/>',
boss:'<path d="M5 11C5 6 8 3 12 3C16 3 19 6 19 11C19 14 17.5 15 16.5 16V20H7.5V16C6.5 15 5 14 5 11Z"/><circle cx="9.3" cy="11" r="1.4" fill="currentColor"/><circle cx="14.7" cy="11" r="1.4" fill="currentColor"/><path d="M12 17V20"/>',
swap:'<path d="M4 8H19L15 4M20 16H5L9 20"/>',cog:'<path d="M3 7H13M19 7H21M3 17H5M11 17H21"/><circle cx="16" cy="7" r="2.8"/><circle cx="8" cy="17" r="2.8"/>',
fire:'<path d="M12 2.5C13.5 8 18.5 10 18.5 15.5A6.5 6.5 0 0 1 5.5 15.5C5.5 12 8 10.5 8.6 7.5C10 8.6 10.6 9.6 10.8 11C12 9 12.6 6 12 2.5Z"/>',
cold:'<path d="M12 2V22M3.4 7L20.6 17M20.6 7L3.4 17M9 3.6L12 6.4L15 3.6M9 20.4L12 17.6L15 20.4"/>',
light:'<path d="M13.5 2L5 13.5H11L9.5 22L19 9.5H12.5Z"/>',chaos:'<circle cx="12" cy="12" r="3"/><path d="M12 9C11 5 14 2.5 18 4M14.6 13.5C18.5 14.5 19 18.5 16 21M9.4 13.5C6 16 2.5 14 2.5 10"/>',
curse:'<path d="M12 2.5V14M7 9.5L12 14.5L17 9.5M4 20H20"/>',map:'<path d="M3 6L9 3.5L15 6L21 3.5V18L15 20.5L9 18L3 20.5ZM9 3.5V18M15 6V20.5"/>',home:'<path d="M3 11.5L12 4L21 11.5M6 9.5V20H18V9.5"/>',
arr:'<path d="M3 12H20M14 6L20 12L14 18"/>',ok:'<path d="M4.5 12.5L10 18L20 6.5"/>',no:'<path d="M6 6L18 18M18 6L6 18"/>',warn:'<path d="M12 3L22 20.5H2Z"/><path d="M12 9.5V14.5"/><circle cx="12" cy="17.4" r=".9" fill="currentColor"/>',up:'<path d="M12 20V5M5.5 11L12 4.5L18.5 11"/>',go:'<path d="M9 5L16 12L9 19"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="1.5"/><path d="M8 11V7.5A4 4 0 0 1 16 7.5V11"/>',notes:'<path d="M5 3H15L19 7V21H5Z"/><path d="M8.5 11H15.5M8.5 15H15.5"/>'};
window.ic=(k,s=24,w=2)=>`<svg class="i" width="${(s/23).toFixed(2)}rem" height="${(s/23).toFixed(2)}rem" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${window.IC[k]||''}</svg>`;

// Resist orbs (Al's pick "A. Orbs", Dec 29): the same glass ball in every look and view. Fill = value / cap.
(function () {
  const EC = { fire: ['#ff8a4c', '#c8371a'], cold: ['#7cc4ff', '#2769c4'], lightning: ['#ffe169', '#cf9a10'], chaos: ['#cf8bf0', '#7a2fae'] };
  let uid = 0;
  window.resOrb = (k, v, S, cap) => {
    cap = cap || 75; const u = 'ro' + (uid++); const known = v != null && !Number.isNaN(+v);
    const p = known ? Math.max(0, Math.min(1, v / cap)) : 0; const y = 118 - p * 108; const [a, b] = EC[k] || EC.fire;
    const txt = known ? v + '%' : '?';
    return '<svg class="orb" width="' + S + '" height="' + S + '" viewBox="0 0 128 128" role="img" aria-label="' + k + ' ' + txt + '"><defs><linearGradient id="' + u + '" x1="0" y1="0" x2="0" y2="1"><stop stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient><clipPath id="' + u + 'c"><circle cx="64" cy="64" r="54"/></clipPath></defs>' +
      '<circle cx="64" cy="64" r="61" class="orb-rim"/><circle cx="64" cy="64" r="55" fill="#0b0908"/><g clip-path="url(#' + u + 'c)">' +
      (p ? '<path d="M4 ' + y + 'Q34 ' + (y - 7 * (p < 1)) + ' 64 ' + y + 'T124 ' + y + 'V124H4Z" fill="url(#' + u + ')"/>' + (p < 1 ? '<path d="M4 ' + y + 'Q34 ' + (y - 7) + ' 64 ' + y + 'T124 ' + y + '" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="3"/>' : '') : '') +
      '<ellipse cx="46" cy="34" rx="25" ry="13" fill="#fff" opacity=".2" transform="rotate(-28 46 34)"/></g>' +
      (p >= 1 ? '<circle cx="64" cy="64" r="58" fill="none" class="orb-cap" stroke-width="6"/>' : '') +
      '<text x="64" y="77" text-anchor="middle" font-family="Hanken Grotesk, Segoe UI, sans-serif" font-weight="700" font-size="37" fill="#fff" stroke="#0a0605" stroke-width="7" paint-order="stroke" stroke-linejoin="round">' + txt + '</text></svg>';
  };
  // four orbs with element name and a word under each: "Low, 64 short" / "17 short" / "Capped"
  window.resOrbs = (vals, S, cap) => {
    cap = cap || 75; vals = vals || {};
    const E = [['fire', 'Fire', 'fire'], ['cold', 'Cold', 'cold'], ['lightning', 'Lightning', 'light'], ['chaos', 'Chaos', 'chaos']];
    return '<div class="orbs">' + E.map(([k, l, i]) => {
      const v = vals[k]; const known = v != null;
      const w = !known ? ['', 'not known yet'] : v >= cap ? ['cap', 'Capped'] : (k === 'chaos' ? v < 0 : v < 30) ? ['low', 'Low, ' + (cap - v) + ' short'] : ['', (cap - v) + ' short'];
      return '<div class="orbc' + (w[0] === 'cap' ? ' capped' : '') + '">' + window.resOrb(k, known ? v : null, S, cap) + '<span class="orbl">' + window.ic(i, 22) + l + '</span><span class="orbw ' + w[0] + '">' + w[1] + '</span></div>';
    }).join('') + '</div>';
  };
})();
