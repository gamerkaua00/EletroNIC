// --- EXEMPLOS PRONTOS (guiados) ---
// Cada botão "Ver exemplo" preenche a área automaticamente e mostra uma
// explicação curta, para o aluno não começar de uma tela vazia.
var EXAMPLES = {
    simulator: { gate: 'XOR', a: 1, b: 0 },
    table: { expression: 'A*B+C' },
    kmap: { vars: 3, minterms: [1, 3, 5, 6, 7], expected: 'A·B + C' },
    circuit: { expression: 'A+B*C' },
    converter: { decimal: '42' },
    chip: { chip: '7408' }
};

function showExampleText(id, text) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.classList.remove('hidden');
}

function exampleSimulator() {
    setSimulatorMode('explore');
    document.getElementById('gate-selector').value = EXAMPLES.simulator.gate;
    document.getElementById('inputA').checked = !!EXAMPLES.simulator.a;
    document.getElementById('inputB').checked = !!EXAMPLES.simulator.b;
    updateGateLogic();
    showExampleText('example-simulator-text',
        'Exemplo XOR: A=1 e B=0 são diferentes, então a saída é 1. ' +
        'Teste deixar A e B iguais (0 e 0, ou 1 e 1): a saída vira 0. ' +
        'É por isso que o XOR funciona como um detector de diferença.');
}

function exampleTruthTable() {
    document.getElementById('tt-mode').value = 'custom';
    toggleTableMode();
    const input = document.getElementById('custom-expression');
    input.value = EXAMPLES.table.expression;
    if (typeof onExpressionChanged === 'function') onExpressionChanged();
    generateTruthTable();
    showExampleText('example-table-text',
        'Exemplo S = A·B + C: a saída é 1 quando A e B são 1 ao mesmo tempo, ' +
        'ou quando C é 1. Repare nas linhas em que S=1: em todas elas, ou C=1, ' +
        'ou A=B=1. O sinal · é o E (AND) e o + é o OU (OR).');
}

function exampleKMap() {
    document.getElementById('kmap-vars').value = String(EXAMPLES.kmap.vars);
    initKMapGrid();
    EXAMPLES.kmap.minterms.forEach(idx => { kmapData[idx] = 1; });
    EXAMPLES.kmap.minterms.forEach(idx => {
        const el = document.getElementById('cell-' + idx);
        if (el) { el.className = 'kmap-cell state-1'; el.innerText = '1'; }
    });
    solveKMap();
    showExampleText('example-kmap-text',
        'Exemplo com 3 variáveis (A, B, C): os 1s estão nas casas 1, 3, 5, 6 e 7. ' +
        'Agrupando os quatro 1s da coluna em que C=1, sobra só o C. ' +
        'Os 1s restantes (casas 6 e 7) formam o par A·B. ' +
        'Resultado simplificado: Y = A·B + C. Toque nos termos do resultado para ver cada agrupamento no mapa.');
}

function exampleCircuit() {
    const expr = EXAMPLES.circuit.expression;
    document.getElementById('circuit-expression-display').innerText = expr;
    drawCircuit(expr);
    showExampleText('example-circuit-text',
        'Exemplo S = A + B·C: primeiro B e C entram numa porta AND (B·C); ' +
        'depois esse resultado entra numa porta OR junto com A. ' +
        'Ou seja, a saída é 1 se A for 1, ou se B e C forem 1 ao mesmo tempo. ' +
        'Use "Ver Tabela Verdade" para conferir todas as combinações.');
}

function exampleConverter() {
    document.getElementById('in-dec').value = EXAMPLES.converter.decimal;
    convertBase('dec');
    showExampleText('example-converter-text',
        'Exemplo: 42 em decimal é 101010 em binário (32+8+2), 52 em octal e 2A em hexadecimal. ' +
        'É o mesmo valor escrito em bases diferentes — muda a escrita, não a quantidade. ' +
        'Troque o número em qualquer campo e os outros acompanham.');
}

function exampleChip() {
    document.getElementById('chip-selector').value = EXAMPLES.chip.chip;
    if (typeof chipExampleHighlight !== 'undefined') chipExampleHighlight = true;
    drawChip();
    showExampleText('example-chip-text',
        'Exemplo 7408 (4 portas AND): o pino 14 é o VCC (alimentação, em vermelho) ' +
        'e o pino 7 é o GND (terra, em preto) — sem eles o chip não funciona. ' +
        'As entradas ficam em verde e as saídas em amarelo: por exemplo, ' +
        'os pinos 1 e 2 são as entradas da primeira porta e o pino 3 é a saída dela.');
}
