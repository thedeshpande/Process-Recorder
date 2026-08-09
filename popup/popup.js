document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start-btn');
    const stopBtn = document.getElementById('stop-btn');
    const statusText = document.getElementById('status-text');
    const stepCount = document.getElementById('step-count');
    const reviewSection = document.getElementById('review-section');
    const list = document.getElementById('steps-list'); 
    const downloadBtn = document.getElementById('download-btn');
    const toggleScreenshots = document.getElementById('toggle-screenshots');

    function updateUI(state) {
        toggleScreenshots.checked = state.includeScreenshots;

        if (state.isRecording) {
            statusText.innerText = "Recording in progress...";
            startBtn.style.display = 'none';
            stopBtn.style.display = 'block';
            toggleScreenshots.disabled = true; // Lock preference during recording
            stepCount.innerText = `Captured Steps: ${state.steps.length}`;
            reviewSection.style.display = 'none';
        } else {
            statusText.innerText = "Ready to record";
            startBtn.style.display = 'block';
            stopBtn.style.display = 'none';
            toggleScreenshots.disabled = false;
            stepCount.innerText = state.steps.length > 0 ? `Captured Steps: ${state.steps.length}` : '';
            
            if (state.steps.length > 0) {
                renderReview(state.steps);
                reviewSection.style.display = 'block';
            } else {
                reviewSection.style.display = 'none';
            }
        }
    }

    chrome.runtime.sendMessage({ action: 'GET_STATE' }, updateUI);

    toggleScreenshots.addEventListener('change', (e) => {
        chrome.runtime.sendMessage({ action: 'TOGGLE_SCREENSHOTS', value: e.target.checked });
    });

    startBtn.addEventListener('click', () => {
        chrome.runtime.sendMessage({ action: 'START_RECORDING' }, (state) => {
            chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
                if (tabs[0]) chrome.tabs.sendMessage(tabs[0].id, { action: 'STATE_CHANGED', isRecording: true });
            });
            updateUI(state);
            window.close();
        });
    });

    stopBtn.addEventListener('click', () => {
        chrome.runtime.sendMessage({ action: 'STOP_RECORDING' }, (state) => {
            chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
                if (tabs[0]) chrome.tabs.sendMessage(tabs[0].id, { action: 'STATE_CHANGED', isRecording: false });
            });
            updateUI(state);
        });
    });

    function renderReview(steps) {
        if (!list) return;
        list.innerHTML = '';

        steps.forEach((step) => {
            const div = document.createElement('div');
            div.className = 'step-item';
            div.innerHTML = `
                <h4>Step ${step.sequence}</h4>
                <textarea class="step-desc" data-id="${step.id}">${step.description}</textarea>
                ${step.screenshot ? `<img src="${step.screenshot}" width="100%" />` : ''}
                <button class="delete-btn" data-id="${step.id}">Delete</button>
                <hr/>
            `;
            list.appendChild(div);
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                chrome.runtime.sendMessage({ action: 'DELETE_STEP', stepId: id }, updateUI);
            });
        });

        document.querySelectorAll('.step-desc').forEach(txt => {
            txt.addEventListener('change', (e) => {
                const id = e.target.getAttribute('data-id');
                chrome.runtime.sendMessage({ action: 'UPDATE_DESCRIPTION', stepId: id, description: e.target.value });
            });
        });
    }

    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            if (typeof window.generatePDF === 'function') {
                chrome.runtime.sendMessage({ action: 'GET_STATE' }, (state) => {
                    window.generatePDF(state.steps);
                });
            }
        });
    }
});