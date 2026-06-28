// ==========================================================
// Morse Pro
// History Manager
// ==========================================================

const STORAGE_KEY = "morse-pro-history";
const MAX_HISTORY = 50;

// ==========================================================
// LOAD HISTORY
// ==========================================================

export function loadHistory() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) return [];
        const history = JSON.parse(data);
        return Array.isArray(history) ? history : [];
    }
    catch {
        return [];
    }
}

// ==========================================================
// SAVE HISTORY
// ==========================================================

export function saveHistory(history) {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(history)
        );
    }
    catch (error) {
        console.error("Unable to save history.", error);
    }
}

// ==========================================================
// ADD ENTRY
// ==========================================================

export function addHistoryEntry(history, text, morse) {
    const entry = {
        id: crypto.randomUUID(),
        text,
        morse,
        createdAt: Date.now()
    };
    history.unshift(entry);
    if (history.length > MAX_HISTORY) {
        history.length = MAX_HISTORY;
    }
    return history;
}

// ==========================================================
// REMOVE ENTRY
// ==========================================================

export function removeHistoryEntry(history, id) {
    return history.filter(item => item.id !== id);
}

// ==========================================================
// CLEAR HISTORY
// ==========================================================

export function clearHistory() {
    localStorage.removeItem(STORAGE_KEY);
    return [];
}

// ==========================================================
// SEARCH HISTORY
// ==========================================================

export function searchHistory(history, query) {
    query = query.toLowerCase();
    return history.filter(item =>
        item.text.toLowerCase().includes(query) ||
        item.morse.includes(query)
    );
}

// ==========================================================
// EXPORT HISTORY
// ==========================================================

export function exportHistory() {
    return loadHistory();
}

// ==========================================================
// IMPORT HISTORY
// ==========================================================

export function importHistory(history) {
    if (!Array.isArray(history)) return;
    saveHistory(history);
}