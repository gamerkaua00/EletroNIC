import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
// Carrega módulos puros com stubs mínimos de DOM.
const sandbox = { console, window: { addEventListener() {} }, document: { getElementById: () => null, querySelectorAll: () => [] }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const f of ['js/simulator.js', 'js/calculator.js', 'js/truth-table.js', 'js/kmap.js', 'js/history.js']) {
  try { vm.runInContext(readFileSync(f, 'utf8'), sandbox, { filename: f }); } catch (e) { /* módulos com DOM no topo são tolerados se funções puras carregarem */ }
}
test('portas lógicas', () => {
  const g = sandbox.gateOutput;
  assert.equal(g('AND', true, true), true); assert.equal(g('AND', true, false), false);
  assert.equal(g('OR', false, true), true); assert.equal(g('NOT', true), false);
  assert.equal(g('NAND', true, true), false); assert.equal(g('NOR', false, false), true);
  assert.equal(g('XOR', true, false), true); assert.equal(g('XOR', true, true), false);
  assert.equal(g('XNOR', true, true), true); assert.equal(g('XNOR', true, false), false);
});
test('conversor de bases', () => {
  assert.equal(sandbox.parseAnyBase('1010', 2), 10);
  assert.equal(sandbox.parseAnyBase('FF', 16), 255);
  assert.equal(sandbox.formatAnyBase(255, 16), 'FF');
  assert.equal(sandbox.formatAnyBase(10, 2), '1010');
});
test('calculadora: octal, negativo fracionário e parse inválido', () => {
  const p = sandbox.parseAnyBase, f = sandbox.formatAnyBase;
  assert.equal(p('17', 8), 15);
  assert.ok(Number.isNaN(p('8', 8)), '8 não é dígito octal');
  assert.ok(Number.isNaN(p('102', 2)), '2 não é dígito binário');
  assert.ok(Number.isNaN(p('FFG', 16)));
  assert.ok(Number.isNaN(p('1,2,3', 10)));
  assert.ok(Number.isNaN(p('-', 10)));
  assert.equal(p('-1,5', 10), -1.5);
  assert.equal(p('-0,5', 10), -0.5);
  assert.equal(p('-101,1', 2), -5.5);
  assert.equal(f(-1.5, 10), '-1,5');
  assert.equal(f(-5.5, 2), '-101,1');
  assert.equal(f(-0.5, 16), '-0,8');
  assert.equal(f(0, 10), '0');
});
test('calculadora: filtro octal não aceita 8/9/letra', () => {
  sandbox.document = { getElementById: () => ({ value: '8' }), querySelectorAll: () => [] };
  const input = { value: '189AF-7,5' };
  sandbox.filterCalc(input, 'base-a');
  assert.equal(input.value, '17,5');
  const neg = { value: '-12-3' };
  sandbox.document = { getElementById: () => ({ value: '10' }), querySelectorAll: () => [] };
  sandbox.filterCalc(neg, 'base-a');
  assert.equal(neg.value, '-123');
});
test('histórico: escape de HTML', () => {
  const esc = sandbox.escapeHistoryHtml;
  assert.equal(typeof esc, 'function');
  assert.equal(esc('<img src=x onerror="a">'), '&lt;img src=x onerror=&quot;a&quot;&gt;');
  assert.equal(esc("A*B' & C"), 'A*B&#39; &amp; C');
  assert.equal(esc(null), '');
});
test('parseExpression', () => {
  const p = sandbox.parseExpression;
  if (typeof p !== 'function') return;
  assert.equal(p('A*B', { A: true, B: true }), true);
  assert.equal(p('A*B', { A: false, B: false }), false);
  assert.equal(p("A'", { A: true }), false);
});
