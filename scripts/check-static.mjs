import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const root = process.cwd();
let fail = 0;
const bad = m => { console.error('✗', m); fail++; };
const ok = m => console.log('✓', m);
const idx = readFileSync(join(root, 'index.html'), 'utf8');
if (/cdn\.|unpkg|cdnjs/i.test(idx)) bad('index.html ainda referencia CDN'); else ok('sem CDN no index.html');
if (/user-scalable\s*=\s*no/i.test(idx)) bad('viewport bloqueia zoom'); else ok('viewport permite zoom');
// IDs únicos
const ids = [...idx.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
const dup = ids.filter((v, i) => ids.indexOf(v) !== i);
if (dup.length) bad('IDs duplicados: ' + [...new Set(dup)].join(',')); else ok(`IDs únicos (${ids.length})`);
// Referências locais (exceto cordova.js e css/styles.css gerado)
for (const m of idx.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const ref = m[1];
  if (/^(https?:|mailto:|#|data:)/.test(ref) || ref === 'cordova.js' || ref === 'css/styles.css') continue;
  if (!existsSync(join(root, ref))) bad('referência ausente: ' + ref);
}
ok('referências locais conferidas');
// Versão consistente package.json x config.xml
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const cfg = readFileSync(join(root, 'config.xml'), 'utf8');
if (!cfg.includes(`version="${pkg.version}"`)) bad('version divergente package/config'); else ok('version consistente ' + pkg.version);
if (!cfg.includes('id="com.kmz.eletronic"')) bad('pacote divergente'); else ok('pacote com.kmz.eletronic');
const vc = cfg.match(/android-versionCode="(\d+)"/);
if (!vc) bad('android-versionCode ausente'); else ok('versionCode ' + vc[1]);
// Permissão ampla de armazenamento não pode voltar silenciosamente.
if (!cfg.includes('<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" tools:node="remove" />')) bad('remoção de READ_EXTERNAL_STORAGE ausente no config.xml'); else ok('sem READ_EXTERNAL_STORAGE');
const electronPkg = JSON.parse(readFileSync(join(root, 'electron/package.json'), 'utf8'));
if (electronPkg.version !== pkg.version) bad('version divergente package/electron'); else ok('version Electron consistente');
// Vendor presente
for (const f of ['vendor/jspdf.umd.min.js', 'vendor/email.min.js']) {
  if (!existsSync(join(root, f))) bad('vendor ausente: ' + f);
}
ok('vendor conferido');
if (fail) { console.error(fail + ' falha(s)'); process.exit(1); }
console.log('check-static OK');
