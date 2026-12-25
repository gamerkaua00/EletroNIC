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
  assert.ok(versionCode >= 10003, 'versionCode base não pode regredir');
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
