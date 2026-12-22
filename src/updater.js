'use strict';
// Checks this repo's GitHub Releases for a newer version and installs it on request.
// A release carries two small files next to the full zip:
//   app-update.zip         the app's own files (what lives in resources/app)
//   app-update.zip.sha256  its SHA-256, checked before anything is replaced
// Nothing installs without the player clicking Install.

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { execFile } = require('child_process');

const REPO = 'chaoticgoodkobold/poe2hawk';

function newer(a, b) { // is version a newer than b?
  const pa = String(a).replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) { if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0); }
  return false;
}

async function check(fetchFn, current) {
  const res = await fetchFn('https://api.github.com/repos/' + REPO + '/releases/latest', {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'PoE2-Build-Overlay/' + current }
  });
  if (!res.ok) throw new Error('GitHub answered ' + res.status);
  const rel = await res.json();
  const version = String(rel.tag_name || '').replace(/^v/, '');
  if (!version || !newer(version, current)) return null;
  const asset = (n) => (rel.assets || []).find((a) => a.name === n);
  const zip = asset('app-update.zip'), sha = asset('app-update.zip.sha256');
  return {
    version, notes: String(rel.body || '').split(/\r?\n/).find((l) => l.trim()) || '', page: rel.html_url,
    zipUrl: zip && zip.browser_download_url, shaUrl: sha && sha.browser_download_url
  };
}

function run(cmd, args) {
  return new Promise((resolve, reject) => execFile(cmd, args, { windowsHide: true, timeout: 120000 }, (err) => (err ? reject(err) : resolve())));
}

// Copies the new files over the app. Files that haven't changed are left alone, and a file Windows has locked
// (the key listener's .node module is loaded while the app runs) is renamed aside first, which Windows allows.
function copyOver(src, dst) {
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, ent.name), d = path.join(dst, ent.name);
    if (ent.isDirectory()) { fs.mkdirSync(d, { recursive: true }); copyOver(s, d); continue; }
    if (fs.existsSync(d)) {
      try { const a = fs.readFileSync(s), b = fs.readFileSync(d); if (a.length === b.length && a.equals(b)) continue; } catch (_) {}
    }
    try { fs.copyFileSync(s, d); } catch (e) {
      if (!/EBUSY|EPERM|EACCES/.test(e.code || '')) throw e;
      fs.renameSync(d, d + '.old-' + Date.now());
      fs.copyFileSync(s, d);
    }
  }
}

// Downloads, verifies and unpacks the update over appDir. The caller restarts the app afterwards.
async function install(fetchFn, info, appDir) {
  if (!info.zipUrl || !info.shaUrl) throw new Error('this release has no app-update files');
  const shaText = await (await fetchFn(info.shaUrl)).text();
  const want = (shaText.match(/[a-f0-9]{64}/i) || [])[0];
  if (!want) throw new Error('no checksum in the release');
  const res = await fetchFn(info.zipUrl);
  if (!res.ok) throw new Error('download failed (' + res.status + ')');
  const buf = Buffer.from(await res.arrayBuffer());
  const got = crypto.createHash('sha256').update(buf).digest('hex');
  if (got.toLowerCase() !== want.toLowerCase()) throw new Error('checksum did not match, update skipped');
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'poe2-overlay-update-'));
  const zipPath = path.join(work, 'app-update.zip');
  const out = path.join(work, 'app');
  fs.writeFileSync(zipPath, buf);
  fs.mkdirSync(out);
  // Windows 10 and 11 ship tar.exe, which unpacks zip files.
  await run(process.platform === 'win32' ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe') : 'tar', ['-xf', zipPath, '-C', out]);
  if (!fs.existsSync(path.join(out, 'main.js')) || !fs.existsSync(path.join(out, 'package.json'))) throw new Error('update archive looks wrong, nothing replaced');
  copyOver(out, appDir);
  try { fs.rmSync(work, { recursive: true, force: true }); } catch (_) {}
}

module.exports = { check, install, newer, REPO };
