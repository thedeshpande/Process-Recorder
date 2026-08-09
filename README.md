# Process Recorder - Chrome Extension

A lightweight, professional Chrome Extension that translates technical browser actions into clean, human-readable process documentation. Record your workflow, review the generated steps, and export them as a polished PDF.

## 🚀 Features

*   **Semantic Action Translation:** Translates raw DOM events into readable instructions (e.g., *Enter "student" in the "Username" field* instead of *Click HTMLInputElement*).
*   **Smart State Machine:** Buffers typing and debounces clicks to completely eliminate duplicate steps and ghost clicks.
*   **Intelligent Privacy Masking:** Automatically detects sensitive fields (passwords, PINs, credit cards) and redacts the typed values from the final documentation.
*   **Iframe & SPA Resilience:** The recording state is managed by a persistent Background Service Worker, meaning your recording survives page reloads, iframe transitions, and Single Page Application (SPA) routing.
*   **Customizable Export:** Review, edit, or delete steps before exporting. Toggle screenshots on or off to generate either a full visual guide or a lightweight text-only PDF.
*   **Local Processing:** 100% of the recording and PDF generation happens locally in your browser. No external backends, no APIs, and no data leaves your machine.

## 📁 Project Structure

\`\`\`text
Process-Recorder/
│
├── assets/                  # Extension icons and logos
│   ├── logo-16.png
│   ├── logo-48.png
│   └── logo-128.png
│
├── background/
│   └── background.js        # Service worker: Single source of truth for recording state
│
├── content/
│   └── recorder.js          # Injected script: Event listener, state machine, and highlighter
│
├── export/
│   ├── jspdf.umd.min.js     # jsPDF library for local PDF generation
│   └── pdf.js               # PDF layout and rendering logic
│
├── popup/
│   ├── popup.html           # Extension UI structure
│   ├── popup.css            # Extension UI styling
│   └── popup.js             # UI logic and background state synchronization
│
└── manifest.json            # Manifest V3 extension configuration
\`\`\`

## 🛠️ Installation (Developer Mode)

To install and test the extension locally in Google Chrome:

1. Download or clone this repository to your local machine.
2. Open Google Chrome and navigate to \`chrome://extensions/\`.
3. Toggle **Developer mode** ON (top right corner).
4. Click the **Load unpacked** button (top left).
5. Select the root \`Process-Recorder\` folder.
6. The extension will now appear in your browser toolbar!

## 📖 How to Use

1. **Start:** Click the Process Recorder icon in your Chrome toolbar and click **Start Recording**.
2. **Perform:** Walk through your process normally. The extension will draw a subtle blue box around elements as it captures your intent.
3. **Stop:** Click the extension icon again and click **Stop Recording**.
4. **Review:** Edit step descriptions or delete unnecessary steps directly in the popup UI.
5. **Export:** Use the checkbox to choose whether to include screenshots, then click **Download PDF**.

## 🏗️ Architecture Note

This extension utilizes a **Semantic State Machine** architecture. 
Instead of mapping raw `input` or `click` events 1:1 to steps (which causes massive duplication), the `recorder.js` content script buffers user interactions. A step is only committed and sent to `background.js` when the user signals intent completion (e.g., tabbing away, clicking elsewhere, or pressing Enter). 

The `background.js` service worker holds the authoritative state, ensuring that steps are never lost even if the user rapidly navigates between pages.# Process-Recorder
