/**
 * The Student Studio video editor, everything that is not React.
 *
 * A project is a title card, an ordered list of trimmed clips (video files the
 * student dropped in, kept in the browser only), an end card, and music. The
 * engine plays the project on a 1280 x 720 canvas, mixes the clips' own sound
 * with the music through the Web Audio API, and exports the whole thing as a
 * WebM file with MediaRecorder: the export is a real-time playback that is
 * recorded, so a 60-second video takes about 60 seconds to export.
 *
 * Nothing is uploaded until the student chooses to send the finished file.
 */

export const STAGE_W = 1280;
export const STAGE_H = 720;
const CARD_FADE_S = 0.6;
const MUSIC_FADE_S = 2.5;
const DUCK_UNDER_SPEECH = 0.55;

export type CardStyle = 'sunrise' | 'night' | 'paper' | 'ocean' | 'meadow';
export const CARD_STYLES: { id: CardStyle; label: string; from: string; to: string; text: string; accent: string }[] = [
  { id: 'sunrise', label: 'Sunrise', from: '#f6cfa6', to: '#c95f4e', text: '#3a2d23', accent: '#fff4e6' },
  { id: 'night', label: 'Night sky', from: '#1d2b4f', to: '#0b1120', text: '#f5efe5', accent: '#f5c16c' },
  { id: 'paper', label: 'Paper', from: '#faf6f1', to: '#eadfcf', text: '#3a2d23', accent: '#c95f4e' },
  { id: 'ocean', label: 'Ocean', from: '#8fd3e8', to: '#176b87', text: '#f5fbff', accent: '#ffe08a' },
  { id: 'meadow', label: 'Meadow', from: '#d9efb7', to: '#4f7f3a', text: '#1f2d16', accent: '#fff6b3' },
];

export type MusicMood = 'calm' | 'bright' | 'adventure' | 'dreamy';
export const MUSIC_MOODS: { id: MusicMood; label: string; blurb: string }[] = [
  { id: 'calm', label: 'Calm', blurb: 'Slow, warm chords. Good under talking.' },
  { id: 'bright', label: 'Bright', blurb: 'Upbeat and plucky. Good for a how-to or a montage.' },
  { id: 'adventure', label: 'Adventure', blurb: 'Minor chords with a steady pulse. Good for a story.' },
  { id: 'dreamy', label: 'Dreamy', blurb: 'Floating and soft. Good for an opening or a reflection.' },
];

export interface Clip {
  id: string;
  file: File;
  url: string;
  name: string;
  duration: number;
  /** Trim, in seconds of the original file. */
  start: number;
  end: number;
  caption: string;
  muted: boolean;
  width: number;
  height: number;
}

export interface TitleCard { enabled: boolean; title: string; subtitle: string; seconds: number; style: CardStyle }
export interface EndCard { enabled: boolean; text: string; credits: string; seconds: number; style: CardStyle }
export interface MusicSettings {
  source: 'none' | 'generated' | 'file';
  mood: MusicMood;
  file: { name: string; buffer: AudioBuffer } | null;
  volume: number;
  fadeOut: boolean;
}
export interface Project {
  clips: Clip[];
  title: TitleCard;
  end: EndCard;
  music: MusicSettings;
  /** Volume of the clips' own sound, 0 to 1. */
  originalVolume: number;
}

export function newProject(): Project {
  return {
    clips: [],
    title: { enabled: true, title: 'Our Brightside Video', subtitle: '', seconds: 4, style: 'sunrise' },
    end: { enabled: true, text: 'Thanks for watching!', credits: '', seconds: 4, style: 'sunrise' },
    music: { source: 'none', mood: 'calm', file: null, volume: 0.35, fadeOut: true },
    originalVolume: 1,
  };
}

export type Segment =
  | { kind: 'title' | 'end'; t0: number; t1: number }
  | { kind: 'clip'; t0: number; t1: number; clip: Clip };

export function segmentsOf(p: Project): Segment[] {
  const out: Segment[] = [];
  let t = 0;
  if (p.title.enabled && p.title.seconds > 0) { out.push({ kind: 'title', t0: t, t1: t + p.title.seconds }); t += p.title.seconds; }
  for (const clip of p.clips) {
    const len = Math.max(0, clip.end - clip.start);
    if (len <= 0) continue;
    out.push({ kind: 'clip', t0: t, t1: t + len, clip });
    t += len;
  }
  if (p.end.enabled && p.end.seconds > 0) { out.push({ kind: 'end', t0: t, t1: t + p.end.seconds }); t += p.end.seconds; }
  return out;
}

export function totalDuration(p: Project): number {
  const segs = segmentsOf(p);
  return segs.length ? segs[segs.length - 1].t1 : 0;
}

export function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export function editorSupported(): boolean {
  return typeof window !== 'undefined' && 'MediaRecorder' in window && typeof HTMLCanvasElement.prototype.captureStream === 'function' && 'AudioContext' in window;
}

/** Reads a dropped file's length and size; rejects files the browser cannot play. */
export function loadClip(file: File): Promise<Clip> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('video/') && !/\.(mp4|webm|mov|ogv|m4v)$/i.test(file.name)) {
      reject(new Error(`${file.name} is not a video file.`)); return;
    }
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.muted = true;
    const finish = () => {
      if (!Number.isFinite(v.duration) || v.duration <= 0) { URL.revokeObjectURL(url); reject(new Error(`${file.name} could not be read.`)); return; }
      resolve({
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        file, url, name: file.name, duration: v.duration, start: 0, end: v.duration,
        caption: '', muted: false, width: v.videoWidth, height: v.videoHeight,
      });
    };
    v.onloadedmetadata = () => {
      // Screen recordings and other MediaRecorder files report no length until
      // the browser has scanned to the end; seeking far ahead makes it do that.
      if (v.duration === Infinity) {
        v.onseeked = () => { v.onseeked = null; v.currentTime = 0; finish(); };
        v.currentTime = 1e7;
        return;
      }
      finish();
    };
    v.onerror = () => { URL.revokeObjectURL(url); reject(new Error(`${file.name} cannot be played in this browser. MP4, WebM and MOV usually work.`)); };
    v.src = url;
  });
}

// ─── Generated music ─────────────────────────────────────────────────────────

interface MoodSpec { chords: number[][]; chordS: number; wave: OscillatorType; pluck: boolean; bass: boolean; gain: number }
const C3 = 130.81, D3 = 146.83, E3 = 164.81, F3 = 174.61, G3 = 196.0, A3 = 220.0, B3 = 246.94, C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392.0, A4 = 440.0;
const MOODS: Record<MusicMood, MoodSpec> = {
  calm: { chords: [[F3, A3, C4, E4], [C3, E3, G3, C4], [A3 / 2, C3, E3, G3], [G3 / 2, B3 / 2, D3, G3]], chordS: 8, wave: 'triangle', pluck: false, bass: false, gain: 0.5 },
  bright: { chords: [[C4, E4, G4], [G3, B3, D4], [A3, C4, E4], [F3, A3, C4]], chordS: 3, wave: 'triangle', pluck: true, bass: true, gain: 0.45 },
  adventure: { chords: [[A3, C4, E4], [F3, A3, C4], [C4, E4, G4], [G3, B3, D4]], chordS: 4, wave: 'sawtooth', pluck: false, bass: true, gain: 0.3 },
  dreamy: { chords: [[D3, F3 * 1.0595, A3, C4 * 1.0595], [G3, B3, D4, F4], [C4, E4, G4, B3 * 2], [A3, C4, E4, G4]], chordS: 10, wave: 'sine', pluck: false, bass: false, gain: 0.55 },
};

class GeneratedMusic {
  private timer = 0;
  private step = 0;
  private running = false;
  private out: GainNode | null = null;

  constructor(private ctx: AudioContext, private dest: AudioNode, private mood: MusicMood) {}

  start() {
    if (this.running) return;
    this.running = true;
    this.out = this.ctx.createGain();
    this.out.gain.value = MOODS[this.mood].gain;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = this.mood === 'bright' ? 2400 : 1200;
    this.out.connect(filter).connect(this.dest);
    this.chord();
  }

  private chord() {
    if (!this.running || !this.out) return;
    const spec = MOODS[this.mood];
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = spec.chords[this.step % spec.chords.length];
    this.step += 1;
    const len = spec.chordS;
    notes.forEach((f, i) => {
      for (const detune of [-5, 5]) {
        const osc = ctx.createOscillator();
        osc.type = i === 0 ? 'sine' : spec.wave;
        osc.frequency.value = f;
        osc.detune.value = detune;
        const g = ctx.createGain();
        const level = (i === 0 ? 0.5 : 0.28) * (spec.wave === 'sawtooth' ? 0.5 : 1);
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(level, now + Math.min(1.5, len / 3));
        g.gain.setValueAtTime(level, now + len - Math.min(1, len / 4));
        g.gain.linearRampToValueAtTime(0, now + len + 0.8);
        osc.connect(g).connect(this.out!);
        osc.start(now);
        osc.stop(now + len + 0.9);
      }
    });
    if (spec.bass) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = notes[0] / 2;
      const g = ctx.createGain();
      const beats = Math.max(2, Math.round(len * 2));
      for (let b = 0; b < beats; b++) {
        const t = now + (b * len) / beats;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.5, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len / beats - 0.02);
      }
      osc.connect(g).connect(this.out);
      osc.start(now);
      osc.stop(now + len);
    }
    if (spec.pluck) {
      const steps = Math.round(len * 4);
      for (let s = 0; s < steps; s++) {
        const f = notes[(s + 1) % notes.length] * 2;
        const t = now + (s * len) / steps;
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = f;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.25, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        osc.connect(g).connect(this.out);
        osc.start(t);
        osc.stop(t + 0.25);
      }
    }
    this.timer = window.setTimeout(() => this.chord(), len * 1000);
  }

  stop() {
    this.running = false;
    window.clearTimeout(this.timer);
    if (this.out) {
      const t = this.ctx.currentTime;
      this.out.gain.cancelScheduledValues(t);
      this.out.gain.setValueAtTime(this.out.gain.value, t);
      this.out.gain.linearRampToValueAtTime(0, t + 0.3);
      const out = this.out;
      window.setTimeout(() => out.disconnect(), 400);
      this.out = null;
    }
  }
}

// ─── The engine ──────────────────────────────────────────────────────────────

export interface EngineEvents {
  onTime?: (t: number, total: number) => void;
  onPlayState?: (playing: boolean) => void;
  onEnded?: () => void;
}

export class EditorEngine {
  readonly canvas: HTMLCanvasElement;
  private ctx2d: CanvasRenderingContext2D;
  private project: Project = newProject();
  private videos = new Map<string, HTMLVideoElement>();
  private sources = new Map<string, MediaElementAudioSourceNode>();
  private audio: AudioContext | null = null;
  private master: GainNode | null = null;
  private clipGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private recordDest: MediaStreamAudioDestinationNode | null = null;
  private generated: GeneratedMusic | null = null;
  private fileSource: AudioBufferSourceNode | null = null;
  private playing = false;
  private t = 0;
  private wallStart = 0;
  private tStart = 0;
  private raf = 0;
  private activeClipId: string | null = null;
  private events: EngineEvents;

  constructor(canvas: HTMLCanvasElement, events: EngineEvents = {}) {
    this.canvas = canvas;
    canvas.width = STAGE_W;
    canvas.height = STAGE_H;
    this.ctx2d = canvas.getContext('2d')!;
    this.events = events;
    this.drawFrame(0);
  }

  setProject(p: Project) {
    const before = this.project;
    this.project = p;
    for (const clip of p.clips) this.video(clip);
    for (const old of before.clips) if (!p.clips.some((c) => c.id === old.id)) this.dropClip(old.id);
    if (this.t > totalDuration(p)) this.t = Math.max(0, totalDuration(p));
    if (!this.playing) this.drawFrame(this.t);
    if (this.clipGain) this.clipGain.gain.value = p.originalVolume;
  }

  get time() { return this.t; }
  get isPlaying() { return this.playing; }

  /** The audio graph is built on the first play or export, which browsers require to come from a click. */
  async ensureAudio(): Promise<AudioContext> {
    if (!this.audio) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audio = new Ctx();
      this.master = this.audio.createGain();
      this.clipGain = this.audio.createGain();
      this.clipGain.gain.value = this.project.originalVolume;
      this.musicGain = this.audio.createGain();
      this.musicGain.gain.value = 0;
      this.clipGain.connect(this.master);
      this.musicGain.connect(this.master);
      this.master.connect(this.audio.destination);
      this.recordDest = this.audio.createMediaStreamDestination();
      this.master.connect(this.recordDest);
      for (const clip of this.project.clips) this.connectClip(clip);
    }
    if (this.audio.state === 'suspended') await this.audio.resume();
    return this.audio;
  }

  async decodeMusicFile(file: File): Promise<AudioBuffer> {
    const ctx = await this.ensureAudio();
    const bytes = await file.arrayBuffer();
    return ctx.decodeAudioData(bytes);
  }

  private video(clip: Clip): HTMLVideoElement {
    let v = this.videos.get(clip.id);
    if (!v) {
      v = document.createElement('video');
      v.src = clip.url;
      v.preload = 'auto';
      v.playsInline = true;
      v.crossOrigin = 'anonymous';
      this.videos.set(clip.id, v);
      if (this.audio) this.connectClip(clip);
    }
    return v;
  }

  private connectClip(clip: Clip) {
    if (!this.audio || !this.clipGain || this.sources.has(clip.id)) return;
    const v = this.video(clip);
    const src = this.audio.createMediaElementSource(v);
    src.connect(this.clipGain);
    this.sources.set(clip.id, src);
  }

  private dropClip(id: string) {
    const v = this.videos.get(id);
    if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
    this.videos.delete(id);
    this.sources.get(id)?.disconnect();
    this.sources.delete(id);
  }

  async play(from?: number) {
    if (this.playing) return;
    await this.ensureAudio();
    const total = totalDuration(this.project);
    if (total <= 0) return;
    if (from !== undefined) this.t = from;
    if (this.t >= total - 0.05) this.t = 0;
    this.playing = true;
    this.events.onPlayState?.(true);
    this.wallStart = performance.now();
    this.tStart = this.t;
    this.activeClipId = null;
    this.startMusic();
    this.loop();
  }

  pause() {
    if (!this.playing) return;
    this.playing = false;
    cancelAnimationFrame(this.raf);
    for (const v of this.videos.values()) v.pause();
    this.activeClipId = null;
    this.stopMusic();
    this.events.onPlayState?.(false);
  }

  seek(t: number) {
    const wasPlaying = this.playing;
    this.pause();
    this.t = Math.max(0, Math.min(totalDuration(this.project), t));
    this.drawFrame(this.t, true);
    this.events.onTime?.(this.t, totalDuration(this.project));
    if (wasPlaying) void this.play();
  }

  private loop = () => {
    if (!this.playing) return;
    const total = totalDuration(this.project);
    this.t = this.tStart + (performance.now() - this.wallStart) / 1000;
    if (this.t >= total) {
      this.t = total;
      this.drawFrame(total);
      this.pause();
      this.events.onTime?.(total, total);
      this.events.onEnded?.();
      return;
    }
    this.drawFrame(this.t);
    this.updateMusicLevel(this.t, total);
    this.events.onTime?.(this.t, total);
    this.raf = requestAnimationFrame(this.loop);
  };

  private segmentAt(t: number): Segment | null {
    const segs = segmentsOf(this.project);
    return segs.find((s) => t >= s.t0 && t < s.t1) ?? (segs.length && t >= segs[segs.length - 1].t1 ? segs[segs.length - 1] : null);
  }

  private drawFrame(t: number, stillFrame = false) {
    const seg = this.segmentAt(t);
    const c = this.ctx2d;
    c.fillStyle = '#000';
    c.fillRect(0, 0, STAGE_W, STAGE_H);
    if (!seg) { this.drawEmpty(); return; }
    if (seg.kind !== 'clip') {
      if (this.playing) for (const v of this.videos.values()) v.pause();
      this.activeClipId = null;
      const a = Math.max(0.05, Math.min(1, (t - seg.t0) / CARD_FADE_S, (seg.t1 - t) / CARD_FADE_S));
      if (seg.kind === 'title') this.drawCard(this.project.title.style, this.project.title.title, this.project.title.subtitle, a);
      else this.drawCard(this.project.end.style, this.project.end.text, this.project.end.credits, a);
      return;
    }
    const clip = seg.clip;
    const v = this.video(clip);
    const want = clip.start + (t - seg.t0);
    if (this.playing) {
      if (this.activeClipId !== clip.id) {
        for (const [id, other] of this.videos) if (id !== clip.id) other.pause();
        this.activeClipId = clip.id;
        v.currentTime = want;
        v.muted = clip.muted;
        void v.play().catch(() => { /* a file the browser cannot decode keeps the rest of the timeline going */ });
      } else if (Math.abs(v.currentTime - want) > 0.35) {
        v.currentTime = want;
      }
    } else if (stillFrame && Math.abs(v.currentTime - want) > 0.05) {
      v.currentTime = want;
      v.onseeked = () => { v.onseeked = null; if (!this.playing) this.drawFrame(this.t); };
    }
    this.drawVideo(v, clip);
    if (clip.caption.trim()) this.drawCaption(clip.caption);
  }

  private drawEmpty() {
    const c = this.ctx2d;
    c.fillStyle = '#1b1612';
    c.fillRect(0, 0, STAGE_W, STAGE_H);
    c.fillStyle = '#f5efe5';
    c.font = '600 40px Nunito, Arial, sans-serif';
    c.textAlign = 'center';
    c.fillText('Drop a video in to begin', STAGE_W / 2, STAGE_H / 2);
  }

  private drawVideo(v: HTMLVideoElement, clip: Clip) {
    const c = this.ctx2d;
    const vw = v.videoWidth || clip.width || STAGE_W;
    const vh = v.videoHeight || clip.height || STAGE_H;
    const scale = Math.min(STAGE_W / vw, STAGE_H / vh);
    const dw = vw * scale, dh = vh * scale;
    try {
      c.drawImage(v, (STAGE_W - dw) / 2, (STAGE_H - dh) / 2, dw, dh);
    } catch { /* not ready yet */ }
  }

  private drawCaption(text: string) {
    const c = this.ctx2d;
    c.font = '600 38px Nunito, Arial, sans-serif';
    c.textAlign = 'center';
    const lines = wrap(c, text, STAGE_W - 240);
    const lineH = 50;
    const h = lines.length * lineH + 36;
    c.fillStyle = 'rgba(0,0,0,0.62)';
    roundRect(c, 100, STAGE_H - h - 48, STAGE_W - 200, h, 18);
    c.fill();
    c.fillStyle = '#ffffff';
    lines.forEach((line, i) => c.fillText(line, STAGE_W / 2, STAGE_H - h - 48 + 18 + (i + 1) * lineH - 12));
  }

  private drawCard(styleId: CardStyle, big: string, small: string, alpha: number) {
    const style = CARD_STYLES.find((s) => s.id === styleId) ?? CARD_STYLES[0];
    const c = this.ctx2d;
    const grad = c.createLinearGradient(0, 0, STAGE_W, STAGE_H);
    grad.addColorStop(0, style.from);
    grad.addColorStop(1, style.to);
    c.fillStyle = grad;
    c.fillRect(0, 0, STAGE_W, STAGE_H);
    c.globalAlpha = alpha;
    c.fillStyle = style.accent;
    c.beginPath();
    c.arc(STAGE_W - 170, 150, 70, 0, Math.PI * 2);
    c.fill();
    c.textAlign = 'center';
    c.fillStyle = style.text;
    c.font = '800 76px Nunito, Arial, sans-serif';
    const bigLines = wrap(c, big || ' ', STAGE_W - 220).slice(0, 3);
    c.font = '500 38px Nunito, Arial, sans-serif';
    const smallLines = wrap(c, small || '', STAGE_W - 260).slice(0, 4);
    const blockH = bigLines.length * 90 + (smallLines.length ? 24 + smallLines.length * 50 : 0);
    let y = (STAGE_H - blockH) / 2 + 70;
    c.font = '800 76px Nunito, Arial, sans-serif';
    for (const line of bigLines) { c.fillText(line, STAGE_W / 2, y); y += 90; }
    if (smallLines.length) {
      y += 24;
      c.font = '500 38px Nunito, Arial, sans-serif';
      for (const line of smallLines) { c.fillText(line, STAGE_W / 2, y); y += 50; }
    }
    c.globalAlpha = 1;
  }

  // ── music ──
  private startMusic() {
    if (!this.audio || !this.musicGain) return;
    const m = this.project.music;
    this.stopMusic();
    if (m.source === 'generated') {
      this.generated = new GeneratedMusic(this.audio, this.musicGain, m.mood);
      this.generated.start();
    } else if (m.source === 'file' && m.file) {
      const src = this.audio.createBufferSource();
      src.buffer = m.file.buffer;
      src.loop = true;
      src.connect(this.musicGain);
      src.start(0, this.t % m.file.buffer.duration);
      this.fileSource = src;
    }
    this.updateMusicLevel(this.t, totalDuration(this.project));
  }

  private stopMusic() {
    this.generated?.stop();
    this.generated = null;
    if (this.fileSource) { try { this.fileSource.stop(); } catch { /* already stopped */ } this.fileSource.disconnect(); this.fileSource = null; }
  }

  private updateMusicLevel(t: number, total: number) {
    if (!this.musicGain) return;
    const m = this.project.music;
    if (m.source === 'none') { this.musicGain.gain.value = 0; return; }
    const seg = this.segmentAt(t);
    const speech = seg?.kind === 'clip' && !seg.clip.muted && this.project.originalVolume > 0.05;
    const fade = m.fadeOut ? Math.max(0, Math.min(1, (total - t) / MUSIC_FADE_S)) : 1;
    const target = m.volume * (speech ? DUCK_UNDER_SPEECH : 1) * fade;
    const g = this.musicGain.gain;
    g.setTargetAtTime(target, this.audio!.currentTime, 0.08);
  }

  // ── export ──
  async exportWebM(onProgress: (fraction: number) => void): Promise<Blob> {
    const total = totalDuration(this.project);
    if (total <= 0) throw new Error('Add a video clip first.');
    const ctx = await this.ensureAudio();
    this.pause();
    this.t = 0;
    const stream = this.canvas.captureStream(30);
    for (const track of this.recordDest!.stream.getAudioTracks()) stream.addTrack(track);
    const mimeType = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
    const recorder = new MediaRecorder(stream, { mimeType: mimeType || undefined, videoBitsPerSecond: 5_000_000, audioBitsPerSecond: 160_000 });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    const done = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
      recorder.onerror = () => reject(new Error('Recording failed in this browser.'));
    });
    // Mute the speakers while exporting; the recorder still hears the mix.
    this.master!.disconnect(ctx.destination);
    recorder.start(500);
    const prevOnTime = this.events.onTime;
    const prevOnEnded = this.events.onEnded;
    const finished = new Promise<void>((resolve) => {
      this.events.onTime = (t, tot) => { onProgress(Math.min(1, t / tot)); prevOnTime?.(t, tot); };
      this.events.onEnded = () => { prevOnEnded?.(); resolve(); };
    });
    try {
      await this.play(0);
      await finished;
      await new Promise((r) => setTimeout(r, 400));
      recorder.stop();
      return await done;
    } finally {
      this.events.onTime = prevOnTime;
      this.events.onEnded = prevOnEnded;
      this.master!.connect(ctx.destination);
      for (const track of stream.getVideoTracks()) track.stop();
    }
  }

  destroy() {
    this.pause();
    for (const id of [...this.videos.keys()]) this.dropClip(id);
    void this.audio?.close();
    this.audio = null;
  }
}

function wrap(c: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const probe = line ? `${line} ${word}` : word;
      if (c.measureText(probe).width > maxWidth && line) { lines.push(line); line = word; }
      else line = probe;
    }
    lines.push(line);
  }
  return lines;
}

function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
