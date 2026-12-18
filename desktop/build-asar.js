// Build app.asar for the CapNhat update channel.
// Gate (18/12/2026): v0.5.18 shipped an asar missing src/proxy-test.js, so the
// app crashed on open with "Cannot find module './proxy-test'". This script
// copies ALL of src/, then verifies every relative require() in src/*.js is
// present inside the packed asar before writing app.asar.b64.txt/update.json.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

let asar;
try { asar = require('@electron/asar'); }
catch (_) {
  const fallback = process.env.ASAR_MODULE ||
    path.join(os.homedir(), 'workspace/zaloweb-vm-test/node_modules/@electron/asar');
  asar = require(fallback);
}

const root = __dirname;
const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'zaloweb-asar-'));
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const name of fs.readdirSync(src)) {
    const s = path.join(src, name), d = path.join(dst, name);
    if (fs.statSync(s).isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

copyDir(path.join(root, 'src'), path.join(stage, 'src'));
fs.mkdirSync(path.join(stage, 'assets'), { recursive: true });
for (const icon of ['icon.png', 'icon.ico']) {
  fs.copyFileSync(path.join(root, 'assets', icon), path.join(stage, 'assets', icon));
}
fs.copyFileSync(path.join(root, 'package.json'), path.join(stage, 'package.json'));

// Every relative require in src/*.js must resolve to a staged file.
const required = new Set();
for (const name of fs.readdirSync(path.join(stage, 'src'))) {
  if (!name.endsWith('.js')) continue;
  const code = fs.readFileSync(path.join(stage, 'src', name), 'utf8');
  for (const m of code.matchAll(/require\(\s*['"](\.[^'"]+)['"]\s*\)/g)) {
    const rel = m[1];
    const candidates = [rel, rel + '.js', rel + '/index.js'];
    const found = candidates.find(c =>
      fs.existsSync(path.join(stage, 'src', c)));
    if (!found) throw new Error(`Missing module ${rel} required by src/${name}`);
    required.add(path.posix.normalize('src/' + found));
  }
}

(async () => {
  const asarPath = path.join(stage, 'app.asar');
  await asar.createPackage(stage, asarPath);
  const listed = asar.listPackage(asarPath).map(p => p.replace(/\\/g, '/').replace(/^\//, ''));
  console.log('asar files:\n' + listed.join('\n'));
  for (const need of [...required, 'package.json', 'src/main.js', 'src/index.html']) {
    if (!listed.includes(need)) throw new Error(`asar missing ${need}`);
  }
  const buf = fs.readFileSync(asarPath);
  const sha = crypto.createHash('sha256').update(buf).digest('hex');
  fs.writeFileSync(path.join(root, 'app.asar.b64.txt'), buf.toString('base64'));
  const notes = process.argv[2] ||
    'Sua loi dong goi app.asar thieu module proxy-test khien app khong mo duoc sau CapNhat.';
  fs.writeFileSync(path.join(root, 'update.json'), JSON.stringify({
    version: pkg.version,
    appAsarB64Url: 'https://raw.githubusercontent.com/mrvuvan/ZaloWeb/main/desktop/app.asar.b64.txt',
    appAsarSha256: sha,
    notes
  }, null, 2) + '\n');
  fs.copyFileSync(asarPath, path.join(root, 'app.asar'));
  console.log(`version ${pkg.version} sha256 ${sha} size ${buf.length}`);
  console.log('OK: all required modules present in asar:', [...required].join(', '));
})().catch(err => { console.error(err); process.exit(1); });
