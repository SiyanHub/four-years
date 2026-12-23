import type { SoundPort } from '../core/GameApp';
import type { ActId, TrackId } from '../core/types';
import { hash2D } from '../ink/SeededNoise';
const bedProfile: Record<TrackId, [number, number]> = {
  UNDECIDED: [2100, 0.035],
  GAMING: [180, 0.042],
  ACADEMIC: [600, 0.018],
  STARTUP: [450, 0.057],
  AWAKENED: [820, 0.032],
};
const bgms = import.meta.glob('/public/audio/bgm.mp3', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;
export class AudioEngine implements SoundPort {
  private ctx?: AudioContext;
  private master?: GainNode;
  private filter?: BiquadFilterNode;
  private bedFilter?: BiquadFilterNode;
  private bedGain?: GainNode;
  private hum?: OscillatorNode;
  private humGain?: GainNode;
  private comp?: DynamicsCompressorNode;
  private delay?: DelayNode;
  private buf?: AudioBuffer;
  private muted = false;
  private quiet = false;
  private act: ActId = 0;
  private track: TrackId = 'UNDECIDED';
  private clock = 0;
  private next = 0;
  private note = 0;
  private serial = 0;
  private ep = '';
  private cutoff = 18000;
  private external?: HTMLAudioElement;
  unlock() {
    try {
      if (!this.ctx) {
        const ac = new AudioContext();
        this.ctx = ac;
        const gain = ac.createGain(),
          comp = ac.createDynamicsCompressor(),
          lp = ac.createBiquadFilter();
        this.master = gain;
        this.comp = comp;
        this.filter = lp;
        comp.threshold.value = -14;
        comp.ratio.value = 4.2;
        comp.attack.value = 0.005;
        comp.release.value = 0.25;
        gain.gain.value = this.muted || this.quiet ? 0 : 0.7;
        lp.type = 'lowpass';
        lp.frequency.value = this.cutoff;
        lp.connect(comp).connect(gain).connect(ac.destination);
        const delay = ac.createDelay();
        delay.delayTime.value = 0.38;
        const feedback = ac.createGain(),
          damp = ac.createBiquadFilter();
        damp.frequency.value = 1400;
        feedback.gain.value = 0.28;
        delay.connect(damp).connect(feedback).connect(delay);
        feedback.connect(comp);
        this.delay = delay;
        const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate),
          data = buf.getChannelData(0);
        let pink = 0;
        for (let i = 0; i < data.length; i++) {
          pink = 0.91 * pink + 0.09 * (hash2D(i, 12) * 2 - 1);
          data[i] = pink * 3;
        }
        this.buf = buf;
        const noise = ac.createBufferSource();
        noise.buffer = buf;
        noise.loop = true;
        const bf = ac.createBiquadFilter(),
          bg = ac.createGain();
        this.bedFilter = bf;
        this.bedGain = bg;
        bf.type = 'bandpass';
        bf.Q.value = 0.7;
        noise.connect(bf).connect(bg).connect(lp);
        noise.start();
        const hum = ac.createOscillator(),
          hg = ac.createGain(),
          hf = ac.createBiquadFilter();
        hum.type = 'sawtooth';
        hum.frequency.value = 58;
        hf.frequency.value = 130;
        this.hum = hum;
        this.humGain = hg;
        hum.connect(hf).connect(hg).connect(lp);
        hg.gain.value = 0;
        hum.start();
        this.profile(this.act, this.track);
        const url = Object.values(bgms)[0];
        if (url) {
          this.external = new Audio(url);
          this.external.loop = true;
          const musicGain = ac.createGain();
          musicGain.gain.value = 0;
          ac.createMediaElementSource(this.external).connect(musicGain).connect(comp);
          musicGain.gain.setTargetAtTime(0.2, ac.currentTime, 1.1);
          this.external.play().catch(() => {});
        }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    } catch {
      /* Browsers without audio keep the picture book interactive. */
    }
  }
  mute(value: boolean) {
    this.muted = value;
    this.level();
  }
  silent(value: boolean) {
    this.quiet = value;
    this.level();
  }
  private level() {
    if (this.ctx && this.master)
      this.master.gain.setTargetAtTime(
        this.muted || this.quiet ? 0 : 0.7,
        this.ctx.currentTime,
        0.04,
      );
  }
  profile(act: ActId, track: TrackId) {
    this.act = act;
    this.track = track;
    this.ep = '';
    this.next = 0.5;
    this.note = 0.5;
    this.clock = 0;
    this.cut(18000, 0.22);
    if (!this.ctx) return;
    const t = this.ctx.currentTime,
      [hz, amp] = act === 4 ? [160, 0.06] : bedProfile[track];
    this.bedFilter?.frequency.setTargetAtTime(hz, t, 0.4);
    this.bedGain?.gain.setTargetAtTime(act === 5 ? 0.012 : amp, t, 0.4);
    this.humGain?.gain.setTargetAtTime(track === 'GAMING' && act < 4 ? 0.047 : 0.0, t, 0.3);
    this.hum?.frequency.setTargetAtTime(58, t, 0.3);
  }
  ending(id: string) {
    this.ep = id;
    this.note = 0.15;
  }
  cut(hz: number, duration = 0.9) {
    this.cutoff = hz;
    if (this.ctx && this.filter)
      this.filter.frequency.setTargetAtTime(Math.max(60, hz), this.ctx.currentTime, duration / 4);
  }
  private tone(
    hz: number,
    to: number,
    dur: number,
    amp: number,
    kind: OscillatorType = 'sine',
    at = 0,
    reverb = false,
  ) {
    const ac = this.ctx;
    if (!ac || !this.filter || this.muted || this.quiet) return;
    const t = ac.currentTime + at,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = kind;
    o.frequency.setValueAtTime(hz, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(10, to), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(amp, t + Math.min(0.012, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(reverb ? this.comp! : this.filter);
    if (reverb && this.delay) g.connect(this.delay);
    o.start(t);
    o.stop(t + dur + 0.03);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }
  private noise(hz: number, to: number, dur: number, amp: number, at = 0, q = 1) {
    const ac = this.ctx;
    if (!ac || !this.buf || !this.filter || this.muted || this.quiet) return;
    const t = ac.currentTime + at,
      n = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    n.buffer = this.buf;
    n.loop = true;
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(hz, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(amp, t + Math.min(0.016, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f).connect(g).connect(this.filter);
    n.start(t);
    n.stop(t + dur + 0.02);
    n.onended = () => {
      n.disconnect();
      f.disconnect();
      g.disconnect();
    };
  }
  sfx(name: string, p = 0) {
    switch (name) {
      case 'opportunityPing':
        this.tone(1318, 1318, 0.35, 0.045);
        this.tone(1975, 1975, 0.3, 0.023);
        break;
      case 'opportunityCatch':
        this.tone(587, 587, 0.25, 0.075);
        this.tone(880, 880, 0.38, 0.07, 'sine', 0.12);
        this.noise(1400, 2300, 0.15, 0.16);
        break;
      case 'plugYank':
      case 'buttonCrack':
        this.tone(160 + 22 * p, 95 + 22 * p, 0.18, 0.13);
        this.noise(800, 2300, 0.12, 0.4);
        break;
      case 'awakeningBurst':
        this.tone(85, 32, 0.45, 0.32);
        this.noise(780, 5700, 0.32, 0.55);
        [293.66, 392, 523.25, 698.46].forEach((n, i) =>
          this.tone(n, n, 1.4, 0.09, 'sine', i * 0.055, true),
        );
        break;
      case 'popupBeep':
        this.tone(980, 740, 0.045, 0.03, 'square');
        break;
      case 'calendarFlip':
        this.noise(2800, 1900, 0.05, 0.18);
        break;
      case 'cardTear':
        this.noise(1900, 4200, 0.12, 0.48);
        this.tone(95, 54, 0.12, 0.1);
        break;
      case 'stampThud':
      case 'ticketStamp':
        this.tone(name === 'ticketStamp' ? 92 : 110, 35, 0.17, 0.2);
        this.noise(320, 180, 0.16, 0.35);
        break;
      case 'shaftWhoosh':
        this.noise(240, 840, 0.16, 0.34);
        this.noise(840, 160, 0.2, 0.26, 0.16);
        break;
      case 'metroChime':
        this.tone(880, 880, 0.24, 0.11);
        this.tone(659, 659, 0.65, 0.09, 'sine', 0.24, true);
        break;
      case 'doorSlide':
        this.noise(420, 160, 0.65, 0.39);
        break;
      case 'chalkScratch':
        this.noise(3400, 3300, 0.18, 0.49, 0, 6);
        break;
      case 'redPenCross':
        this.noise(2600, 1500, 0.065, 0.5);
        this.noise(2600, 1500, 0.065, 0.5, 0.12);
        break;
      case 'backspaceTick':
        this.tone(480, 160, 0.014, 0.095, 'triangle');
        this.noise(1600, 680, 0.02, 0.18);
        break;
      case 'wechatPing':
        this.tone(1046.5, 1046.5, 0.045, 0.07);
        this.tone(1318.5, 1318.5, 0.095, 0.06, 'sine', 0.055);
        break;
      case 'dinnerMurmur':
        this.noise(320, 370, 2.4, 0.75);
        this.noise(680, 610, 2.5, 0.65);
        break;
      case 'scratch':
        this.noise(1400, 720, 0.1, 0.17);
        break;
    }
  }
  update(dt: number) {
    if (!this.ctx || this.quiet || this.muted) return;
    this.clock += dt;
    this.next -= dt;
    this.note -= dt;
    const r = hash2D(this.serial, 26);
    if (this.next <= 0) {
      this.serial++;
      this.next = 1;
      if (this.act === 4) {
        this.sfx('shaftWhoosh');
        this.next = 2 + r * 2;
      } else if (this.act !== 5) {
        if (this.track === 'GAMING') {
          this.sfx('backspaceTick');
          this.next = 0.4 + r * 1.7;
        } else if (this.track === 'ACADEMIC') {
          this.noise(1850, 1800, 0.015, 0.2);
        } else if (this.track === 'AWAKENED') {
          this.tone(65, 52, 0.17, 0.13);
          this.next = 60 / 78;
        } else if (this.track === 'STARTUP') {
          this.bedGain?.gain.setTargetAtTime(
            0.035 + Math.sin(this.clock / 3) * 0.015,
            this.ctx.currentTime,
            0.5,
          );
        }
      }
    }
    if (this.note <= 0 && (this.ep || this.track === 'AWAKENED')) {
      const low = ['E02', 'E08', 'E11'].includes(this.ep),
        scale = [293.66, 349.23, 392, 440, 523.25, 587.33, 698.46],
        i = this.ep ? Math.floor(r * 7) : this.serial % 7,
        n = scale[i] * (low ? 0.5 : 1);
      this.tone(n, n, 1.8, 0.105, 'sine', 0, true);
      this.tone(n * 2, n * 2, 0.65, 0.022, 'sine', 0, true);
      this.note = this.ep ? (low ? 2.6 + r * 1.2 : 1.8 + r) : 0.7 + r * 0.5;
    }
  }
}
