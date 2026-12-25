// --- HISTÓRICO LOCAL ---
// Guarda expressões que o usuário escolheu salvar (Tabela, Mapa K ou Circuito) usando
// localStorage, só no aparelho do usuário. Nada é salvo automaticamente — é sempre uma
// ação explícita do usuário tocar em "Salvar no Histórico", e apagar também é sempre uma
// escolha dele (item por item ou "Limpar Tudo", com confirmação).
const HISTORY_STORAGE_KEY = 'eletronic_history';
const HISTORY_MAX_ITEMS = 50; // evita que o localStorage cresça sem limite

const HISTORY_TYPE_LABELS = { table: 'Tabela', kmap: 'Mapa K', circuit: 'Circuito' };

function getHistoryItems() {
    try {
        const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.filter(i => i && typeof i.expression === 'string' && i.expression) : [];
    } catch (e) {
        console.error('Erro ao ler o histórico local:', e);
        return [];
    }
}

function saveHistoryItems(items) {
    try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
        return true;
    } catch (e) {
        console.error('Erro ao salvar o histórico local:', e);
        return false;
    }
}

// type: 'table' | 'kmap' | 'circuit'
function saveToHistory(type, expression, btn) {
    expression = typeof expression === 'string' ? expression.trim() : '';
    if (!HISTORY_TYPE_LABELS[type]) type = 'table';
    if (!expression || expression === '0' || expression === '1') {
        alert('Não há uma expressão válida pra salvar ainda.');
        return;
    }
    const items = getHistoryItems();
    items.unshift({
        id: Date.now() + '-' + Math.floor(Math.random() * 1000),
        type: type,
        expression: expression,
        timestamp: new Date().toISOString()
    });
    // mantém só os HISTORY_MAX_ITEMS mais recentes
    const trimmed = items.slice(0, HISTORY_MAX_ITEMS);
    if (saveHistoryItems(trimmed)) {
        renderHistoryList();
        if (!btn && typeof event !== 'undefined' && event && event.target) btn = event.target.closest('button');
        if (btn) {
            const original = btn.innerText;
            btn.innerText = '✓ Salvo!';
            setTimeout(() => { btn.innerText = original; }, 1500);
        }
    }
}

function deleteHistoryItem(id) {
    const items = getHistoryItems().filter(item => String(item.id) !== String(id));
    saveHistoryItems(items);
    renderHistoryList();
}

function clearHistory() {
    if (getHistoryItems().length === 0) return;
    if (!confirm('Tem certeza que quer apagar todo o histórico? Essa ação não pode ser desfeita.')) return;
    saveHistoryItems([]);
    renderHistoryList();
}

// O histórico vem do localStorage e a expressão é texto livre do usuário:
// tudo que entra no innerHTML passa por aqui, senão uma expressão salva com
// "<img onerror=...>" executaria como HTML ao abrir a lista.
function escapeHistoryHtml(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatHistoryDate(isoString) {
    try {
        const d = new Date(isoString);
        if (isNaN(d.getTime())) return '';
        const pad = n => String(n).padStart(2, '0');
        return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch (e) {
        return '';
    }
}

function renderHistoryList() {
    const container = document.getElementById('history-list');
    if (!container) return;
    const items = getHistoryItems();

    if (items.length === 0) {
        container.innerHTML = '<p class="history-empty">Nada salvo ainda. Use o botão "Salvar no Histórico" na Tabela, no Mapa K ou no Circuito.</p>';
        return;
    }

    container.innerHTML = items.map(item => {
        // Tipo fora da lista conhecida não entra na classe/badge; id e
        // expressão são escapados e os botões usam data-* + listener abaixo,
        // sem interpolar nada dentro de onclick.
        const safeType = HISTORY_TYPE_LABELS[item.type] ? item.type : 'table';
        return `
        <div class="history-item">
            <div class="history-item-info">
                <span class="history-item-badge history-badge-${safeType}">${escapeHistoryHtml(HISTORY_TYPE_LABELS[safeType])}</span>
                <div class="history-item-expr">${escapeHistoryHtml(item.expression)}</div>
                <div class="history-item-date">${escapeHistoryHtml(formatHistoryDate(item.timestamp))}</div>
            </div>
            <div class="history-item-actions">
                <button class="btn-icon" title="Abrir" data-history-action="open" data-history-id="${escapeHistoryHtml(item.id)}">↗</button>
                <button class="btn-icon" title="Excluir" data-history-action="delete" data-history-id="${escapeHistoryHtml(item.id)}">🗑</button>
            </div>
        </div>
    `;
    }).join('');

    container.querySelectorAll('[data-history-action]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-history-id');
            if (btn.getAttribute('data-history-action') === 'open') openHistoryItem(id);
            else deleteHistoryItem(id);
        });
    });
}

function openHistoryItem(id) {
    const item = getHistoryItems().find(i => String(i.id) === String(id));
    if (!item) return;

    if (item.type === 'table') {
        document.getElementById('tt-mode').value = 'custom';
        toggleTableMode();
        const input = document.getElementById('custom-expression');
        input.value = item.expression;
        if (typeof onExpressionChanged === 'function') onExpressionChanged();
        document.querySelectorAll('.nav-btn')[1].click();
        generateTruthTable();
    } else if (item.type === 'kmap') {
        sendToKMap(item.expression);
    } else if (item.type === 'circuit') {
        document.getElementById('circuit-expression-display').innerText = item.expression;
        document.querySelectorAll('.nav-btn')[3].click();
        setTimeout(() => drawCircuit(item.expression), 100);
    }
}
