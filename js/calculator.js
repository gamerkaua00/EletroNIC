// --- CALCULATOR & BASE CONVERTER ---
// Parse estrito: qualquer dígito fora da base, separador repetido ou lixo no
// fim retorna NaN (antes parseInt truncava silenciosamente, ex.: "8" em octal
// ou "102" em binário viravam um número errado sem aviso).
function parseAnyBase(str, base) {
    if (typeof str !== 'string') return NaN;
    const cleaned = str.trim().replace(',', '.');
    if (!cleaned) return NaN;
    const digits = '0123456789ABCDEF'.slice(0, base);
    const pattern = new RegExp('^[+-]?([' + digits + ']+(\\.[' + digits + ']*)?|\\.[' + digits + ']+)$', 'i');
    if (!pattern.test(cleaned)) return NaN;

    const sign = cleaned.startsWith('-') ? -1 : 1;
    const unsigned = cleaned.replace(/^[+-]/, '');
    const parts = unsigned.split('.');
    let val = parts[0] ? parseInt(parts[0], base) : 0;
    if (parts.length > 1 && parts[1]) {
        let frac = 0;
        for (let i = 0; i < parts[1].length; i++) {
            frac += parseInt(parts[1][i], base) * Math.pow(base, -(i + 1));
        }
        val += frac;
    }
    // Sinal aplicado ao valor inteiro+fracionário: "-1,5" é -1.5 (e "-0,5" é
    // -0.5), não -1 + 0.5.
    return sign * val;
}

function formatAnyBase(num, base) {
    if (isNaN(num) || !isFinite(num)) return "";
    if (num === 0) return "0";
    // Sinal separado: Math.floor(-1.5) é -2, o que quebrava a parte fracionária.
    const sign = num < 0 ? '-' : '';
    const abs = Math.abs(num);
    let intPart = Math.floor(abs), fracPart = abs - intPart;
    let res = sign + intPart.toString(base).toUpperCase();
    if (fracPart > 0.000001) {
        res += ",";
        let limit = 8;
        while (fracPart > 0.000001 && limit > 0) {
            fracPart *= base;
            let digit = Math.floor(fracPart);
            res += digit.toString(base).toUpperCase();
            fracPart -= digit;
            limit--;
        }
    }
    return res;
}

function filterCalc(input, baseId) {
    const base = document.getElementById(baseId).value;
    // Octal tem regex própria (0-7): antes caía na de hexadecimal e aceitava
    // 8, 9 e A-F. O sinal "-" é permitido só no início.
    let regex = (base === '2') ? /[^01,.-]/g
        : (base === '8') ? /[^0-7,.-]/g
        : (base === '10') ? /[^0-9,.-]/g
        : /[^0-9A-Fa-f,.-]/g;
    let value = input.value.replace(regex, '').replace('.', ',').replace(/\./g, '');
    const negative = value.startsWith('-');
    value = value.replace(/-/g, '');
    // Mantém só o primeiro separador decimal.
    const firstSep = value.indexOf(',');
    if (firstSep !== -1) {
        value = value.slice(0, firstSep + 1) + value.slice(firstSep + 1).replace(/,/g, '');
    }
    input.value = (negative ? '-' : '') + value;
}

function showCalcError(message) {
    document.getElementById('calc-results').style.display = 'block';
    ['res-dec', 'res-bin', 'res-oct', 'res-hex'].forEach(id => document.getElementById(id).innerText = message);
}

function calcUniversal() {
    const baseA = parseInt(document.getElementById('base-a').value), baseB = parseInt(document.getElementById('base-b').value);
    const valA = parseAnyBase(document.getElementById('calc-a').value, baseA), valB = parseAnyBase(document.getElementById('calc-b').value, baseB);
    // Feedback visível em vez de retornar em silêncio (parecia que o botão
    // não tinha reagido quando o valor era inválido para a base escolhida).
    if (isNaN(valA) || isNaN(valB) || !isFinite(valA) || !isFinite(valB)) {
        showCalcError('Erro: valor inválido para a base');
        return;
    }
    const op = document.getElementById('calc-op').value;
    document.getElementById('calc-results').style.display = 'block';
    // FIX: divisão por zero antes retornava 0 silenciosamente, fazendo parecer
    // que essa era a resposta real. Agora mostramos um erro explícito.
    if (op === '/' && valB === 0) {
        showCalcError('Erro: ÷0');
        return;
    }
    let res = (op === '+') ? valA + valB : (op === '-') ? valA - valB : (op === '*') ? valA * valB : valA / valB;
    if (!isFinite(res)) { showCalcError('Erro: número grande demais'); return; }
    document.getElementById('res-dec').innerText = formatAnyBase(res, 10);
    document.getElementById('res-bin').innerText = formatAnyBase(res, 2);
    document.getElementById('res-oct').innerText = formatAnyBase(res, 8);
    document.getElementById('res-hex').innerText = formatAnyBase(res, 16);
}

function convertBase(type) {
    const ids = { dec: 'in-dec', bin: 'in-bin', oct: 'in-oct', hex: 'in-hex' };
    let raw = document.getElementById(ids[type]).value.trim();
    if (!raw) { for (let k in ids) if (k !== type) document.getElementById(ids[k]).value = ""; return; }
    let num = parseAnyBase(raw, type === 'bin' ? 2 : type === 'oct' ? 8 : type === 'hex' ? 16 : 10);
    if (isNaN(num)) {
        // Entrada parcial enquanto digita ("-", ",", "-,") só limpa os outros
        // campos; valor realmente inválido para a base ganha feedback visível.
        const partial = /^[+-]?[,.]?$/.test(raw);
        for (let k in ids) if (k !== type) document.getElementById(ids[k]).value = partial ? "" : "Inválido";
        return;
    }
    if (type !== 'dec') document.getElementById(ids.dec).value = formatAnyBase(num, 10);
    if (type !== 'bin') document.getElementById(ids.bin).value = formatAnyBase(num, 2);
    if (type !== 'oct') document.getElementById(ids.oct).value = formatAnyBase(num, 8);
    if (type !== 'hex') document.getElementById(ids.hex).value = formatAnyBase(num, 16);
}

function clearConv() { ['in-dec', 'in-bin', 'in-oct', 'in-hex'].forEach(id => document.getElementById(id).value = ""); }
