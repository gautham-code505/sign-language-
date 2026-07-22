/**
 * SignalBridge AI — API Service
 * Fetch-based client for all backend endpoints.
 */

import { API_BASE } from '../utils/constants.js';

async function request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const config = {
        headers: { 'Content-Type': 'application/json' },
        ...options,
    };

    try {
        const response = await fetch(url, config);
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `HTTP ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`API Error [${endpoint}]:`, error);
        throw error;
    }
}

// ── Translation ─────────────────────────────────────────

export async function logSignPrediction(gesture, confidence, landmarks = null) {
    return request('/predict-sign', {
        method: 'POST',
        body: JSON.stringify({ gesture, confidence, landmarks }),
    });
}

export async function logSpeechToText(text, confidence = 0.9) {
    return request('/speech-to-text', {
        method: 'POST',
        body: JSON.stringify({ text, confidence }),
    });
}

// ── Emergency ───────────────────────────────────────────

export async function logEmergency(phrase, severity = 'high') {
    return request('/emergency', {
        method: 'POST',
        body: JSON.stringify({ phrase, severity }),
    });
}

export async function getEmergencyHistory(limit = 20) {
    return request(`/emergency/history?limit=${limit}`);
}

// ── History & Stats ─────────────────────────────────────

export async function getHistory(limit = 50, offset = 0) {
    return request(`/history?limit=${limit}&offset=${offset}`);
}

export async function getStats() {
    return request('/stats');
}

// ── Settings ────────────────────────────────────────────

export async function getSettings() {
    return request('/settings');
}

export async function updateSettings(settings) {
    return request('/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
    });
}

// ── Health ──────────────────────────────────────────────

export async function checkHealth() {
    return request('/health');
}

// ── Gesture Studio ──────────────────────────────────────

export async function getDatasets() {
    return request('/studio/datasets');
}

export async function saveDataset(datasetName, samples) {
    return request('/studio/datasets', {
        method: 'POST',
        body: JSON.stringify({ name: datasetName, samples }),
    });
}

export async function getModels() {
    return request('/studio/models');
}

export async function saveModel(modelData) {
    return request('/studio/models', {
        method: 'POST',
        body: JSON.stringify(modelData),
    });
}

// ── AI Gateway ──────────────────────────────────────────

export async function chatWithAI(messages, systemPrompt = null, language = 'en') {
    return request('/chat', {
        method: 'POST',
        body: JSON.stringify({
            messages,
            system_prompt: systemPrompt,
            language,
        }),
    });
}

export async function translateText(text, targetLanguage = 'en') {
    return request('/translate', {
        method: 'POST',
        body: JSON.stringify({ text, target_language: targetLanguage }),
    });
}

export async function getAvatarSequence(text) {
    return request('/avatar', {
        method: 'POST',
        body: JSON.stringify({ text }),
    });
}

export async function explainGesture(gesture) {
    return request('/explain', {
        method: 'POST',
        body: JSON.stringify({ gesture }),
    });
}

export async function restructureGestures(gestures, language = 'en', context = 'medical') {
    return request('/ai/restructure', {
        method: 'POST',
        body: JSON.stringify({
            gestures,
            language,
            context,
        }),
    });
}

export async function getAIProviders() {
    return request('/ai/providers');
}


