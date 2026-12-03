// Background service worker

function isRestricted(url) {
    return !url || url.startsWith('chrome://') || url.startsWith('chrome-extension://') ||
        url.startsWith('about:') || url.startsWith('edge://') || url.startsWith('brave://');
}

function sendToActiveTab(action) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length === 0) return;
        if (isRestricted(tabs[0].url)) {
            return;
        }
        chrome.tabs.sendMessage(tabs[0].id, action)
            .catch(() => {
                // content script no disponible en esta pestaña: se ignora
            });
    });
}

chrome.commands.onCommand.addListener((command) => {
    if (command === "toggle_zap") {
        sendToActiveTab({ action: "toggleZap" });
    }
});

// ============ PANTALLA COMPLETA ============
// Se usa el modo pantalla completa de la ventana (como F11) y no requestFullscreen():
// este último exige un gesto del usuario dentro de la propia página y se pierde al
// cambiar de capítulo. El estado se guarda en storage.session (se borra al cerrar el navegador).
const FS_KEY = 'zk_fs_state'; // { prev: { windowId: estadoPrevio }, dismissed: { tabId: true } }

async function fsGet() {
    if (!chrome.storage.session) return { prev: {}, dismissed: {} };
    const r = await chrome.storage.session.get(FS_KEY);
    const s = r[FS_KEY] || {};
    return { prev: s.prev || {}, dismissed: s.dismissed || {} };
}

async function fsSet(state) {
    if (chrome.storage.session) await chrome.storage.session.set({ [FS_KEY]: state });
}

// force = true → petición explícita del usuario (casilla); false → al cargar una página
async function fsEnter(tab, force) {
    if (!tab) return;
    const state = await fsGet();
    if (force) {
        delete state.dismissed[tab.id];
    } else if (state.dismissed[tab.id] || !tab.active) {
        return; // salió con Esc en esta pestaña, o es una pestaña en segundo plano
    }
    const win = await chrome.windows.get(tab.windowId);
    if (win.state !== 'fullscreen') {
        state.prev[win.id] = win.state === 'minimized' ? 'normal' : win.state;
        await chrome.windows.update(win.id, { state: 'fullscreen' });
    }
    await fsSet(state);
}

// dismiss = true → Esc: no volver a entrar automáticamente en esta pestaña
async function fsExit(tab, dismiss) {
    if (!tab) return;
    const win = await chrome.windows.get(tab.windowId);
    if (win.state !== 'fullscreen') return;
    const state = await fsGet();
    const back = state.prev[win.id] || 'normal';
    delete state.prev[win.id];
    if (dismiss) state.dismissed[tab.id] = true;
    await fsSet(state);
    await chrome.windows.update(win.id, { state: back });
}

chrome.runtime.onMessage.addListener((request, sender) => {
    if (!sender.tab) return;
    if (request.action === 'fsEnter') fsEnter(sender.tab, !!request.force).catch(() => {});
    else if (request.action === 'fsExit') fsExit(sender.tab, false).catch(() => {});
    else if (request.action === 'fsEscape') fsExit(sender.tab, true).catch(() => {});
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
    try {
        const state = await fsGet();
        if (state.dismissed[tabId]) {
            delete state.dismissed[tabId];
            await fsSet(state);
        }
    } catch (_) { /* sin storage.session: nada que limpiar */ }
});
