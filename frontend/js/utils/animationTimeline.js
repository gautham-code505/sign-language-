import * as THREE from 'three';

class AnimationTimeline {
    constructor() {
        this.queue = [];
        this.isActive = false;
        this.currentPhrase = '';
        this.currentAnimationIndex = 0;
        this.speed = 1.0;
        this.isPaused = false;
        
        // Listeners subscription list
        this.listeners = [];
        
        // Dictionary of ISL/ASL mappings (Word -> sequence of target quaternions)
        this.dictionary = {
            'hello': [
                { duration: 0.5, rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -1.0)), rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 1.5)) },
                { duration: 0.5, rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -1.5)), rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0)) }
            ],
            'hi': [
                { duration: 0.5, rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -1.0)), rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 1.5)) },
                { duration: 0.5, rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -1.5)), rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0)) }
            ],
            'thank you': [
                { duration: 0.4, rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, 0, -0.5)), rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.0, 0, 0.5)) },
                { duration: 0.6, rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 0, -0.2)), rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, 0, 0.2)) }
            ],
            'help': [
                { duration: 0.5, lArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, 0, 0.5)), lForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(1.2, 0, 0)), rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, 0, -0.5)), rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(1.2, 0, 0)) },
                { duration: 0.5, lArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 0, 0.2)), rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 0, -0.2)) }
            ],
            'emergency': [
                { duration: 0.4, rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(1.0, 0, -1.0)), rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.8, 0, 0.5)) },
                { duration: 0.4, rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(1.5, 0, -0.5)), rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 0, 0.2)) }
            ],
            'doctor': [
                { duration: 0.5, lArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, 0, 0.3)), rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.6, 0, -0.6)), rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(1.0, 0, 0)) },
                { duration: 0.5, rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 0, -0.2)) }
            ],
            'need': [
                { duration: 0.4, rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.8, 0, -0.4)), rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(1.2, 0, 0)) },
                { duration: 0.4, rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 0, -0.2)), rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 0, 0)) }
            ],
            'water': [
                { duration: 0.5, rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.6, 0, -0.4)), rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(1.4, 0, 0.2)) },
                { duration: 0.5, rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 0, -0.2)) }
            ]
        };

        // Populate alphabet A-Z poses dynamically for fallback spelling
        for (let i = 65; i <= 90; i++) {
            const letter = String.fromCharCode(i).toLowerCase();
            if (!this.dictionary[letter]) {
                const angle = ((i - 65) / 26) * Math.PI - (Math.PI / 2);
                this.dictionary[letter] = [
                    {
                        duration: 0.4,
                        rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.4, 0, angle)),
                        rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.8, 0, 0.3))
                    }
                ];
            }
        }

        this.tick = this.tick.bind(this);
        this.lastTime = performance.now();
        requestAnimationFrame(this.tick);
    }

    subscribe(callback) {
        this.listeners.push(callback);
        return () => {
            this.listeners = this.listeners.filter(l => l !== callback);
        };
    }

    notify() {
        const state = this.getState();
        this.listeners.forEach(cb => cb(state));
    }

    getState() {
        if (!this.isActive || this.queue.length === 0) {
            return { isActive: false, currentPhrase: '', speed: this.speed, isPaused: this.isPaused };
        }
        
        const currentAnim = this.queue[this.currentAnimationIndex] || {};
        return {
            isActive: true,
            currentPhrase: this.currentPhrase,
            speed: this.speed,
            isPaused: this.isPaused,
            lArmRot: currentAnim.lArmRot,
            lForearmRot: currentAnim.lForearmRot,
            rArmRot: currentAnim.rArmRot,
            rForearmRot: currentAnim.rForearmRot
        };
    }

    playSequence(input) {
        let words = [];
        if (Array.isArray(input)) {
            words = input.map(w => String(w).toLowerCase().trim());
        } else if (typeof input === 'string') {
            words = input.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
        }

        this.queue = [];
        this.currentPhrase = Array.isArray(input) ? input.join(' ') : input;

        words.forEach(word => {
            if (this.dictionary[word]) {
                this.queue.push(...this.dictionary[word]);
            } else {
                // Fingerspell individual letters if full word pose missing
                for (let char of word) {
                    if (this.dictionary[char]) {
                        this.queue.push(...this.dictionary[char]);
                    }
                }
            }
        });

        if (this.queue.length === 0 && this.dictionary['hello']) {
            this.queue.push(...this.dictionary['hello']);
        }

        if (this.queue.length > 0) {
            this.currentAnimationIndex = 0;
            this.isActive = true;
            this.isPaused = false;
            this.queue[0].startTime = performance.now();
            this.notify();
        }
    }

    pause() {
        this.isPaused = true;
        this.notify();
    }
    
    resume() {
        this.isPaused = false;
        if (this.queue.length > 0 && this.queue[this.currentAnimationIndex]) {
            this.queue[this.currentAnimationIndex].startTime = performance.now(); 
        }
        this.notify();
    }

    replay() {
        if (this.currentPhrase) {
            this.playSequence(this.currentPhrase);
        }
    }

    setSpeed(speed) {
        this.speed = speed;
        this.notify();
    }

    tick(time) {
        if (this.isActive && !this.isPaused) {
            const currentAnim = this.queue[this.currentAnimationIndex];
            if (currentAnim) {
                const elapsed = (time - (currentAnim.startTime || time)) * this.speed;
                const durationMs = (currentAnim.duration || 0.5) * 1000;
                
                if (elapsed >= durationMs) {
                    this.currentAnimationIndex++;
                    if (this.currentAnimationIndex >= this.queue.length) {
                        this.isActive = false;
                        this.notify();
                    } else {
                        this.queue[this.currentAnimationIndex].startTime = time;
                        this.notify();
                    }
                }
            }
        }
        this.lastTime = time;
        requestAnimationFrame(this.tick);
    }
}

export const timelineManager = new AnimationTimeline();
