// Accessibility Manager

export const accessibilitySettings = {
    highContrast: false,
    largeText: false,
    leftHanded: false,
    voiceControl: false
};

const listeners = [];

export function toggleAccessibility(key, value) {
    if (accessibilitySettings.hasOwnProperty(key)) {
        accessibilitySettings[key] = value;
        applyAccessibility();
        listeners.forEach(l => l(accessibilitySettings));
    }
}

export function subscribeAccessibility(callback) {
    listeners.push(callback);
    callback(accessibilitySettings);
    return () => {
        const idx = listeners.indexOf(callback);
        if (idx > -1) listeners.splice(idx, 1);
    };
}

export function applyAccessibility() {
    const html = document.documentElement;
    const body = document.body;

    // High Contrast
    if (accessibilitySettings.highContrast) {
        body.classList.add('high-contrast');
    } else {
        body.classList.remove('high-contrast');
    }

    // Large Text
    if (accessibilitySettings.largeText) {
        html.style.fontSize = '120%';
    } else {
        html.style.fontSize = '100%';
    }

    // Left Handed Mode
    if (accessibilitySettings.leftHanded) {
        body.classList.add('left-handed');
    } else {
        body.classList.remove('left-handed');
    }

    // Save to local storage for now (would sync to backend ideally)
    localStorage.setItem('signalbridge_a11y', JSON.stringify(accessibilitySettings));
}

export function initAccessibility() {
    try {
        const saved = JSON.parse(localStorage.getItem('signalbridge_a11y'));
        if (saved) {
            Object.assign(accessibilitySettings, saved);
        }
    } catch (e) {}
    applyAccessibility();
}
