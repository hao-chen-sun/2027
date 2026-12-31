/** Paper, greeting bells, and the soundtrack excerpt from the supplied screen recording. */
export class Sound {
  muted = false;
  ensure() {
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.6;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    } catch {
      return null;
    }
  }
  setMuted(value) {
    this.muted = value;
    if (!value) this.ensure();
    if (this.master) this.master.gain.setTargetAtTime(value ? 0 : 0.6, this.ctx.currentTime, 0.035);
    if (this.track) {
      this.track.gain.cancelScheduledValues(this.ctx.currentTime);
      this.track.gain.setTargetAtTime(value ? 0 : 0.32, this.ctx.currentTime, 0.055);
    }
  }
  async music() {
    const ctx = this.ensure();
    if (!ctx || this.src || this.loading || this.muted) return;
    this.loading = true;
    try {
      const response = await fetch("./audio/wishes.mp3");
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      this.track = ctx.createGain();
      this.track.gain.value = 0;
      src.connect(this.track).connect(ctx.destination);
      this.src = src;
      src.start();
      this.track.gain.linearRampToValueAtTime(this.muted ? 0 : 0.32, ctx.currentTime + 1.35);
    } catch {
    } finally {
      this.loading = false;
    }
  }
  noise(length, frequency, q, strength, delay = 0) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * length), ctx.sampleRate),
      data = buf.getChannelData(0);
    for (let j = 0; j < data.length; j++)
      data[j] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin((j / data.length) * Math.PI * 7));
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain(),
      now = ctx.currentTime + delay;
    source.buffer = buf;
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = q;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(strength, now + length * 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + length);
    source.connect(filter).connect(gain).connect(this.master);
    source.start(now);
  }
  bell(freq, delay, volume = 0.12, length = 2.2) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const start = ctx.currentTime + delay;
    [1, 2.76, 5.4].forEach((multiple, k) => {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain();
      osc.frequency.value = freq * multiple;
      const end = start + length / (1 + k);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(volume / (1 + 2.2 * k), start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, end);
      osc.connect(gain).connect(this.master);
      osc.start(start);
      osc.stop(end + 0.02);
    });
  }
  paper() {
    this.noise(0.55, 2400, 0.7, 0.22);
    this.noise(0.35, 4200, 1.2, 0.1, 0.18);
  }
  chime() {
    [1318.5, 1760, 2093].forEach((f, i) => this.bell(f, 0.35 + i * 0.16));
  }
  pop() {
    this.noise(0.18, 900, 0.9, 0.35);
    [2637, 3136, 3520].forEach((f, i) => this.bell(f, 0.05 + i * 0.05 + Math.random() * 0.05, 0.035, 0.9));
  }
  greet() {
    [1046.5, 1318.5, 1568, 2093].forEach((f, i) => this.bell(f, i * 0.12, 0.1, 1.6));
  }
  catChime() {
    this.bell(1568, 0, 0.05, 0.55);
    this.bell(2093, 0.125, 0.045, 0.6);
  }
}
