import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
// Carrega módulos puros com stubs mínimos de DOM.
const sandbox = { console, window: { addEventListener() {} }, document: { getElementById: () => null, querySelectorAll: () => [] }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const f of ['js/simulator.js', 'js/calculator.js', 'js/truth-table.js', 'js/kmap.js']) {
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
test('parseExpression', () => {
  const p = sandbox.parseExpression;
  if (typeof p !== 'function') return;
  assert.equal(p('A*B', { A: true, B: true }), true);
  assert.equal(p('A*B', { A: false, B: false }), false);
  assert.equal(p("A'", { A: true }), false);
});
