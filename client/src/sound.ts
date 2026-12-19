// Sound effects and the night music are synthesised live with the Web Audio API.
//
// Music: the town song "Two Worlds, One Song" as backing tracks (no melody), made for the game
// (music/two-worlds-one-song/): the happy Sanuk version (public/music/sanuk-town.m4a) in the daytime
// town, the calm Botanica version (calm-town.m4a) in calm places (your Cloud Room, the garden).
// Night outdoors: a gentle, endless pentatonic melody on a soft "pluck" over a warm pad.
// If a file can't load, the synthesised music plays instead.

export type Surface = 'grass' | 'stone' | 'wood' | 'sand' | 'soft';
type TrackId = 'sanuk' | 'calm';

const SCALE = [0, 2, 4, 7, 9]; // major pentatonic
const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

export class Sound {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private sfx!: GainNode;
  private amb!: GainNode;
  private waterGain!: GainNode;
  private noise!: AudioBuffer;
  private nextTime = 0;
  private step = 0;
  private deg = 6;
  private night = 0;
  private ducked = false;
  private calm = false;
  private tracks: Record<TrackId, { buf?: AudioBuffer; loading?: boolean; src?: AudioBufferSourceNode; gain?: GainNode }> = {
    sanuk: {},
    calm: {},
  };
  musicOn = true;
  musicVol = 0.35;
  sfxOn = true;

  constructor() {
    // Browsers only allow sound after the player clicks or presses a key.
    const start = () => this.init();
    window.addEventListener('pointerdown', start);
    window.addEventListener('keydown', start);
  }

  get ready() {
    return !!this.ctx && this.ctx.state === 'running';
  }

  private init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    let c: AudioContext;
    try {
      c = new AudioContext();
    } catch {
      return;
    }
    this.ctx = c;
    this.master = c.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(c.destination);
    this.music = c.createGain();
    this.sfx = c.createGain();
    this.amb = c.createGain();
    for (const g of [this.music, this.sfx, this.amb]) {
      g.gain.value = 0;
      g.connect(this.master);
    }
    // 2 seconds of white noise, reused for water, footsteps and crickets
    const len = c.sampleRate * 2;
    this.noise = c.createBuffer(1, len, c.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    // canal water: filtered noise that swells slowly
    const src = c.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    const swell = c.createGain();
    swell.gain.value = 0.7;
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.15;
    const lfoAmt = c.createGain();
    lfoAmt.gain.value = 0.3;
    lfo.connect(lfoAmt);
    lfoAmt.connect(swell.gain);
    this.waterGain = c.createGain();
    this.waterGain.gain.value = 0;
    src.connect(lp);
    lp.connect(swell);
    swell.connect(this.waterGain);
    this.waterGain.connect(this.amb);
    src.start();
    lfo.start();
    this.updateTrack();
    this.applyLevels();
    this.nextTime = c.currentTime + 0.3;
    setInterval(() => this.schedule(), 150);
  }

  // ---------- Levels ----------

  private applyLevels() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.music.gain.setTargetAtTime(this.musicOn ? this.musicVol * 0.5 * (this.ducked ? 0.35 : 1) : 0, t, 0.6);
    this.sfx.gain.setTargetAtTime(this.sfxOn ? 0.7 : 0, t, 0.05);
    this.amb.gain.setTargetAtTime(this.sfxOn ? 1 : 0, t, 0.3);
  }
  setMusic(on: boolean, vol: number) {
    this.musicOn = on;
    this.musicVol = vol;
    this.applyLevels();
  }
  setSfx(on: boolean) {
    this.sfxOn = on;
    this.applyLevels();
  }
  /** Quieter music while someone near you might be talking. */
  duck(d: boolean) {
    if (d === this.ducked) return;
    this.ducked = d;
    this.applyLevels();
  }
  setNight(n: number) {
    this.night = n;
    this.updateTrack();
  }
  /** In a calm place (your Cloud Room, the garden): the calm version of the town song. */
  setCalm(calm: boolean) {
    if (calm === this.calm) return;
    this.calm = calm;
    this.updateTrack();
  }
  private get playingTrack() {
    return !!(this.tracks.sanuk.src || this.tracks.calm.src);
  }
  /** Which song plays: calm places → calm, daytime → Sanuk, night outdoors → the synthesised music. Crossfades. */
  private updateTrack() {
    const c = this.ctx;
    if (!c) return;
    const want: TrackId | null = this.calm ? 'calm' : this.night < 0.5 ? 'sanuk' : null;
    for (const id of ['sanuk', 'calm'] as TrackId[]) {
      const t = this.tracks[id];
      if (id === want && !t.src) {
        if (!t.buf) {
          if (!t.loading) this.loadTrack(c, id);
          continue;
        }
        t.gain = c.createGain();
        t.gain.gain.value = 0;
        t.gain.connect(this.music);
        const src = c.createBufferSource();
        src.buffer = t.buf;
        src.loop = true;
        src.connect(t.gain);
        src.start();
        t.src = src;
        t.gain.gain.setTargetAtTime(0.55, c.currentTime, 1.5);
      } else if (id !== want && t.src) {
        const { src, gain } = t;
        t.src = undefined;
        gain!.gain.setTargetAtTime(0, c.currentTime, 1.5);
        setTimeout(() => {
          src.stop();
          src.disconnect();
          gain!.disconnect();
        }, 8000);
      }
    }
  }
  private loadTrack(c: AudioContext, id: TrackId) {
    const t = this.tracks[id];
    t.loading = true;
    void fetch(`${import.meta.env.BASE_URL}music/${id}-town.m4a`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((b) => c.decodeAudioData(b))
      .then((buf) => {
        t.buf = buf;
        this.updateTrack();
      })
      .catch(() => {}); // no file: the synthesised music keeps playing
  }
  /** 0..1, how close the canal is. */
  setWater(level: number) {
    if (!this.ctx) return;
    this.waterGain.gain.setTargetAtTime(level * 0.16, this.ctx.currentTime, 0.5);
  }

  // ---------- Music ----------

  private schedule() {
    const c = this.ctx;
    if (!c || c.state !== 'running') return;
    const night = this.night > 0.5;
    const eighth = 60 / (night ? 58 : 70) / 2;
    if (this.nextTime < c.currentTime) this.nextTime = c.currentTime + 0.05;
    while (this.nextTime < c.currentTime + 0.6) {
      if (this.musicOn && !this.playingTrack) this.playStep(this.nextTime, eighth, night);
      this.nextTime += eighth;
      this.step++;
    }
  }

  private playStep(t: number, eighth: number, night: boolean) {
    const bar = Math.floor(this.step / 8);
    const inBar = this.step % 8;
    const roots = [48, 45, 43, 45]; // C, A, G, A: a calm, circling progression
    const root = roots[bar % 4];
    if (inBar === 0) this.pad(root, t, eighth * 8);
    const rest = night ? 0.62 : 0.45;
    if (Math.random() < rest) return;
    // a gentle random walk over the scale
    this.deg = Math.max(0, Math.min(10, this.deg + Math.round((Math.random() - 0.5) * 3.2)));
    const base = night ? 60 : 67;
    const note = base + Math.floor(this.deg / 5) * 12 + SCALE[this.deg % 5];
    this.pluck(hz(note), t, night ? 0.09 : 0.11, this.music);
    // sometimes answer an octave below, like a second player
    if (inBar === 4 && Math.random() < 0.3) this.pluck(hz(note - 12), t + eighth, 0.06, this.music);
  }

  private pluck(freq: number, t: number, vol: number, out: AudioNode, decay = 1.3) {
    const c = this.ctx!;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    g.connect(out);
    const o1 = c.createOscillator();
    o1.type = 'triangle';
    o1.frequency.value = freq;
    const o2 = c.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = freq * 3.98; // bright, wooden overtone
    const g2 = c.createGain();
    g2.gain.setValueAtTime(0.25, t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    o1.connect(g);
    o2.connect(g2);
    g2.connect(g);
    for (const o of [o1, o2]) {
      o.start(t);
      o.stop(t + decay + 0.05);
    }
  }

  private pad(root: number, t: number, dur: number) {
    const c = this.ctx!;
    for (const iv of [0, 7, 16]) {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.value = hz(root + iv);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.03, t + dur * 0.35);
      g.gain.linearRampToValueAtTime(0.0001, t + dur * 1.05);
      o.connect(g);
      g.connect(this.music);
      o.start(t);
      o.stop(t + dur * 1.1);
    }
  }

  // ---------- Effects ----------

  private burst(t: number, dur: number, type: BiquadFilterType, freq: number, q: number, vol: number, out: AudioNode = this.sfx) {
    const c = this.ctx!;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(out);
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.02);
  }

  footstep(surface: Surface) {
    if (!this.ready || !this.sfxOn) return;
    const t = this.ctx!.currentTime;
    const v = 0.8 + Math.random() * 0.4;
    switch (surface) {
      case 'grass':
        this.burst(t, 0.07, 'lowpass', 1100, 0.7, 0.12 * v);
        break;
      case 'stone':
        this.burst(t, 0.045, 'bandpass', 2600, 1.2, 0.16 * v);
        break;
      case 'wood':
        this.burst(t, 0.06, 'bandpass', 650, 3, 0.3 * v);
        break;
      case 'sand':
        this.burst(t, 0.09, 'highpass', 2500, 0.5, 0.06 * v);
        break;
      case 'soft':
        this.burst(t, 0.06, 'lowpass', 500, 0.7, 0.12 * v);
        break;
    }
  }

  private tone(freq: number, toFreq: number, t: number, dur: number, vol: number, type: OscillatorType = 'sine', out: AudioNode = this.sfx) {
    const c = this.ctx!;
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(toFreq, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  /** The soft blip of story text typing itself. */
  blip() {
    if (!this.ready || !this.sfxOn) return;
    const f = 560 + Math.random() * 90;
    this.tone(f, f, this.ctx!.currentTime, 0.05, 0.035, 'triangle');
  }

  pop() {
    if (!this.ready) return;
    this.tone(520, 880, this.ctx!.currentTime, 0.14, 0.18);
  }
  door() {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    this.burst(t, 0.08, 'bandpass', 300, 4, 0.5);
    this.burst(t + 0.12, 0.08, 'bandpass', 260, 4, 0.4);
    this.pluck(hz(76), t + 0.05, 0.05, this.sfx, 0.8); // a little door chime
  }
  chessMove() {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    this.burst(t, 0.04, 'bandpass', 1500, 4, 0.5);
  }
  chime() {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    [72, 76, 79, 84].forEach((n, i) => this.pluck(hz(n), t + i * 0.09, 0.1, this.sfx, 1));
  }

  /** A bright little "ting-ting" for coins. */
  coin() {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    this.pluck(hz(88), t, 0.07, this.sfx, 0.7);
    this.pluck(hz(95), t + 0.07, 0.12, this.sfx, 0.7);
  }

  /** A short rising fanfare for a level up. */
  fanfare() {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    [67, 72, 76, 79, 84, 88].forEach((n, i) => this.pluck(hz(n), t + i * 0.08, i === 5 ? 0.5 : 0.12, this.sfx, 1));
    [72, 76, 79].forEach((n) => this.pluck(hz(n), t + 0.5, 0.6, this.sfx, 0.6));
  }

  bird() {
    if (!this.ready || !this.sfxOn) return;
    const t = this.ctx!.currentTime;
    const base = 2200 + Math.random() * 1200;
    const notes = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < notes; i++) this.tone(base, base * (1.2 + Math.random() * 0.3), t + i * 0.13, 0.09, 0.035, 'sine', this.amb);
  }
  crickets() {
    if (!this.ready || !this.sfxOn) return;
    const t = this.ctx!.currentTime;
    const n = 6 + Math.floor(Math.random() * 8);
    const f = 4000 + Math.random() * 600;
    for (let i = 0; i < n; i++) this.burst(t + i * 0.055, 0.03, 'bandpass', f, 25, 0.12, this.amb);
  }
}
