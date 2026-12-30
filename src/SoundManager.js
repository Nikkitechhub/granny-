
export class SoundManager {
  constructor() {
    this.context = null;
    this.masterGain = null;
    this.enabled = true;
    this.volume = 0.5;
    this.ambientOscillator = null;
  }

  async initialize() {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    this.context = new AudioContextClass();

    this.masterGain = this.context.createGain();
    this.masterGain.gain.value = this.volume;
    this.masterGain.connect(this.context.destination);

    if (this.context.state === "suspended") {
      await this.context.resume();
    }
  }

  playTone(frequency = 220, duration = 0.2, type = "sine") {
    if (!this.enabled || !this.context) return;

    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.0001, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.3,
      this.context.currentTime + 0.02
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      this.context.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(this.masterGain);

    oscillator.start();
    oscillator.stop(this.context.currentTime + duration + 0.05);
  }

  playFootstep() {
    this.playTone(75, 0.08, "triangle");
  }

  playPickup() {
    this.playTone(650, 0.12, "sine");
    setTimeout(() => this.playTone(900, 0.15), 100);
  }

  playDoor() {
    this.playTone(100, 0.45, "sawtooth");
  }

  playScare() {
    this.playTone(55, 0.8, "sawtooth");
  }

  playUnlock() {
    this.playTone(440, 0.15);
    setTimeout(() => this.playTone(660, 0.2), 150);
  }

  startAmbient() {
    if (!this.context || this.ambientOscillator) return;

    this.ambientOscillator = this.context.createOscillator();
    const gain = this.context.createGain();

    this.ambientOscillator.type = "sine";
    this.ambientOscillator.frequency.value = 42;
    gain.gain.value = 0.035;

    this.ambientOscillator.connect(gain);
    gain.connect(this.masterGain);
    this.ambientOscillator.start();

    this.ambientGain = gain;
  }

  stopAmbient() {
    if (!this.ambientOscillator) return;

    this.ambientOscillator.stop();
    this.ambientOscillator.disconnect();
    this.ambientGain?.disconnect();

    this.ambientOscillator = null;
    this.ambientGain = null;
  }

  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, value));

    if (this.masterGain) {
      this.masterGain.gain.value = this.volume;
    }
  }

  setEnabled(value) {
    this.enabled = Boolean(value);

    if (this.masterGain) {
      this.masterGain.gain.value =
        this.enabled ? this.volume : 0;
    }
  }

  destroy() {
    this.stopAmbient();
    this.context?.close();
    this.context = null;
  }
}
