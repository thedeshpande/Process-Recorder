# 🚀 Process Recorder

A lightweight Chrome Extension that records browser interactions and converts them into **clean, human-readable process documentation**.

Process Recorder captures user actions such as clicks, text entry, selections, and navigation, intelligently combines related actions, and generates a structured process that can be reviewed and exported as a PDF.

---

## 🎯 Project Overview

Traditional browser recorders often capture every low-level browser event separately.

For example:

```text
Click Input Field
Type "Prajwal"
Input Event
Input Event
Blur Event
```

This can result in duplicate and unnecessary documentation.

Process Recorder takes a **semantic approach** by understanding related interactions and converting them into a meaningful process step.

### Example

Instead of generating:

```text
Click First Name field
Enter P
Enter Pr
Enter Pra
Enter Praj
Enter Prajw
Enter Prajwa
Enter Prajwal
```

Process Recorder generates:

```text
Click the "First Name" field and enter "Prajwal".
```

The goal is to create documentation that is **simple, readable, and useful to humans**.

---

# ✨ Features

## 🧠 Semantic Action Translation

Converts raw browser events into meaningful instructions.

### Example

```text
Raw Event:
Click HTMLInputElement

Generated Step:
Enter "student" in the "Username" field.
```

The recorder focuses on the user's intent rather than exposing technical DOM information.

---

## ⚙️ Smart State Machine

Process Recorder uses a state machine to manage browser interactions.

Related events are buffered and combined into a single meaningful action.

For example:

```text
Click First Name
       ↓
Start Typing
       ↓
User Enters "Prajwal"
       ↓
Leave Field
       ↓
Semantic Action Generated
```

Result:

```text
Click the "First Name" field and enter "Prajwal".
```

This helps prevent:

- Duplicate steps
- Ghost clicks
- Individual typing events
- Unnecessary screenshots
- Fragmented documentation

---

## 🔐 Intelligent Privacy Masking

Sensitive information is automatically handled to prevent confidential values from appearing in generated documentation.

The recorder can identify sensitive fields such as:

- Password fields
- PIN fields
- Credit card fields
- Other sensitive input fields

Sensitive values can be masked or redacted before they are included in the final documentation.

---

## 🌐 Iframe & SPA Resilience

The recording state is maintained by the **Background Service Worker**.

This allows the recording session to remain synchronized across:

- Page reloads
- SPA navigation
- Route changes
- Iframe transitions
- Browser navigation

The background service worker acts as the central source of truth for the recording session.

---

## 📸 Screenshot Support

Screenshots can be enabled or disabled during PDF export.

### With Screenshots

```text
Step 1
   ↓
Screenshot
   ↓
Step 2
   ↓
Screenshot
   ↓
Step 3
```

### Without Screenshots

```text
Step 1
Step 2
Step 3
Step 4
```

This allows users to create either a **visual process guide** or a lightweight **text-only document**.

---

## ✏️ Review & Edit

Before generating the final PDF, users can:

- Review recorded steps
- Edit step descriptions
- Delete unnecessary steps
- Review screenshots
- Enable or disable screenshots

This ensures that the final documentation contains only useful information.

---

## 📄 PDF Export

The recorded process can be exported as a PDF.

The generated document can be used for:

- SOP documentation
- Training guides
- QA documentation
- User manuals
- IT procedures
- Business process documentation
- Knowledge transfer

---

## 🔒 Local Processing

Process Recorder performs recording and PDF generation locally within the browser.

```text
Browser
   │
   ├── Record Actions
   │
   ├── Process Events
   │
   ├── Generate Steps
   │
   └── Generate PDF
```

No external backend is required for the recording workflow.

---

# 📁 Project Structure

```text
Process-Recorder/
│
├── assets/
│   ├── logo-16.png
│   ├── logo-48.png
│   └── logo-128.png
│
├── background/
│   └── background.js
│
├── content/
│   └── recorder.js
│
├── export/
│   ├── jspdf.umd.min.js
│   └── pdf.js
│
├── popup/
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
│
├── manifest.json
└── README.md
```

## 📌 Component Description

| File / Directory | Description |
|---|---|
| `assets/` | Extension icons and logos |
| `background/background.js` | Background service worker and recording state management |
| `content/recorder.js` | Browser event detection, semantic processing, state machine and element highlighting |
| `export/jspdf.umd.min.js` | Local jsPDF library |
| `export/pdf.js` | PDF layout and rendering logic |
| `popup/popup.html` | Extension popup structure |
| `popup/popup.css` | Extension popup styling |
| `popup/popup.js` | Popup UI logic and background state synchronization |
| `manifest.json` | Chrome Manifest V3 configuration |
| `README.md` | Project documentation |

---

# 🏗️ Architecture

Process Recorder follows a **Semantic State Machine Architecture**.

```text
                     Chrome Browser
                           │
                           ▼
                 ┌──────────────────┐
                 │   Popup UI       │
                 │                  │
                 │ popup.html       │
                 │ popup.css        │
                 │ popup.js         │
                 └────────┬─────────┘
                          │
                          ▼
                 ┌──────────────────┐
                 │ Background       │
                 │ Service Worker   │
                 │                  │
                 │ background.js    │
                 └────────┬─────────┘
                          │
                          ▼
                 ┌──────────────────┐
                 │ Content Script   │
                 │                  │
                 │ recorder.js      │
                 └────────┬─────────┘
                          │
                          ▼
                 ┌──────────────────┐
                 │ Browser Events   │
                 │                  │
                 │ Click            │
                 │ Input            │
                 │ Select           │
                 │ Keyboard         │
                 │ Navigation       │
                 └──────────────────┘
```

---

# 🔄 Recording Workflow

```text
User Interaction
       │
       ▼
Content Script
       │
       ▼
Event Detection
       │
       ▼
Semantic Processing
       │
       ▼
State Machine
       │
       ├── Buffer Events
       ├── Combine Related Actions
       └── Remove Duplicate Events
       │
       ▼
Background Service Worker
       │
       ▼
Recorded Step
       │
       ▼
Popup Review
       │
       ▼
PDF Generation
```

---

# 🧠 Semantic State Machine

The semantic state machine is one of the core components of the extension.

A traditional recorder may treat every browser event as a separate action:

```text
Click
 ↓
Input
 ↓
Input
 ↓
Input
 ↓
Input
 ↓
Blur
```

Process Recorder instead groups related events:

```text
Click First Name
       +
Type "Prajwal"
       +
Leave Field
       ↓
Single Semantic Action
```

Result:

```text
Click the "First Name" field and enter "Prajwal".
```

This approach produces cleaner and more useful process documentation.

---

# 🔄 Event Processing

The content script listens for browser interactions and temporarily buffers relevant events.

```text
Browser Event
      │
      ▼
Event Classification
      │
      ├── Click
      ├── Input
      ├── Select
      ├── Keyboard
      └── Navigation
      │
      ▼
State Machine
      │
      ▼
Action Combination
      │
      ▼
Semantic Step
      │
      ▼
Background Service Worker
      │
      ▼
Stored Recording
```

The state machine determines when an interaction should be committed as a final documentation step.

---

# 🛠️ Installation

## Prerequisites

You need:

- Google Chrome
- A local copy of this repository
- Git (optional)

---

## Install Using Git

Clone the repository:

```bash
git clone <YOUR_REPOSITORY_URL>
```

Navigate into the project:

```bash
cd Process-Recorder
```

---

## Install Using Chrome Developer Mode

1. Open Google Chrome.

2. Navigate to:

```text
chrome://extensions/
```

3. Enable **Developer mode**.

4. Click **Load unpacked**.

5. Select the root:

```text
Process-Recorder/
```

6. The extension will appear in the Chrome extensions list.

7. Pin **Process Recorder** to the Chrome toolbar.

---

# 📖 How to Use

## Step 1 — Start Recording

Click the **Process Recorder** icon in the Chrome toolbar.

Click:

```text
Start Recording
```

The extension will begin capturing browser interactions.

---

## Step 2 — Perform Your Process

Perform your normal workflow.

For example:

```text
Open Website
      ↓
Click Login
      ↓
Enter Username
      ↓
Enter Password
      ↓
Click Login
      ↓
Open Dashboard
      ↓
Update Information
```

Process Recorder converts these interactions into readable process steps.

---

## Step 3 — Stop Recording

Once the workflow is completed:

1. Open the Process Recorder popup.
2. Click **Stop Recording**.

The recorded steps will be available for review.

---

## Step 4 — Review Steps

Review the generated steps.

You can:

- Edit descriptions
- Delete unwanted steps
- Review screenshots
- Correct generated instructions

---

## Step 5 — Export PDF

Choose whether screenshots should be included.

Then click:

```text
Download PDF
```

The PDF will be generated locally.

---

# 🔐 Privacy & Security

Process Recorder is designed around local processing.

### Local Recording

Browser interactions are processed locally by the extension.

### Sensitive Information

Sensitive input fields can be detected and their values masked.

### No Backend Required

The extension does not require a dedicated backend server.

### Local PDF Generation

PDF generation is performed locally using the bundled PDF library.

---

# 📦 Dependencies

The project currently uses:

- **Chrome Extension APIs**
- **jsPDF**

The required PDF library is included locally in the project.

```text
export/
├── jspdf.umd.min.js
└── pdf.js
```

---

# 🧪 Development

To modify and test the extension:

1. Open the project in VS Code or another IDE.
2. Modify the required files.
3. Open:

```text
chrome://extensions/
```

4. Locate **Process Recorder**.
5. Click **Reload**.
6. Refresh the target webpage.
7. Start a new recording session.

For changes to the content script, background service worker, or manifest, reloading the extension is recommended before testing.

---

# 🐛 Troubleshooting

## Extension Does Not Load

Check the following:

- Developer mode is enabled.
- The correct project root was selected.
- `manifest.json` exists.
- Chrome does not report manifest errors.

---

## Recording Does Not Start

Try:

1. Reloading the extension.
2. Refreshing the target webpage.
3. Starting a new recording session.
4. Checking the background service worker console.

---

## Duplicate Steps Are Generated

The state machine is designed to combine related actions.

If duplicate steps appear:

1. Stop recording.
2. Reload the extension.
3. Refresh the webpage.
4. Start a new recording.

If the issue continues, inspect:

```text
content/recorder.js
```

---

## PDF Is Not Generated

Verify that the following files exist:

```text
export/
├── jspdf.umd.min.js
└── pdf.js
```

Also verify that the files are correctly referenced by the extension.

---

# 🚧 Future Enhancements

Potential future improvements include:

- Improved semantic action detection
- Better element identification
- Advanced screenshot handling
- Improved sensitive-data detection
- Enhanced SPA navigation support
- Additional PDF customization
- Additional export formats
- Improved process grouping
- More intelligent action descriptions

---

# 🎯 Use Cases

## 🏢 Business Process Documentation

Automatically document repetitive browser-based workflows.

## 🧪 QA & Testing

Create process documentation while performing manual testing.

## 📚 Training Documentation

Create step-by-step guides for employees and users.

## 📝 SOP Creation

Convert browser workflows into Standard Operating Procedures.

## 💻 IT Operations

Document administrative browser-based procedures.

## 🎓 Knowledge Transfer

Capture workflows performed by experienced team members and convert them into reusable documentation.

---

# 🤝 Contributing

Contributions and suggestions are welcome.

Create a feature branch:

```bash
git checkout -b feature/your-feature
```

Stage your changes:

```bash
git add .
```

Commit your changes:

```bash
git commit -m "Add your feature"
```

Push the branch:

```bash
git push origin feature/your-feature
```

Then open a Pull Request.

---

# 📄 License

This project currently does not specify a license.

Add a license here if you decide to open-source the project.

For example:

```text
MIT License
```

---

# 👨‍💻 Author

**Prajwal Deshpande**

---

# ⭐ Project Goal

The goal of **Process Recorder** is simple:

> **Turn browser interactions into clean, understandable, and reusable process documentation.**

Instead of manually documenting every step of a browser workflow, Process Recorder captures the process and transforms it into structured documentation that can be reviewed and exported as a PDF.