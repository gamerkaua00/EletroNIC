import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const config = readFileSync('config.xml', 'utf8');
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const electronPkg = JSON.parse(readFileSync('electron/package.json', 'utf8'));

test('empacotamento: pacote e versões consistentes', () => {
  assert.match(config, /<widget id="com\.kmz\.eletronic"/);
  assert.ok(config.includes(`version="${pkg.version}"`));
  assert.equal(electronPkg.version, pkg.version);
  const versionCode = Number(config.match(/android-versionCode="(\d+)"/)?.[1]);
  assert.ok(versionCode >= 10004, 'versionCode base não pode regredir');
});

test('empacotamento: sem leitura ampla de armazenamento', () => {
  assert.match(
    config,
    /<uses-permission android:name="android\.permission\.READ_EXTERNAL_STORAGE" tools:node="remove" \/>/,
  );
  assert.doesNotMatch(config, /WRITE_EXTERNAL_STORAGE|MANAGE_EXTERNAL_STORAGE/);
});

test('empacotamento: plugins de exportação fixados', () => {
  assert.equal(pkg.devDependencies['cordova-plugin-file'], '8.1.3');
  assert.equal(pkg.devDependencies['cordova-plugin-file-opener2'], '4.0.0');
  assert.equal(pkg.devDependencies['cordova-android'], '15.1.0');
});

test('windows: instalador NSIS atualiza por cima e atalho é opção', () => {
  const build = electronPkg.build;
  // appId estável = GUID do instalador estável: reconhece o antigo.
  assert.equal(build.appId, 'com.kmz.eletronic');
  const targets = build.win.target.map((t) => t.target);
  assert.ok(targets.includes('nsis'), 'instalador NSIS presente');
  assert.ok(targets.includes('portable'), 'portátil mantido como alternativa');
  assert.equal(build.nsis.oneClick, false, 'instalador assistido (opções visíveis)');
  assert.equal(build.nsis.allowToChangeInstallationDirectory, true);
  assert.equal(build.nsis.createStartMenuShortcut, true);
  assert.equal(build.nsis.deleteAppDataOnUninstall, false, 'atualizar não apaga dados');
  assert.equal(build.nsis.artifactName, 'EletroNIC-windows-x64.exe');
  assert.equal(build.portable.artifactName, 'EletroNIC-windows-portable-x64.exe');
  const installer = readFileSync('electron/build/installer.nsh', 'utf8');
  assert.match(installer, /Criar atalho na área de trabalho/);
  assert.match(installer, /customFinishPage/);
  const main = readFileSync('electron/main.cjs', 'utf8');
  assert.match(main, /setAppUserModelId\('com\.kmz\.eletronic'\)/);
  assert.match(main, /PORTABLE_EXECUTABLE_FILE/, 'pergunta de atalho só no portátil');
});

test('versão exibida e suporte acompanham package.json', () => {
  const idx = readFileSync('index.html', 'utf8');
  assert.ok(idx.includes(`Versão ${pkg.version}`), 'versão na tela Ajuda');
  const core = readFileSync('js/core.js', 'utf8');
  assert.ok(core.includes(`APP_VERSION = "${pkg.version}"`), 'APP_VERSION');
});

test('sem intent http puro e sem event global solto no histórico', () => {
  assert.doesNotMatch(config, /allow-intent href="http:\/\//);
  const history = readFileSync('js/history.js', 'utf8');
  assert.doesNotMatch(history, /const btn = event/);
  const support = readFileSync('js/support.js', 'utf8');
  assert.match(support, /typeof emailjs === "undefined"/, 'fallback imediato sem EmailJS');
});
