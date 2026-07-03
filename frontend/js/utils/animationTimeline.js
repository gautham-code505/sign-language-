import * as THREE from 'three';

class AnimationTimeline {
    constructor() {
        this.queue = [];
        this.isActive = false;
        this.currentPhrase = '';
        this.currentAnimationIndex = 0;
        this.speed = 1.0;
        this.isPaused = false;
        
        // State for listeners
        this.listeners = [];
        
        // Example dictionary of ISL mappings (Word -> sequence of poses)
        // Each pose specifies target quaternions for the rig
        this.dictionary = {
            'hello': [
                {
                    duration: 0.5,
                    rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -1.0)),
                    rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 1.5))
                },
                {
                    duration: 0.5,
                    rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -1.5)),
                    rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0))
                }
            ],
            'thank you': [
                {
                    duration: 0.4,
                    rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, 0, -0.5)),
                    rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.0, 0, 0.5)) // Hand to chin
                },
                {
                    duration: 0.6,
                    rArmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 0, -0.2)),
                    rForearmRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, 0, 0.2)) // Move away
                }
            ]
        };
        
        // Loop tick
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
            return { isActive: false, currentPhrase: '' };
        }
        
        const currentAnim = this.queue[this.currentAnimationIndex];
        return {
            isActive: true,
            currentPhrase: this.currentPhrase,
            lArmRot: currentAnim.lArmRot,
            lForearmRot: currentAnim.lForearmRot,
            rArmRot: currentAnim.rArmRot,
            rForearmRot: currentAnim.rForearmRot
        };
    }

    playSequence(phrase) {
        const words = phrase.toLowerCase().split(' ');
        this.queue = [];
        
        // Map words to animations
        words.forEach(word => {
            // Very simple mapping logic - in reality would use NLP to map phrases
            if (this.dictionary[word]) {
                this.queue.push(...this.dictionary[word]);
            } else if (this.dictionary['hello']) {
                // Fallback for demo
                this.queue.push(...this.dictionary['hello']);
            }
        });
        
        if (this.queue.length > 0) {
            this.currentPhrase = phrase;
            this.currentAnimationIndex = 0;
            this.isActive = true;
            this.isPaused = false;
            this.queue[0].startTime = performance.now();
            this.notify();
        }
    }

    pause() {
        this.isPaused = true;
    }
    
    resume() {
        this.isPaused = false;
        if (this.queue.length > 0 && this.queue[this.currentAnimationIndex]) {
            // Adjust start time so it doesn't skip
            this.queue[this.currentAnimationIndex].startTime = performance.now(); 
        }
    }

    replay() {
        if (this.currentPhrase) {
            this.playSequence(this.currentPhrase);
        }
    }

    setSpeed(speed) {
        this.speed = speed;
    }

    tick(time) {
        if (this.isActive && !this.isPaused) {
            const currentAnim = this.queue[this.currentAnimationIndex];
            if (currentAnim) {
                const elapsed = (time - currentAnim.startTime) * this.speed;
                const durationMs = currentAnim.duration * 1000;
                
                if (elapsed >= durationMs) {
                    // Move to next animation step
                    this.currentAnimationIndex++;
                    if (this.currentAnimationIndex >= this.queue.length) {
                        this.isActive = false;
                        this.notify(); // Sequence complete
                    } else {
                        this.queue[this.currentAnimationIndex].startTime = time;
                        this.notify(); // Next animation step
                    }
                }
            }
        }
        this.lastTime = time;
        requestAnimationFrame(this.tick);
    }
}

export const timelineManager = new AnimationTimeline();
