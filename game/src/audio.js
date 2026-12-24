// Generated sound only: a soft valley pad, plucked notes and small effects.

export class ValleyAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
    this.nextNoteAt = 0;
    this.noteIndex = 0;
    this.started = false;
  }

  unlock() {
    if (this.context) {
      if (this.context.state === "suspended") this.context.resume();
      return;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    this.context = new AudioContextClass();
    this.master = this.context.createGain();
    this.master.gain.value = this.muted ? 0 : 0.42;
    this.master.connect(this.context.destination);
    this.startAmbientPad();
    this.started = true;
  }

  startAmbientPad() {
    const now = this.context.currentTime;
    const filter = this.context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 720;
    filter.Q.value = 0.4;
    const padGain = this.context.createGain();
    padGain.gain.setValueAtTime(0.0001, now);
    padGain.gain.exponentialRampToValueAtTime(0.045, now + 2.4);
    filter.connect(padGain).connect(this.master);
    for (const frequency of [196, 246.94, 293.66, 392]) {
      const oscillator = this.context.createOscillator();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      oscillator.detune.value = (Math.random() - 0.5) * 7;
      oscillator.connect(filter);
      oscillator.start();
    }
    const lfo = this.context.createOscillator();
    const lfoGain = this.context.createGain();
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();
  }

  tone(frequency, duration = 0.35, volume = 0.12, type = "sine", delay = 0, glideTo = null) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (glideTo) oscillator.frequency.exponentialRampToValueAtTime(glideTo, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(this.master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  update(time, beaconsLit) {
    if (!this.context || this.muted || time < this.nextNoteAt) return;
    const scale = [392, 440, 523.25, 587.33, 659.25, 783.99];
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1];
    const note = scale[pattern[this.noteIndex % pattern.length]] * (beaconsLit >= 2 ? 1.059 : 1);
    this.tone(note, 1.15, 0.035, "triangle");
    this.tone(note * 2, 0.55, 0.012, "sine", 0.04);
    this.noteIndex += 1;
    this.nextNoteAt = time + 1.7 + (this.noteIndex % 3) * 0.45;
  }

  click() { this.tone(660, 0.12, 0.05, "triangle"); }
  collect() {
    this.tone(880, 0.32, 0.09, "sine");
    this.tone(1318.5, 0.48, 0.07, "sine", 0.08);
  }
  beacon() {
    [392, 523.25, 659.25, 783.99].forEach((note, i) => this.tone(note, 1.25, 0.09, "triangle", i * 0.13));
  }
  hurt() { this.tone(196, 0.28, 0.1, "sawtooth", 0, 130); }
  pulse() { this.tone(523.25, 0.5, 0.08, "sine", 0, 1046.5); }
  splash() { this.tone(220, 0.35, 0.035, "sine", 0, 110); }
  win() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((note, i) => this.tone(note, 1.4, 0.09, "triangle", i * 0.16));
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.context.currentTime, 0.04);
    }
    return this.muted;
  }
}
