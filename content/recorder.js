(function () {
    if (window.__PROCESS_RECORDER_ACTIVE__) return;
    window.__PROCESS_RECORDER_ACTIVE__ = true;

    let isRecording = false;
    let pendingInteraction = null;
    let highlightElement = null;
    let styleElement = null; 
    let lastClickTime = 0;
    let lastClickTarget = null;

    chrome.runtime.sendMessage({ action: 'CHECK_ACTIVE' }, (res) => {
        if (res && res.isRecording) isRecording = true;
    });

    chrome.runtime.onMessage.addListener((request) => {
        if (request.action === 'STATE_CHANGED') {
            isRecording = request.isRecording;
            if (!isRecording && pendingInteraction) {
                commitPendingInteraction();
            }
        }
    });

    function generateId() {
        return 'step-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    }

    function formatHumanName(str) {
        if (!str) return null;
        return str.replace(/[-_]/g, ' ')
                  .replace(/([a-z])([A-Z])/g, '$1 $2')
                  .replace(/\b\w/g, c => c.toUpperCase())
                  .trim();
    }

    function getElementName(el) {
        if (!el) return 'Element';
        if (el.labels && el.labels.length > 0) return el.labels[0].innerText.trim();
        if (el.hasAttribute('aria-label')) return el.getAttribute('aria-label').trim();
        
        let visibleText = el.innerText?.trim() || el.value?.trim();
        if (visibleText && visibleText.length < 50) return visibleText;

        if (el.placeholder) return el.placeholder.trim();
        if (el.title) return el.title.trim();
        if (el.name) return formatHumanName(el.name);
        if (el.id) return formatHumanName(el.id);
        
        return null;
    }

    function isSensitive(el) {
        const type = (el.type || '').toLowerCase();
        const name = (el.name || '').toLowerCase();
        const id = (el.id || '').toLowerCase();
        
        if (type === 'password') return true;
        
        const sensitiveKeywords = ['password', 'pin', 'cvv', 'cvc', 'cardnumber', 'creditcard'];
        return sensitiveKeywords.some(keyword => name.includes(keyword) || id.includes(keyword));
    }

    function drawHighlight(target) {
        removeHighlight();
        if (!target) return;

        styleElement = document.createElement('style');
        styleElement.innerHTML = '* { caret-color: transparent !important; }';
        document.head.appendChild(styleElement);

        const rect = target.getBoundingClientRect();
        highlightElement = document.createElement('div');
        highlightElement.style.cssText = `
            position: fixed; top: ${rect.top}px; left: ${rect.left}px;
            width: ${rect.width}px; height: ${rect.height}px;
            border: 3px solid #0052cc; background-color: rgba(0, 82, 204, 0.1);
            z-index: 2147483647; pointer-events: none; transition: all 0.1s ease;
        `;
        document.body.appendChild(highlightElement);
    }

    function removeHighlight() {
        if (highlightElement && highlightElement.parentNode) {
            highlightElement.parentNode.removeChild(highlightElement);
        }
        highlightElement = null;

        if (styleElement && styleElement.parentNode) {
            styleElement.parentNode.removeChild(styleElement);
        }
        styleElement = null;
    }

    function commitPendingInteraction() {
        if (!pendingInteraction) return;
        const p = pendingInteraction;
        pendingInteraction = null; 
        
        let description = '';
        const name = getElementName(p.element) || 'field';

        if (p.type === 'input') {
            if (isSensitive(p.element)) {
                description = `Enter the required information in the "${name}" field.`;
            } else if (p.value) {
                description = `Enter "${p.value.trim()}" in the "${name}" field.`;
            } else {
                description = `Click the "${name}" field to continue.`;
            }
        } else if (p.type === 'click') {
            const tag = p.element.tagName.toLowerCase();
            const type = p.element.type ? p.element.type.toLowerCase() : '';
            if (tag === 'button' || type === 'submit' || p.element.getAttribute('role') === 'button') {
                description = `Click "${name}" to continue.`;
            } else if (tag === 'a') {
                description = `Click "${name}" to navigate.`;
            } else if (type === 'checkbox') {
                description = p.element.checked ? `Select "${name}".` : `Clear "${name}".`;
            } else if (type === 'radio') {
                description = `Select "${name}".`;
            } else {
                description = `Click "${name}" to continue.`;
            }
        } else if (p.type === 'select') {
             const selectedText = p.element.options[p.element.selectedIndex]?.text || 'option';
             description = `Select "${selectedText}" from the "${name}" dropdown.`;
        } else if (p.type === 'tab') {
             const toName = getElementName(document.activeElement) || 'the next field';
             description = `Press Tab to move from "${name}" to "${toName}".`;
        } else {
            return;
        }

        const stepData = {
            id: generateId(), action: p.type, description: description,
            url: window.location.href, title: document.title
        };

        drawHighlight(p.element);
        chrome.runtime.sendMessage({ action: 'COMMIT_STEP', step: stepData }, () => removeHighlight());
    }

    // 1. Mousedown solely commits text fields if you click elsewhere
    document.addEventListener('mousedown', (e) => {
        if (!isRecording) return;
        if (pendingInteraction && pendingInteraction.type === 'input' && pendingInteraction.element !== e.target) {
            commitPendingInteraction();
        }
    }, true);

    // 2. Click strictly handles buttons/actions (with Debouncing and Tag Filtering)
    document.addEventListener('click', (e) => {
        if (!isRecording) return;
        const tag = e.target.tagName.toLowerCase();
        
        // Ignore clicks on <label> and <select> to prevent double-firing natively by the browser
        if (tag === 'label' || tag === 'select' || tag === 'option') return; 

        const isTextInput = (tag === 'input' && !['checkbox', 'radio', 'submit', 'button', 'file', 'image', 'reset'].includes(e.target.type)) || tag === 'textarea';

        if (!isTextInput) {
            const now = Date.now();
            if (now - lastClickTime < 400 && lastClickTarget === e.target) return; 
            lastClickTime = now;
            lastClickTarget = e.target;

            if (pendingInteraction && pendingInteraction.element !== e.target) {
                commitPendingInteraction();
            }

            pendingInteraction = { type: 'click', element: e.target };
            commitPendingInteraction();
        }
    }, true);

    document.addEventListener('input', (e) => {
        if (!isRecording) return;
        if (pendingInteraction && pendingInteraction.element === e.target) {
            pendingInteraction.value = e.target.value; 
        } else {
            pendingInteraction = { type: 'input', element: e.target, value: e.target.value };
        }
    }, true);

    document.addEventListener('change', (e) => {
        if (!isRecording) return;
        if (e.target.tagName.toLowerCase() === 'select') {
            commitPendingInteraction(); 
            pendingInteraction = { type: 'select', element: e.target };
            commitPendingInteraction();
        }
    }, true);

    document.addEventListener('keydown', (e) => {
        if (!isRecording) return;
        if (e.key === 'Tab') {
            const activeEl = document.activeElement;
            commitPendingInteraction(); 
            setTimeout(() => {
                pendingInteraction = { type: 'tab', element: activeEl };
                commitPendingInteraction();
            }, 15);
        } else if (e.key === 'Enter') {
            commitPendingInteraction();
        } else if (e.key === 'Escape') {
            commitPendingInteraction();
        }
    }, true);

    document.addEventListener('focusout', (e) => {
        if (!isRecording && pendingInteraction && pendingInteraction.element === e.target) {
            commitPendingInteraction();
        }
    }, true);

    window.addEventListener('beforeunload', () => {
        if (isRecording) commitPendingInteraction();
    });

})();