let recordingState = {
    isRecording: false,
    includeScreenshots: true,
    sessionId: null,
    startedAt: null,
    steps: []
};

chrome.storage.local.get(['recordingState'], (res) => {
    if (res.recordingState) {
        recordingState = res.recordingState;
    }
});

function saveState() {
    chrome.storage.local.set({ recordingState });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'GET_STATE') {
        sendResponse(recordingState);
        return true;
    }

    if (request.action === 'TOGGLE_SCREENSHOTS') {
        recordingState.includeScreenshots = request.value;
        saveState();
        sendResponse(recordingState);
        return true;
    }

    if (request.action === 'START_RECORDING') {
        recordingState = {
            isRecording: true,
            includeScreenshots: recordingState.includeScreenshots, // Preserve toggle preference
            sessionId: Date.now().toString(),
            startedAt: Date.now(),
            steps: []
        };
        saveState();
        sendResponse(recordingState);
        return true;
    }

    if (request.action === 'STOP_RECORDING') {
        recordingState.isRecording = false;
        saveState();
        sendResponse(recordingState);
        return true;
    }

    if (request.action === 'CHECK_ACTIVE') {
        sendResponse({ isRecording: recordingState.isRecording });
        return true;
    }

    if (request.action === 'COMMIT_STEP') {
        if (!recordingState.isRecording) {
            sendResponse({ success: false });
            return true;
        }

        const step = request.step;
        step.sequence = recordingState.steps.length + 1;
        
        recordingState.steps.push(step);
        saveState();

        // If the user disabled screenshots, skip capture and return immediately
        if (!recordingState.includeScreenshots) {
            sendResponse({ success: true, stepId: step.id });
            return true;
        }

        // Reduced delay to 50ms to beat page navigations, using fast JPEG compression
        setTimeout(() => {
            chrome.tabs.captureVisibleTab(sender.tab.windowId, { format: 'jpeg', quality: 70 }, (dataUrl) => {
                if (!chrome.runtime.lastError) {
                    const existingStep = recordingState.steps.find(s => s.id === step.id);
                    if (existingStep) {
                        existingStep.screenshot = dataUrl;
                        saveState();
                    }
                }
                sendResponse({ success: true, stepId: step.id });
            });
        }, 50);

        return true; 
    }

    if (request.action === 'DELETE_STEP') {
        recordingState.steps = recordingState.steps.filter(s => s.id !== request.stepId);
        recordingState.steps.forEach((s, i) => s.sequence = i + 1);
        saveState();
        sendResponse(recordingState);
        return true;
    }

    if (request.action === 'UPDATE_DESCRIPTION') {
        const step = recordingState.steps.find(s => s.id === request.stepId);
        if (step) {
            step.description = request.description;
            saveState();
        }
        sendResponse(recordingState);
        return true;
    }
});