# ⚡ Zap & Key ⌨️

**Browser extension to zap annoying elements, bind keyboard shortcuts to buttons, and auto-scroll with auto-advance — all with per-domain persistence.**

[![Chrome](https://img.shields.io/badge/Chrome-MV3-blue?logo=googlechrome)](https://chromewebstore.google.com)
[![Manifest](https://img.shields.io/badge/manifest-v3-green)](manifest.json)
[![License](https://img.shields.io/badge/license-MIT-orange)](LICENSE)

---

## 🎯 What it does

### ⚡ Zap Mode — Remove anything
Click-to-remove any HTML element from a page. The extension generates a resilient CSS selector and hides the element permanently for that domain. Reload the page — it stays gone.

| Feature | Detail |
|---------|--------|
| 🖱️ One-click removal | Click any element to hide it instantly |
| 💾 Per-domain persistence | Rules stored in `chrome.storage.local` |
| 🔄 Undo toast | "Elemento eliminado — Deshacer" with 5s timeout |
| ⏸️ Pause per domain | Temporarily disable rules without deleting them |
| 🧠 Smart selectors | Prefers `data-testid`, `aria-label`, semantic classes over `nth-of-type` |
| 🌳 Shadow DOM aware | Detects elements inside shadow roots |
| 👁️ MutationObserver | Re-applies rules when SPAs (React/Vue) re-render the DOM |

### ⌨️ Key Bind Mode — Click with your keyboard
Assign any keyboard key to any button/link on a page. Press the key and the extension clicks the element for you.

| Feature | Detail |
|---------|--------|
| 🎯 Click-to-assign | Click a button → press a key → done |
| 🔵 Key overlay | Visual prompt: *"Pulse una tecla para asignar"* |
| 🧠 Input-aware | Won't fire while typing in `<input>` or `<textarea>` |
| 🏷️ Key badges | Displays `→`, `↵`, `␣`, `F2`, etc. in the popup |
| 💾 Per-domain persistence | Keybinds saved per domain |

### 🤖 Auto Mode — Hands-free reading
Ideal for comics and manga! Auto-scrolls the page at configurable speed, then automatically advances to the next page.

| Feature | Detail |
|---------|--------|
| 📜 Smooth auto-scroll | 5 speeds: Lento, Suave, Medio, Ágil, Rápido |
| ⏱️ Configurable wait | 0.5–10s pause at the bottom before advancing |
| 🔗 Auto-advance | Clicks the "Next" button using an existing keybind |
| 🔢 Countdown badge | Circular badge shows seconds remaining before page change |
| 🔄 Auto-resume | Automatically restarts scrolling on the next page |
| ⌨️ Custom shortcut | Configurable keyboard shortcut to toggle auto-scroll (per domain) |
| 🖥️ Fullscreen | Optional per-domain checkbox in the Auto tab: puts the browser in fullscreen when checked and on every page of that domain; `Esc` exits. Works without starting Auto |
| 💾 Per-domain config | Speed, wait time, next-key, shortcut and fullscreen saved per domain |

### 📖 Reading History — Track your progress
Automatically detects series and chapter from the page URL or title, so you always know where you left off.

| Feature | Detail |
|---------|--------|
| 🧠 Smart detection | Parses URL patterns + `<meta og:title>` + `<h1>` + `<title>` |
| 🔗 Compound slugs | Supports `{series}_{timestamp}-{ch}_{page}` format (manhwaweb, etc.) |
| 🌐 Multi-site | Works on any comic/manga site (Spanish, English, Japanese) |
| 🛡️ Comic-only filter | Only saves pages that look like a real comic reader (reader container / several full-size page images + comic context). Ignores stores (Amazon…), social networks, streaming (Pluto TV…), anime sites, product landings and video players. Logic lives in `src/history-filter.js` |
| 🌐 Per-domain control | In the 📖 Historial tab: **🚫 No registrar** (never record this domain, also wipes its entries) or **✅ Registrar siempre** (force-record it, skipping all filters). 🚫 next to each domain in the list does the same; overrides can be reset from "Dominios configurados". Stored in `zap_history_domains` |
| 🧹 Auto-cleanup | Entries from blocked domains already in storage are purged when opening the popup or recording a new chapter |
| 📊 Per-series tracking | Tracks each series independently, even on the same domain |
| 📁 Grouped by domain | History entries are grouped and collapsible by domain in its own tab |
| 🖱️ One-click resume | Click any entry to jump straight to your last chapter |
| 🗑️ Manageable | Delete individual entries or wipe an entire domain at once |
| ⏱️ Timestamps | Shows "hace 5m", "hace 2h", "ayer", "hace 3d", etc. |
| 💾 LRU capped | Keeps the latest 100 entries |

---

## 📘 How to Use

### ⚡ Zap Mode — Remove elements

1. Open the popup and click **⚡ Zap Mode** (or press `Alt+X`, remappable at `chrome://extensions/shortcuts`)
2. Hover over any element on the page — it highlights in red
3. **Click** the element to remove it
4. An "Elemento eliminado — Deshacer" toast appears for 5 seconds
5. The element stays hidden every time you visit that domain
6. Press **Escape** to cancel Zap Mode

> **Tip:** You can pause all zaps for a domain from the popup (⏸️ button). Useful when a page layout changes or you need to see something you hid.

### ⌨️ Key Bind Mode — Click buttons with keys

1. Open the popup and click **⌨️ Key Bind**
2. **Click** any button or link on the page (e.g., *"Siguiente"* / *"Next"*)
3. A blue overlay appears: *"Pulse una tecla para asignar..."*
4. **Press a key** (e.g., `→` right arrow, `N`, `F2`)
5. Done! From now on, pressing that key clicks the button for you
6. Hold **Escape** for 1 second to delete the keybind for the current element

> **Tip:** Keybinds are shown as badges in the popup → easy to remember what's assigned. They don't fire while you're typing in text fields.

### 🤖 Auto Mode — Hands-free comic reading

1. Open the popup → switch to the **🤖 Auto** tab
2. Configure your settings:
   - **Velocidad** — 5 levels from 🐢 Lento to 💨 Rápido
   - **Espera (s)** — How long to wait at the page bottom (0.5–10s)
   - **Tecla Siguiente** — The keybind that clicks your "Next" button
   - **Atajo** — Keyboard shortcut to toggle auto-scroll (e.g., `Ctrl+Shift+A`)
3. Click **▶ Iniciar** (or press your configured shortcut)
4. The page auto-scrolls. When it reaches the bottom, a **countdown badge** (⏳) appears
5. After the countdown, the extension auto-clicks the "Next" button
6. On the new page, auto-scroll **resumes automatically** 🔄
7. Click **■ Parar** (or the countdown badge itself) to stop

> **Tip:** The badge is clickable! Click it while counting down to cancel the auto-advance and stop.

### 📖 Reading History — Track your progress

This one is **fully automatic** — no setup needed!

1. Browse any comic/manga site normally
2. The extension detects the **series name** and **chapter number** from the page
3. Open the popup → **📖 Historial** tab to see your reading history
4. Entries are **grouped by domain** (click to expand/collapse)
5. **Click any entry** to jump directly to that chapter
6. Use **✕** to delete a single entry or **🗑️** to wipe an entire domain

> **How it detects:** The parser checks `<meta og:title>` → `<h1>` → page `<title>` → URL, looking for patterns like *"Series Name Capítulo 42"*, *"Series Ch. 142"*, or *"series-chapter-99"*. It also handles compound slugs like manhwaweb (`series_timestamp-chapter_page`).

---

## 🚀 Install

### From source (developer mode)
1. Clone or download this repo
2. Open `chrome://extensions` (or `edge://extensions`)
3. Enable **Developer mode** (top right)
4. Click **Load unpacked** → select the project folder
5. Pin the extension to your toolbar

### From Chrome Web Store
*Coming soon*

## 🔒 Privacy
All data stays in your browser (`chrome.storage.local`). No servers, analytics or remote code. See [PRIVACY.md](PRIVACY.md).

---

## 🧭 Popup layout

The popup has **4 tabs** for better organization:

```
┌──────────────────────────────────────┐
│          ⚡ Zap & Key ⌨️             │
│  [⚡ Zap & Key] [🤖 Auto] [📖 Hist] [ℹ️ Ayuda] │
├──────────────────────────────────────┤
│                                      │
│  TAB 1 — Zap & Key (default)         │
│  ┌────────────────────────────────┐  │
│  │ [⚡ Zap Mode]  [⌨️ Key Bind]   │  │
│  │                                │  │
│  │ 🗑️ Elementos Bloqueados       │  │
│  │ ▸ example.com (5 guardados)    │  │
│  │   [⏸️] [🗑️]                   │  │
│  │                                │  │
│  │ ⌨️ Atajos de Tecla            │  │
│  │ ▸ example.com (2 atajos)       │  │
│  │   [→] Siguiente         [✕]   │  │
│  │                                │  │
│  │ [📤 Exportar] [📥 Importar]    │  │
│  └────────────────────────────────┘  │
│                                      │
│  TAB 2 — Auto                        │
│  ┌────────────────────────────────┐  │
│  │ Velocidad: [🐢🐌🚶🚀💨]        │  │
│  │ Espera (s): [2] [Atajo: ...]   │  │
│  │ Tecla Sig.: [→ Siguiente]      │  │
│  │ [▶ Iniciar]  [■ Parar]         │  │
│  └────────────────────────────────┘  │
│                                      │
│  TAB 3 — Historial                   │
│  ┌────────────────────────────────┐  │
│  │ ▸ tusmangas.com (2) ← actual   │  │
│  │   One Piece [Cap.1088] hace 2h │  │
│  │   Solo Leveling [Cap.142] ayer │  │
│  │ ▸ manhwaweb.com (1)            │  │
│  │   Manual Supervivencia [Cap.4] │  │
│  └────────────────────────────────┘  │
│                                      │
│  TAB 4 — Ayuda                       │
│  ┌────────────────────────────────┐  │
│  │ ▸ ⚡ Zap Mode — Borrar...      │  │
│  │ ▸ ⌨️ Key Bind — Clics...      │  │
│  │ ▸ 🤖 Auto Mode — Lectura...   │  │
│  │ ▸ 📖 Historial — Seguim...    │  │
│  │ ▸ ⌨️ Atajos de teclado       │  │
│  └────────────────────────────────┘  │
└──────────────────────────────────────┘
```

---

## ⌨️ Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| `Alt+X` | Toggle Zap Mode (remappable) |
| *Custom (per domain)* | Toggle Auto-Scroll (configure in popup) |
| *Your custom keys* | Trigger assigned buttons (per domain) |
| `Escape` | Cancel any active mode / exit fullscreen |

---

## 🧱 Architecture

```
zap-and-key/
├── manifest.json          # MV3 manifest
├── src/
│   ├── content.js         # Main engine (zap, keybinds, auto-scroll, observer, overlay)
│   ├── history-filter.js  # Reading-history filter (comic-reader detection + blocklist)
│   └── background.js      # Service worker
├── popup/
│   ├── popup.html         # Extension popup UI
│   ├── popup.js           # Popup logic (CRUD, auto-mode, shortcut capture, export/import)
│   └── style.css          # Popup styling
├── icons/
│   ├── icon16.png         # Toolbar icon
│   ├── icon48.png         # Extensions page icon
│   └── icon128.png        # Web Store / details icon
└── README.md
```

### Data flow
```
User click → content.js → generateSelector()
    → chrome.storage.local.set({ zap_rules: { domain: [selectors] } })
    → inject <style> with display:none !important
    → MutationObserver watches for DOM changes (SPAs)
    → onChanged listener syncs across tabs

User assigns keybind → showKeybindPrompt() → saveKeybind()
    → chrome.storage.local.set({ zap_keybinds: { domain: [{key, selector, label}] } })
    → setupKeybindListener() adds keydown handler

Auto-scroll start → requestAnimationFrame scroll loop
    → on bottom: countdown badge → click next-button (via keybind selector)
    → auto-resume on next page via loadAutoConfig()

Page load → detectSeriesChapter() → parse URL/title patterns
    → recordReadingHistory() → zap_reading_history storage
    → Popup shows 📖 Historial with click-to-resume
```

---

## 🛠️ Storage keys

| Key | Type | Description |
|-----|------|-------------|
| `zap_rules` | `Record<domain, string[]>` | CSS selectors to hide |
| `zap_paused` | `Record<domain, boolean>` | Paused domains |
| `zap_keybinds` | `Record<domain, Array<{key, selector, label}>>` | Key→element mappings |
| `zap_auto_config` | `Record<domain, {speed, nextKey, waitMs, enabled, autoShortcut}>` | Auto-scroll settings per domain |
| `zap_reading_history` | `Record<slug, {series, chapterNumber, chapterLabel, domain, url, timestamp}>` | Reading progress tracker |
| `zap_history_domains` | `Record<hostname, 'block' \| 'allow'>` | Manual per-domain overrides for the reading history |

---

## 📤 Export / Import

- **Export** downloads a `.json` file with all rules, paused state, keybinds, and auto-config
- **Import** merges into existing data (shows confirmation first)

---

## 🌐 Browser support

| Browser | Status |
|---------|--------|
| Chrome 88+ | ✅ Full support |
| Edge 88+ | ✅ Full support |
| Brave | ✅ Full support |
| Opera | ✅ Full support |
| Firefox 115+ | ✅ Supported (separate package, see below) |

---

### 🏗️ Building the packages

`manifest.json` is the Chrome manifest (also used for *Load unpacked*). `manifest.firefox.json` is an overlay merged on top of it for Firefox (event-page background + `browser_specific_settings`).

```
node build.js
→ dist/zap-and-key-chrome-<version>.zip   (Chrome Web Store / Edge Add-ons)
→ dist/zap-and-key-firefox-<version>.zip  (addons.mozilla.org)
```

To test in Firefox: `about:debugging#/runtime/this-firefox` → *Load Temporary Add-on* → pick `manifest.json` of the unzipped Firefox package.

---

## 📝 License

MIT — do whatever you want. PRs welcome!

---

## 🔗 Links

- [GitHub Repository](https://github.com/Pleniluni0/zap-and-key)
- [Report an issue](https://github.com/Pleniluni0/zap-and-key/issues)
