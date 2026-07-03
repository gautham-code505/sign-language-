/**
 * SignalBridge AI — Speech to Sign Service
 * Converts spoken/text input into ASL sign sequences.
 * 100% client-side — no API limits, no external calls.
 */

/** Predefined phrase → sign mappings */
const PHRASE_SIGNS = {
    'hello': 'Hello',
    'hi': 'Hello',
    'hey': 'Hello',
    'thank you': 'Thank You',
    'thanks': 'Thank You',
    'thank': 'Thank You',
    'yes': 'Yes',
    'yeah': 'Yes',
    'yep': 'Yes',
    'no': 'No',
    'nope': 'No',
    'help': 'Help',
    'please': 'Please',
    'sorry': 'Sorry',
    'stop': 'Stop',
    'ok': 'OK',
    'okay': 'OK',
    'i love you': 'I Love You',
    'love you': 'I Love You',
    'need doctor': 'Need Doctor',
    'doctor': 'Need Doctor',
    'need ambulance': 'Need Ambulance',
    'ambulance': 'Need Ambulance',
    'chest pain': 'Chest Pain',
    'emergency': 'Emergency',
    'goodbye': 'Goodbye',
    'bye': 'Goodbye',
    'water': 'Water',
    'food': 'Food',
    'pain': 'Pain',
    'bathroom': 'Bathroom',
    'name': 'Name',
    'how are you': 'How Are You',
    'nice to meet you': 'Nice To Meet You',
};

/** ASL finger positions for each letter (thumb, index, middle, ring, pinky) */
export const SIGN_POSES = {
    A: { thumb: 1, index: 0, middle: 0, ring: 0, pinky: 0, label: 'A' },
    B: { thumb: 0, index: 1, middle: 1, ring: 1, pinky: 1, label: 'B' },
    C: { thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, label: 'C', curved: true },
    D: { thumb: 1, index: 1, middle: 0, ring: 0, pinky: 0, label: 'D' },
    E: { thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0, label: 'E', closed: true },
    F: { thumb: 1, index: 1, middle: 1, ring: 1, pinky: 0, label: 'F', pinch: true },
    G: { thumb: 0, index: 1, middle: 0, ring: 0, pinky: 0, label: 'G', point: true },
    H: { thumb: 0, index: 1, middle: 1, ring: 0, pinky: 0, label: 'H', horizontal: true },
    I: { thumb: 0, index: 0, middle: 0, ring: 0, pinky: 1, label: 'I' },
    J: { thumb: 0, index: 0, middle: 0, ring: 0, pinky: 1, label: 'J', motion: 'j' },
    K: { thumb: 1, index: 1, middle: 1, ring: 0, pinky: 0, label: 'K', v: true },
    L: { thumb: 1, index: 1, middle: 0, ring: 0, pinky: 0, label: 'L', l: true },
    M: { thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0, label: 'M', over: 3 },
    N: { thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0, label: 'N', over: 2 },
    O: { thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, label: 'O', circle: true },
    P: { thumb: 0, index: 1, middle: 1, ring: 0, pinky: 0, label: 'P', down: true },
    Q: { thumb: 0, index: 1, middle: 0, ring: 0, pinky: 0, label: 'Q', down: true },
    R: { thumb: 0, index: 1, middle: 1, ring: 0, pinky: 0, label: 'R', cross: true },
    S: { thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0, label: 'S', fist: true },
    T: { thumb: 1, index: 0, middle: 0, ring: 0, pinky: 0, label: 'T', between: true },
    U: { thumb: 0, index: 1, middle: 1, ring: 0, pinky: 0, label: 'U' },
    V: { thumb: 0, index: 1, middle: 1, ring: 0, pinky: 0, label: 'V', spread: true },
    W: { thumb: 0, index: 1, middle: 1, ring: 1, pinky: 0, label: 'W' },
    X: { thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0, label: 'X', hook: true },
    Y: { thumb: 1, index: 0, middle: 0, ring: 0, pinky: 1, label: 'Y' },
    Z: { thumb: 0, index: 1, middle: 0, ring: 0, pinky: 0, label: 'Z', motion: 'z' },
    Hello: { wave: true, label: 'Hello', emoji: '👋' },
    'Thank You': { flat: true, label: 'Thank You', emoji: '🙏' },
    Yes: { nod: true, label: 'Yes', emoji: '👍' },
    No: { shake: true, label: 'No', emoji: '👎' },
    Help: { raise: true, label: 'Help', emoji: '🆘' },
    Please: { circle: true, label: 'Please', emoji: '🤲' },
    Sorry: { fistCircle: true, label: 'Sorry', emoji: '😔' },
    Stop: { palm: true, label: 'Stop', emoji: '✋' },
    OK: { ok: true, label: 'OK', emoji: '👌' },
    'I Love You': { ily: true, label: 'I Love You', emoji: '🤟' },
    'Need Doctor': { medical: true, label: 'Need Doctor', emoji: '🏥' },
    'Need Ambulance': { ambulance: true, label: 'Need Ambulance', emoji: '🚑' },
    'Chest Pain': { heart: true, label: 'Chest Pain', emoji: '💔' },
    Emergency: { emergency: true, label: 'Emergency', emoji: '🚨' },
    Goodbye: { wave: true, label: 'Goodbye', emoji: '👋' },
    Water: { w: true, label: 'Water', emoji: '💧' },
    Food: { eat: true, label: 'Food', emoji: '🍽️' },
    Pain: { pinch: true, label: 'Pain', emoji: '😣' },
    Bathroom: { t: true, label: 'Bathroom', emoji: '🚻' },
    Name: { name: true, label: 'Name', emoji: '📛' },
    'How Are You': { how: true, label: 'How Are You', emoji: '❓' },
    'Nice To Meet You': { meet: true, label: 'Nice To Meet You', emoji: '🤝' },
};

export class SpeechToSignService {
    constructor() {
        this.queue = [];
        this.isPlaying = false;
        this.isPaused = false;
        this.speedMultiplier = 1.0;
        this.onSignChange = null;
        this.onQueueComplete = null;
        this.currentSign = null;
        this._timer = null;
        this.originalText = '';
        this.languageMode = 'ASL'; // 'ASL' or 'ISL'
    }

    /**
     * Convert English SVO sentence structure into Subject-Object-Verb (SOV) structure for ISL.
     */
    convertToISL(text) {
        let words = text.toLowerCase()
            .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
            .split(/\s+/)
            .filter(w => !['is', 'am', 'are', 'was', 'were', 'a', 'an', 'the', 'to', 'been', 'being', 'do', 'does', 'did'].includes(w));
            
        // Basic SVO -> SOV rearrangement for ISL
        // Example: "I love water" -> "I water love"
        if (words.length === 3 && ['i', 'we', 'you', 'he', 'she', 'they'].includes(words[0])) {
            const temp = words[1];
            words[1] = words[2];
            words[2] = temp;
        }
        return words.join(' ');
    }

    /**
     * Convert text to a sequence of sign objects.
     */
    textToSigns(text) {
        if (!text || !text.trim()) return [];

        const processedText = this.languageMode === 'ISL' ? this.convertToISL(text) : text;
        const normalized = processedText.trim().toLowerCase();
        const signs = [];

        // Check multi-word phrases first (longest match)
        const phraseKeys = Object.keys(PHRASE_SIGNS).sort((a, b) => b.length - a.length);
        let remaining = normalized;

        while (remaining.length > 0) {
            let matched = false;
            for (const phrase of phraseKeys) {
                if (remaining.startsWith(phrase)) {
                    const signName = PHRASE_SIGNS[phrase];
                    signs.push(this._makeSign(signName));
                    remaining = remaining.slice(phrase.length).trim();
                    matched = true;
                    break;
                }
            }
            if (!matched) {
                // Take next word or character
                const nextSpace = remaining.indexOf(' ');
                const token = nextSpace === -1 ? remaining : remaining.slice(0, nextSpace);
                remaining = nextSpace === -1 ? '' : remaining.slice(nextSpace + 1).trim();

                if (PHRASE_SIGNS[token]) {
                    signs.push(this._makeSign(PHRASE_SIGNS[token]));
                } else {
                    // Fingerspell unknown words
                    for (const char of token.toUpperCase()) {
                        if (SIGN_POSES[char]) {
                            signs.push(this._makeSign(char));
                        }
                    }
                }
            }
        }

        return signs;
    }

    _makeSign(name) {
        const pose = SIGN_POSES[name] || SIGN_POSES[name.toUpperCase()];
        return {
            name,
            pose: pose || SIGN_POSES.A,
            duration: pose?.motion ? 1200 : 800,
        };
    }

    /**
     * Play sign sequence with callbacks.
     */
    playSequence(text) {
        this.stop();
        this.originalText = text;
        this.queue = this.textToSigns(text);
        if (this.queue.length === 0) return;
        this.isPlaying = true;
        this.isPaused = false;
        this._playNext();
    }

    pause() {
        if (!this.isPlaying || this.isPaused) return;
        this.isPaused = true;
        if (this._timer) {
            clearTimeout(this._timer);
            this._timer = null;
        }
    }

    resume() {
        if (!this.isPlaying || !this.isPaused) return;
        this.isPaused = false;
        this._playNext();
    }

    _playNext() {
        if (this.queue.length === 0) {
            this.isPlaying = false;
            this.isPaused = false;
            this.currentSign = null;
            if (this.onSignChange) this.onSignChange(null);
            if (this.onQueueComplete) this.onQueueComplete();
            return;
        }

        this.currentSign = this.queue.shift();
        if (this.onSignChange) this.onSignChange(this.currentSign);

        const delay = this.currentSign.duration / (this.speedMultiplier || 1.0);
        this._timer = setTimeout(() => this._playNext(), delay);
    }

    stop() {
        if (this._timer) {
            clearTimeout(this._timer);
            this._timer = null;
        }
        this.queue = [];
        this.isPlaying = false;
        this.isPaused = false;
        this.currentSign = null;
    }
}

export const speechToSignService = new SpeechToSignService();
