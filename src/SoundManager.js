export class SoundManager {
    constructor() {
        this.context = null;
        this.masterVolume = 0.35;
        this.enabled = true;
    }

    initialize() {
        if (!this.context) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) this.context = new AudioContext();
        }

        if (this.context?.state === "suspended") {
            this.context.resume();
        }
    }

    playTone(frequency, duration = 0.15, type = "sine") {
        if (!this.enabled || !this.context) return;

        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();

        oscillator.type = type;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(this.masterVolume, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            this.context.currentTime + duration
        );

        oscillator.connect(gain);
        gain.connect(this.context.destination);

        oscillator.start();
        oscillator.stop(this.context.currentTime + duration);
    }

    pickup() {
        this.playTone(700, 0.12);
        setTimeout(() => this.playTone(950, 0.12), 100);
    }

    footstep() {
        this.playTone(90, 0.06, "triangle");
    }

    door() {
        this.playTone(180, 0.4, "sawtooth");
    }

    scare() {
        this.playTone(65, 0.8, "sawtooth");
    }

    unlock() {
        this.playTone(500, 0.2);
        setTimeout(() => this.playTone(750, 0.2), 150);
    }

    setVolume(value) {
        this.masterVolume = Math.max(0, Math.min(1, value));
    }

    setEnabled(value) {
        this.enabled = value;
    }

    destroy() {
        this.context?.close();
        this.context = null;
    }
}
