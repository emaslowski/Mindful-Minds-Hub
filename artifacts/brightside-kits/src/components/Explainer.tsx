import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import {
  BookOpenText, Building2, ClipboardCheck, Cloud, GraduationCap, Globe2, Heart, Lock, Megaphone, NotebookPen,
  Pause, PenLine, Play, Presentation, RotateCcw, School, ShieldCheck, SkipBack, SkipForward, Sparkles, Sun, UserCheck, Users,
  Volume2, VolumeX,
} from 'lucide-react';
import clsx from 'clsx';

import { ButtonLink } from './ui';
import { GRADE_EDITIONS, HUB_CENTERS, PROGRAM, SITE, TESTIMONIALS, UNITS } from '@/config';
import { EXPLAINER_AUDIO_DIR, EXPLAINER_SCRIPT } from '@/explainerScript';

/**
 * The home-page explainer, which plays like a short video: one picture per
 * scene of the script, captions, a progress bar, play/pause, and the owner's
 * own narration when clips exist in public/explainer/ (see explainerScript.ts).
 *
 * The picture is drawn on a fixed 600 × 338 canvas and scaled to the player's
 * width, so every scene looks the same at every size and nothing can run off
 * the frame.
 */

const STAGE_W = 600;
const STAGE_H = 338;
const CLIP_TAIL_MS = 700;
const AUDIO_EXTS = ['m4a', 'mp3', 'wav'] as const;
type AudioExt = (typeof AUDIO_EXTS)[number];

const d = (ms: number) => ({ animationDelay: `${ms}ms` });
const TINTS = ['bg-peach-soft', 'bg-mustard-soft', 'bg-sage-soft', 'bg-cream-deep'];

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="vg-rise font-display text-xs font-bold uppercase tracking-[0.18em] text-coral">{children}</p>;
}

function Title({ children, delay = 100, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <h3 style={d(delay)} className={clsx('vg-rise font-display text-[28px] font-bold leading-tight text-cocoa text-balance', className)}>
      {children}
    </h3>
  );
}

/** The picture for each scene, keyed by the script's scene id. */
const PICTURES: Record<string, () => ReactNode> = {
  title: () => (
    <div className="relative flex h-full flex-col items-center justify-center text-center">
      <Sun aria-hidden="true" className="vg-float absolute left-3 top-3 h-12 w-12 text-mustard/70" style={d(0)} />
      <Cloud aria-hidden="true" className="vg-float absolute right-3 top-4 h-14 w-14 text-sage/70" style={{ animationDelay: '-1.3s' }} />
      <Heart aria-hidden="true" className="vg-float absolute bottom-3 left-4 h-10 w-10 text-coral/60" style={{ animationDelay: '-2.4s' }} />
      <Sparkles aria-hidden="true" className="vg-float absolute bottom-4 right-4 h-10 w-10 text-peach" style={{ animationDelay: '-0.6s' }} />
      <Eyebrow>What is</Eyebrow>
      <Title className="relative mt-2 max-w-[18ch] text-[40px]">The Brightside Wellness Project?</Title>
      <p style={d(500)} className="vg-rise relative mt-3 max-w-[32ch] text-lg text-cocoa-soft">
        A wellness website students build themselves, and a full school year of lessons that shows them how.
      </p>
    </div>
  ),
  why: () => (
    <div className="flex h-full flex-col justify-center">
      <Eyebrow>It started in a classroom</Eyebrow>
      <Title>Students needed a place to feel understood.</Title>
      <div className="mt-6 grid grid-cols-3 gap-3">
        {[
          { icon: Users, big: '10+', small: 'years in the classroom' },
          { icon: Heart, big: 'One', small: 'teacher with an idea' },
          { icon: Globe2, big: 'A site', small: 'students build for each other' },
        ].map((s, i) => (
          <div key={s.big} style={d(400 + i * 350)} className={clsx('vg-pop rounded-xl p-4', TINTS[i])}>
            <s.icon aria-hidden="true" className="h-6 w-6 text-coral" />
            <p className="mt-1 font-display text-2xl font-bold leading-none text-cocoa">{s.big}</p>
            <p className="mt-1 text-sm leading-snug text-cocoa-soft">{s.small}</p>
          </div>
        ))}
      </div>
    </div>
  ),
  hub: () => (
    <div className="flex h-full flex-col justify-center">
      <Eyebrow>The hub</Eyebrow>
      <Title>A website by students, for students.</Title>
      <div className="mt-5 grid grid-cols-4 gap-2">
        {HUB_CENTERS.map((c, i) => (
          <div key={c.title} style={d(350 + i * 200)} className={clsx('vg-pop rounded-lg px-2.5 py-2', TINTS[i % 4])}>
            <p className="font-display text-xs font-semibold leading-tight text-cocoa">{c.title}</p>
          </div>
        ))}
      </div>
    </div>
  ),
  how: () => (
    <div className="flex h-full flex-col justify-center">
      <Eyebrow>How it works</Eyebrow>
      <Title>Create. Review. Publish.</Title>
      <ol className="mt-6 grid grid-cols-3 gap-3">
        {[
          { icon: PenLine, who: 'Students', what: 'make work in the Student Studio', tint: 'bg-peach-soft' },
          { icon: ClipboardCheck, who: 'Teachers', what: 'review it in the Command Center', tint: 'bg-mustard-soft' },
          { icon: Megaphone, who: 'The school', what: 'sees it on the hub', tint: 'bg-sage-soft' },
        ].map((s, i) => (
          <li key={s.who} style={d(400 + i * 900)} className={clsx('vg-pop relative rounded-xl p-4', s.tint)}>
            <span className="absolute -top-2.5 left-3 grid h-6 w-6 place-items-center rounded-md bg-cocoa font-display text-xs font-bold text-cream">{i + 1}</span>
            <s.icon aria-hidden="true" className="mt-1 h-7 w-7 text-coral" />
            <p className="mt-1.5 font-display text-base font-bold text-cocoa">{s.who}</p>
            <p className="text-sm leading-snug text-cocoa-soft">{s.what}</p>
          </li>
        ))}
      </ol>
    </div>
  ),
  safe: () => (
    <div className="flex h-full flex-col justify-center">
      <Eyebrow>Safe by design</Eyebrow>
      <Title>Private where it should be. Public only when a teacher says so.</Title>
      <ul className="mt-5 space-y-2.5">
        {[
          { icon: UserCheck, text: 'Google sign-in with school accounts' },
          { icon: Lock, text: 'Private journals, with a teacher alert if a student may be at risk' },
          { icon: ShieldCheck, text: 'Nothing goes live until a teacher approves it' },
        ].map((s, i) => (
          <li key={s.text} style={d(400 + i * 700)} className="vg-rise flex items-center gap-3 rounded-xl bg-paper px-4 py-2.5 shadow-card">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sage-soft text-sage"><s.icon aria-hidden="true" className="h-5 w-5" /></span>
            <p className="text-base font-semibold text-cocoa">{s.text}</p>
          </li>
        ))}
      </ul>
    </div>
  ),
  year: () => (
    <div className="flex h-full flex-col justify-center">
      <Eyebrow>The curriculum</Eyebrow>
      <Title>A full year, two lessons a week.</Title>
      <div className="mt-6 flex gap-1.5" aria-hidden="true">
        {UNITS.map((u, i) => (
          <div key={u.n} style={{ animationDelay: `${500 + i * 1100}ms` }} className={clsx('vg-grow h-3.5 flex-1 rounded-full', ['bg-coral', 'bg-mustard', 'bg-sage', 'bg-peach'][i])} />
        ))}
      </div>
      <ol className="mt-3 grid grid-cols-4 gap-2">
        {UNITS.map((u, i) => (
          <li key={u.n} style={d(700 + i * 1100)} className="vg-rise">
            <p className="font-display text-[11px] font-bold uppercase tracking-wider text-cocoa-soft">Unit {u.n}</p>
            <p className="font-display text-sm font-bold leading-tight text-cocoa">{u.title}</p>
            <p className="text-xs leading-snug text-cocoa-soft">{u.subtitle}</p>
          </li>
        ))}
      </ol>
      <p style={d(5200)} className="vg-rise mt-5 flex flex-wrap gap-x-3 gap-y-1 font-display text-sm font-semibold text-cocoa">
        <span>{PROGRAM.weeks} weeks</span><span className="text-coral">·</span>
        <span>{PROGRAM.lessonCount} lessons</span><span className="text-coral">·</span>
        <span>{PROGRAM.lessonMinutes} minutes each</span><span className="text-coral">·</span>
        <span>one website that grows all year</span>
      </p>
    </div>
  ),
  grades: () => (
    <div className="flex h-full flex-col justify-center">
      <Eyebrow>Separated by grade level</Eyebrow>
      <Title>One program, four grade editions.</Title>
      <div className="mt-6 grid grid-cols-4 gap-3">
        {GRADE_EDITIONS.map((g, i) => (
          <div key={g.grade} style={d(400 + i * 350)} className={clsx('vg-pop flex flex-col items-center rounded-xl p-4 text-center', ['bg-sage-soft', 'bg-mustard-soft', 'bg-peach-soft', 'bg-cream-deep'][i])}>
            <GraduationCap aria-hidden="true" className="h-6 w-6 text-coral" />
            <p className="mt-1 font-display text-4xl font-bold leading-none text-cocoa">{g.grade}</p>
            <p className="mt-1 font-display text-xs font-semibold text-cocoa-soft">{g.name}</p>
          </div>
        ))}
      </div>
      <p style={d(2000)} className="vg-rise mt-4 text-center text-sm text-cocoa-soft">
        Same lessons. Grade-level labels, standards and teaching notes.
      </p>
    </div>
  ),
  box: () => (
    <div className="flex h-full flex-col justify-center">
      <Eyebrow>What is in the box</Eyebrow>
      <Title>Four parts. One connected year.</Title>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {[
          { icon: BookOpenText, title: 'Teacher’s Manual', text: 'The whole year, lesson by lesson' },
          { icon: Presentation, title: 'Lesson Slides', text: `Ready to teach, all ${PROGRAM.lessonCount} lessons` },
          { icon: NotebookPen, title: 'Student Workbooks', text: 'Four per student, one per unit' },
          { icon: Globe2, title: 'Access to the Hub', text: `${SITE.accessMonths} months for your school` },
        ].map((p, i) => (
          <div key={p.title} style={d(400 + i * 450)} className={clsx('vg-pop flex items-center gap-3 rounded-xl p-3.5', TINTS[i])}>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-paper text-coral"><p.icon aria-hidden="true" className="h-6 w-6" /></span>
            <div className="min-w-0">
              <p className="font-display text-base font-bold leading-tight text-cocoa">{p.title}</p>
              <p className="text-xs leading-snug text-cocoa-soft">{p.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  ),
  who: () => (
    <div className="flex h-full flex-col justify-center">
      <Eyebrow>Who it is for</Eyebrow>
      <Title className="text-[24px]">A classroom, a school, or a whole district.</Title>
      <div className="mt-3 grid grid-cols-3 gap-3">
        {[
          { icon: Users, title: 'Classroom', text: 'One teacher, one class, one grade' },
          { icon: School, title: 'School', text: 'Up to 10 classrooms, any mix of grades' },
          { icon: Building2, title: 'District', text: 'Every school, every grade edition' },
        ].map((p, i) => (
          <div key={p.title} style={d(400 + i * 400)} className={clsx('vg-pop rounded-xl px-3 py-2.5', TINTS[i])}>
            <p.icon aria-hidden="true" className="h-6 w-6 text-coral" />
            <p className="mt-1 font-display text-base font-bold text-cocoa">{p.title}</p>
            <p className="text-xs leading-snug text-cocoa-soft">{p.text}</p>
          </div>
        ))}
      </div>
      <div style={d(2000)} className="vg-rise mt-3 flex flex-nowrap gap-2">
        {['+ On-site professional development', '+ Site Assistant', '+ Extra workbooks'].map((t) => (
          <span key={t} className="whitespace-nowrap rounded-full border border-cocoa/15 bg-paper px-3 py-1 font-display text-[11px] font-semibold text-cocoa">{t}</span>
        ))}
      </div>
    </div>
  ),
  voices: () => (
    <div className="flex h-full flex-col justify-center">
      <Eyebrow>What students say</Eyebrow>
      <Title>In their own words.</Title>
      <ul className="mt-4 grid grid-cols-2 gap-3">
        {[TESTIMONIALS[0], TESTIMONIALS[3]].map((t, i) => (
          <li key={t.quote} style={d(400 + i * 1600)} className="vg-rise rounded-xl bg-paper p-3.5 shadow-card">
            <span aria-hidden="true" className="font-display text-3xl leading-none text-mustard">“</span>
            <p className="-mt-1 text-sm leading-snug text-cocoa">{t.quote}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-coral">{t.who}</p>
          </li>
        ))}
      </ul>
    </div>
  ),
  end: () => (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <Sun aria-hidden="true" className="vg-pop h-14 w-14 text-mustard" />
      <Title className="mt-2 text-[40px]" delay={200}>Built by a teacher. Shaped by students.</Title>
      <p style={d(600)} className="vg-rise mt-3 max-w-[40ch] text-base text-cocoa-soft">
        Choose the edition for your grade, then bring Brightside to your classroom, school or district this year.
      </p>
      <div style={d(1000)} className="vg-rise mt-5 flex flex-wrap justify-center gap-2">
        <ButtonLink href="/programs" size="md">See programs & pricing</ButtonLink>
        <ButtonLink href={SITE.hubUrl} external variant="ghost" size="md">Visit the live hub</ButtonLink>
      </div>
    </div>
  ),
};

const SCENES = EXPLAINER_SCRIPT;
const TOTAL_S = SCENES.reduce((n, s) => n + s.seconds, 0);

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function clipUrl(i: number, ext: AudioExt): string {
  return `${EXPLAINER_AUDIO_DIR}/scene-${String(i + 1).padStart(2, '0')}.${ext}`;
}

/** Load one clip's metadata; resolves with its length in ms, or null when the file is missing. */
function loadClip(url: string): Promise<{ audio: HTMLAudioElement; ms: number } | null> {
  return new Promise((resolve) => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => resolve(Number.isFinite(audio.duration) && audio.duration > 0 ? { audio, ms: audio.duration * 1000 } : null);
    audio.onerror = () => resolve(null);
    audio.src = url;
  });
}

/**
 * Soft background music under the narration: a slow, warm chord pad made with
 * the Web Audio API, so there is no music file to license or load. It starts on
 * the viewer's click (browsers require that), sits well under the voice, fades
 * in and out, and follows play, pause and mute.
 */
const MUSIC_GAIN = 0.045;
const CHORD_S = 8;
const CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // F major 7
  [130.81, 164.81, 196.0, 261.63], // C major
  [110.0, 130.81, 164.81, 196.0], // A minor 7
  [98.0, 123.47, 146.83, 196.0], // G major
];

class Music {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer = 0;
  private step = 0;
  private running = false;

  start() {
    if (this.running) return;
    this.running = true;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      const master = this.ctx.createGain();
      master.gain.value = 0;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1100;
      filter.Q.value = 0.5;
      master.connect(filter).connect(this.ctx.destination);
      this.master = master;
    }
    void this.ctx.resume();
    const t = this.ctx.currentTime;
    const gain = this.master!.gain;
    gain.cancelScheduledValues(t);
    gain.setValueAtTime(gain.value, t);
    gain.linearRampToValueAtTime(MUSIC_GAIN, t + 1.5);
    this.playChord();
  }

  private playChord() {
    if (!this.running || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = CHORDS[this.step % CHORDS.length];
    this.step += 1;
    notes.forEach((f, i) => {
      for (const detune of [-4, 4]) {
        const osc = ctx.createOscillator();
        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        osc.detune.value = detune;
        const level = i === 0 ? 0.5 : 0.28;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(level, now + 2.5);
        g.gain.setValueAtTime(level, now + CHORD_S - 1.5);
        g.gain.linearRampToValueAtTime(0, now + CHORD_S + 1.5);
        osc.connect(g).connect(this.master!);
        osc.start(now);
        osc.stop(now + CHORD_S + 1.6);
      }
    });
    this.timer = window.setTimeout(() => this.playChord(), CHORD_S * 1000);
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    window.clearTimeout(this.timer);
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const gain = this.master.gain;
    gain.cancelScheduledValues(t);
    gain.setValueAtTime(gain.value, t);
    gain.linearRampToValueAtTime(0, t + 0.8);
  }

  close() {
    this.stop();
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
  }
}

export function Explainer({ className }: { className?: string }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  /** Length of each scene's recording, when one exists. undefined = still looking. */
  const [clips, setClips] = useState<Record<number, HTMLAudioElement> | undefined>(undefined);
  const [clipMs, setClipMs] = useState<Record<number, number>>({});
  const [run, setRun] = useState(0);
  const [scale, setScale] = useState(1);
  const elapsedRef = useRef(0);
  const startedRef = useRef(0);
  const freshRef = useRef(false);
  const indexRef = useRef(0);
  indexRef.current = index;
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const scene = SCENES[index];
  const hasVoice = clips !== undefined && Object.keys(clips).length > 0;
  const duration = clipMs[index] ? clipMs[index] + CLIP_TAIL_MS : scene.seconds * 1000;

  // Scale the fixed-size picture to the player's width.
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / STAGE_W);
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Look for the owner's recordings. The first scene decides the format; the
  // rest are loaded in that format, and scenes without a clip keep the timer.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let ext: AudioExt | null = null;
      let first: { audio: HTMLAudioElement; ms: number } | null = null;
      for (const e of AUDIO_EXTS) {
        first = await loadClip(clipUrl(0, e));
        if (first) { ext = e; break; }
      }
      if (cancelled) return;
      if (!ext || !first) {
        setClips({});
        if (!prefersReducedMotion()) setPlaying(true);
        return;
      }
      const found: Record<number, HTMLAudioElement> = { 0: first.audio };
      const lengths: Record<number, number> = { 0: first.ms };
      const rest = await Promise.all(SCENES.slice(1).map((_, i) => loadClip(clipUrl(i + 1, ext as AudioExt))));
      rest.forEach((r, i) => {
        if (r) { found[i + 1] = r.audio; lengths[i + 1] = r.ms; }
      });
      if (cancelled) return;
      setClips(found);
      setClipMs(lengths);
    })();
    return () => { cancelled = true; };
  }, []);

  const goTo = useCallback((i: number, andPlay = true) => {
    const next = Math.max(0, Math.min(SCENES.length - 1, i));
    freshRef.current = true;
    elapsedRef.current = 0;
    setIndex(next);
    setEnded(false);
    setRun((r) => r + 1);
    if (andPlay) setPlaying(true);
  }, []);

  // Scene timer.
  useEffect(() => {
    if (!playing) return;
    freshRef.current = false;
    startedRef.current = Date.now() - elapsedRef.current;
    const remaining = Math.max(0, duration - elapsedRef.current);
    const t = window.setTimeout(() => {
      if (indexRef.current < SCENES.length - 1) goTo(indexRef.current + 1);
      else {
        setPlaying(false);
        setEnded(true);
        elapsedRef.current = duration;
      }
    }, remaining);
    return () => {
      window.clearTimeout(t);
      if (freshRef.current) elapsedRef.current = 0;
      else elapsedRef.current = Math.min(duration, Date.now() - startedRef.current);
    };
  }, [playing, index, run, duration, goTo]);

  // Narration: play this scene's clip from where the scene is.
  useEffect(() => {
    const a = clips?.[index];
    if (!playing || !a) return;
    a.muted = muted;
    try { a.currentTime = Math.min(a.duration || 0, elapsedRef.current / 1000); } catch { /* not seekable yet */ }
    a.play().catch(() => { /* blocked until the viewer interacts; the scene still plays */ });
    return () => a.pause();
  }, [playing, index, run, clips, muted]);

  // Background music, only in sound mode: on while playing and not muted.
  const musicRef = useRef<Music | null>(null);
  useEffect(() => {
    if (!hasVoice) return;
    if (playing && !muted) (musicRef.current ??= new Music()).start();
    else musicRef.current?.stop();
  }, [playing, muted, hasVoice]);
  useEffect(() => () => musicRef.current?.close(), []);

  // Pause when the player scrolls out of view, resume when it comes back.
  const pausedByScroll = useRef(false);
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && entry.boundingClientRect.height === 0) return;
      if (!entry.isIntersecting) {
        setPlaying((p) => {
          pausedByScroll.current = p;
          return false;
        });
      } else if (pausedByScroll.current) {
        pausedByScroll.current = false;
        setPlaying(true);
      }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function toggle() {
    if (ended) goTo(0);
    else setPlaying((p) => !p);
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.target !== e.currentTarget) return;
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); goTo(indexRef.current + 1, playing); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(indexRef.current - 1, playing); }
  }

  const totalS = hasVoice ? Object.values(clipMs).reduce((n, ms) => n + ms / 1000, 0) + SCENES.filter((_, i) => !clipMs[i]).reduce((n, s) => n + s.seconds, 0) : TOTAL_S;
  const minutes = Math.round(totalS / 60 * 10) / 10;
  const Picture = PICTURES[scene.id];

  return (
    <div
      ref={rootRef}
      className={clsx('w-full', className)}
      role="region"
      aria-label="What is The Brightside Wellness Project? An animated explainer"
      aria-roledescription="video"
      tabIndex={0}
      onKeyDown={onKey}
    >
      <div className={clsx('overflow-hidden rounded-2xl border border-cocoa/10 bg-cream-deep/60 shadow-soft', !playing && 'vg-paused')}>
        {/* Stage: a fixed canvas, scaled to fit. */}
        <div ref={stageRef} className="relative w-full overflow-hidden bg-cream" style={{ aspectRatio: `${STAGE_W} / ${STAGE_H}` }}>
          <div
            key={`${scene.id}-${run}`}
            className="absolute left-0 top-0 origin-top-left bg-[radial-gradient(ellipse_at_top_left,_#fbe3db_0%,_transparent_55%),radial-gradient(ellipse_at_bottom_right,_#e3e9dd_0%,_transparent_55%)] px-7 py-5"
            style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}
          >
            {Picture ? <Picture /> : null}
          </div>
          {!playing && !ended && (
            <button
              type="button"
              onClick={toggle}
              className="absolute inset-0 grid place-items-center bg-cocoa/10 backdrop-blur-[1px] transition hover:bg-cocoa/15"
              aria-label={hasVoice ? 'Play with sound' : 'Play'}
            >
              <span className="flex flex-col items-center gap-2">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-coral text-white shadow-soft">
                  <Play className="ml-1 h-7 w-7" fill="currentColor" />
                </span>
                {hasVoice && <span className="rounded-full bg-cocoa/85 px-3 py-1 font-display text-xs font-semibold text-cream">Play with sound</span>}
              </span>
            </button>
          )}
          {ended && (
            <button
              type="button"
              onClick={() => goTo(0)}
              className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-cocoa/85 px-3 py-1.5 font-display text-xs font-semibold text-cream backdrop-blur transition hover:bg-cocoa"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Watch again
            </button>
          )}
        </div>

        {/* Progress: one segment per scene, the current one filling over its duration. */}
        <div className="flex gap-0.5 px-2 pt-2" aria-hidden="true">
          {SCENES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              tabIndex={-1}
              onClick={() => goTo(i, playing)}
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-cocoa/12 transition hover:bg-cocoa/25"
              title={`Scene ${i + 1} of ${SCENES.length}`}
            >
              {i < index || (ended && i === index) ? (
                <span className="block h-full w-full bg-coral" />
              ) : i === index ? (
                <span
                  key={run}
                  className="vg-progress block h-full bg-coral"
                  style={{ animationDuration: `${duration}ms`, animationDelay: `-${elapsedRef.current}ms` }}
                />
              ) : null}
            </button>
          ))}
        </div>

        {/* Caption and controls */}
        <div className="flex items-start gap-3 px-3 pb-3 pt-1.5">
          <div className="flex shrink-0 items-center gap-0.5 pt-0.5">
            <button type="button" onClick={() => goTo(indexRef.current - 1, playing)} disabled={index === 0} className="rounded-lg p-1.5 text-cocoa transition hover:bg-cocoa/10 disabled:opacity-30" aria-label="Previous scene">
              <SkipBack className="h-4 w-4" />
            </button>
            <button type="button" onClick={toggle} className="grid h-9 w-9 place-items-center rounded-lg bg-cocoa text-cream transition hover:bg-[#4a3a2e]" aria-label={ended ? 'Watch again' : playing ? 'Pause' : 'Play'}>
              {ended ? <RotateCcw className="h-4 w-4" /> : playing ? <Pause className="h-4 w-4" fill="currentColor" /> : <Play className="ml-0.5 h-4 w-4" fill="currentColor" />}
            </button>
            <button type="button" onClick={() => goTo(indexRef.current + 1, playing)} disabled={index === SCENES.length - 1} className="rounded-lg p-1.5 text-cocoa transition hover:bg-cocoa/10 disabled:opacity-30" aria-label="Next scene">
              <SkipForward className="h-4 w-4" />
            </button>
          </div>
          <p className="min-h-[3.9em] min-w-0 flex-1 text-[13px] leading-snug text-cocoa-soft" aria-live="polite">
            <span className="sr-only">Scene {index + 1} of {SCENES.length}. </span>
            {scene.caption}
          </p>
          {hasVoice && (
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-pressed={muted}
              className={clsx('shrink-0 rounded-lg p-1.5 transition', muted ? 'text-cocoa-soft hover:bg-cocoa/10' : 'bg-mustard-soft text-cocoa')}
              aria-label={muted ? 'Turn the sound on' : 'Mute the sound'}
              title={muted ? 'Sound off' : 'Sound on'}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
      <p className="mt-2 text-center text-xs text-cocoa-soft">
        About {minutes} minutes · {SCENES.length} scenes · {hasVoice ? 'narrated, with music and captions' : 'captions included'}
      </p>
    </div>
  );
}
