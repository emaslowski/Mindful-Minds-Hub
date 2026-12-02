import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  BookOpenText, Building2, ClipboardCheck, Cloud, GraduationCap, Globe2, Heart, Lock, Megaphone, NotebookPen,
  Pause, PenLine, Play, Presentation, RotateCcw, School, ShieldCheck, SkipBack, SkipForward, Sparkles, Sun, UserCheck, Users,
  Volume2, VolumeX,
} from 'lucide-react';
import clsx from 'clsx';

import { ButtonLink } from './ui';
import { ABOUT, GRADE_EDITIONS, HUB_CENTERS, PROGRAM, SITE, TESTIMONIALS, UNITS } from '@/config';

/**
 * A short animated explainer that plays like a video: eleven scenes with
 * captions, a progress bar, play/pause, and optional spoken narration (the
 * browser's own voice). Everything is drawn in CSS and SVG, so it loads with
 * the page and needs no video file.
 */

interface Scene {
  id: string;
  /** Milliseconds on screen. */
  duration: number;
  /** Shown under the picture and read aloud when narration is on. */
  caption: string;
  render: () => ReactNode;
}

const d = (ms: number) => ({ animationDelay: `${ms}ms` });

const TINTS = ['bg-peach-soft', 'bg-mustard-soft', 'bg-sage-soft', 'bg-cream-deep'];

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="vg-rise font-display text-[10px] font-bold uppercase tracking-[0.18em] text-coral @md:text-xs">{children}</p>;
}

function Title({ children, delay = 100, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <h3 style={d(delay)} className={clsx('vg-rise font-display text-xl font-bold leading-tight text-cocoa text-balance @md:text-3xl', className)}>
      {children}
    </h3>
  );
}

const SCENES: Scene[] = [
  {
    id: 'title',
    duration: 6500,
    caption: 'The Brightside Wellness Project is a student-led wellness website, and a full-year curriculum that teaches students to build it.',
    render: () => (
      <div className="relative flex h-full flex-col items-center justify-center text-center">
        <Sun aria-hidden="true" className="vg-float absolute left-[3%] top-[6%] h-8 w-8 text-mustard/70 @md:h-12 @md:w-12" style={d(0)} />
        <Cloud aria-hidden="true" className="vg-float absolute right-[3%] top-[8%] h-9 w-9 text-sage/70 @md:h-14 @md:w-14" style={{ animationDelay: '-1.3s' }} />
        <Heart aria-hidden="true" className="vg-float absolute bottom-[6%] left-[4%] h-7 w-7 text-coral/60 @md:h-10 @md:w-10" style={{ animationDelay: '-2.4s' }} />
        <Sparkles aria-hidden="true" className="vg-float absolute bottom-[8%] right-[4%] h-7 w-7 text-peach @md:h-10 @md:w-10" style={{ animationDelay: '-0.6s' }} />
        <Eyebrow>What is</Eyebrow>
        <Title className="relative mt-2 max-w-[20ch] text-2xl @md:text-4xl">The Brightside Wellness Project?</Title>
        <p style={d(500)} className="vg-rise relative mt-3 max-w-[30ch] text-sm text-cocoa-soft @md:text-lg">
          A wellness website students build themselves, and a full school year of lessons that shows them how.
        </p>
      </div>
    ),
  },
  {
    id: 'why',
    duration: 8500,
    caption: `After more than ten years of teaching, ${ABOUT.name.split(',')[0]} saw her students' mental health struggles grow. They needed a place to feel understood, find encouragement, and see that other kids their age go through the same things.`,
    render: () => (
      <div className="flex h-full flex-col justify-center">
        <Eyebrow>It started in a classroom</Eyebrow>
        <Title>Students needed a place to feel understood.</Title>
        <div className="mt-4 grid grid-cols-3 gap-2 @md:mt-6 @md:gap-3">
          {[
            { icon: Users, big: '10+', small: 'years in the classroom' },
            { icon: Heart, big: 'One', small: 'teacher with an idea' },
            { icon: Globe2, big: 'A site', small: 'students build for each other' },
          ].map((s, i) => (
            <div key={s.big} style={d(400 + i * 250)} className={clsx('vg-pop rounded-xl p-2.5 @md:p-4', TINTS[i])}>
              <s.icon aria-hidden="true" className="h-4 w-4 text-coral @md:h-6 @md:w-6" />
              <p className="mt-1 font-display text-lg font-bold leading-none text-cocoa @md:text-2xl">{s.big}</p>
              <p className="mt-1 text-[10px] leading-snug text-cocoa-soft @md:text-sm">{s.small}</p>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'hub',
    duration: 9000,
    caption: 'The hub is a school website made by students, for students: stories, podcasts, art, recipes, movement, gardening, music, games and more, in twelve centers.',
    render: () => (
      <div className="flex h-full flex-col justify-center">
        <Eyebrow>The hub</Eyebrow>
        <Title>A website by students, for students.</Title>
        <div className="mt-3 grid grid-cols-4 gap-1.5 @md:mt-5 @md:gap-2">
          {HUB_CENTERS.map((c, i) => (
            <div key={c.title} style={d(350 + i * 170)} className={clsx('vg-pop rounded-lg px-1.5 py-1.5 @md:px-2.5 @md:py-2', TINTS[i % 4])}>
              <p className="font-display text-[9px] font-semibold leading-tight text-cocoa @md:text-xs">{c.title}</p>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'how',
    duration: 9000,
    caption: 'Students research, write, draw and record, then submit their work in the Student Studio. Teachers review it in the Command Center. Only then is it published to the whole school.',
    render: () => (
      <div className="flex h-full flex-col justify-center">
        <Eyebrow>How it works</Eyebrow>
        <Title>Create. Review. Publish.</Title>
        <ol className="mt-4 grid grid-cols-3 gap-2 @md:mt-6 @md:gap-3">
          {[
            { icon: PenLine, who: 'Students', what: 'make work in the Student Studio', tint: 'bg-peach-soft' },
            { icon: ClipboardCheck, who: 'Teachers', what: 'review it in the Command Center', tint: 'bg-mustard-soft' },
            { icon: Megaphone, who: 'The school', what: 'sees it on the hub', tint: 'bg-sage-soft' },
          ].map((s, i) => (
            <li key={s.who} style={d(400 + i * 700)} className={clsx('vg-pop relative rounded-xl p-2.5 @md:p-4', s.tint)}>
              <span className="absolute -top-2 left-2.5 grid h-5 w-5 place-items-center rounded-md bg-cocoa font-display text-[10px] font-bold text-cream @md:h-6 @md:w-6 @md:text-xs">{i + 1}</span>
              <s.icon aria-hidden="true" className="mt-1 h-5 w-5 text-coral @md:h-7 @md:w-7" />
              <p className="mt-1.5 font-display text-xs font-bold text-cocoa @md:text-base">{s.who}</p>
              <p className="text-[10px] leading-snug text-cocoa-soft @md:text-sm">{s.what}</p>
            </li>
          ))}
        </ol>
      </div>
    ),
  },
  {
    id: 'safe',
    duration: 7500,
    caption: 'Students sign in with their school Google accounts. Journals stay private, with an alert to the teacher only when an entry suggests a student may be at risk. Nothing is public until a teacher approves it.',
    render: () => (
      <div className="flex h-full flex-col justify-center">
        <Eyebrow>Safe by design</Eyebrow>
        <Title>Private where it should be. Public only when a teacher says so.</Title>
        <ul className="mt-4 space-y-1.5 @md:mt-5 @md:space-y-2.5">
          {[
            { icon: UserCheck, text: 'Google sign-in with school accounts' },
            { icon: Lock, text: 'Private journals, with a teacher alert if a student may be at risk' },
            { icon: ShieldCheck, text: 'Nothing goes live until a teacher approves it' },
          ].map((s, i) => (
            <li key={s.text} style={d(400 + i * 500)} className="vg-rise flex items-center gap-2.5 rounded-xl bg-paper px-3 py-2 shadow-card @md:gap-3 @md:px-4 @md:py-2.5">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-sage-soft text-sage @md:h-9 @md:w-9"><s.icon aria-hidden="true" className="h-4 w-4 @md:h-5 @md:w-5" /></span>
              <p className="text-xs font-semibold text-cocoa @md:text-base">{s.text}</p>
            </li>
          ))}
        </ul>
      </div>
    ),
  },
  {
    id: 'year',
    duration: 10000,
    caption: `The curriculum is a full school year: ${PROGRAM.unitCount} units, ${PROGRAM.lessonCount} lessons, two a week for ${PROGRAM.weeks} weeks. Unit 1 builds the website and the team. Unit 2 looks inward at feelings, focus and balance. Unit 3 looks outward at kindness and community. Unit 4 is a production season that ends with a showcase.`,
    render: () => (
      <div className="flex h-full flex-col justify-center">
        <Eyebrow>The curriculum</Eyebrow>
        <Title>A full year, two lessons a week.</Title>
        <div className="mt-4 flex gap-1 @md:mt-6 @md:gap-1.5" aria-hidden="true">
          {UNITS.map((u, i) => (
            <div key={u.n} style={{ animationDelay: `${500 + i * 900}ms` }} className={clsx('vg-grow h-2.5 flex-1 rounded-full @md:h-3.5', ['bg-coral', 'bg-mustard', 'bg-sage', 'bg-peach'][i])} />
          ))}
        </div>
        <ol className="mt-2 grid grid-cols-4 gap-1 @md:mt-3 @md:gap-2">
          {UNITS.map((u, i) => (
            <li key={u.n} style={d(700 + i * 900)} className="vg-rise">
              <p className="font-display text-[9px] font-bold uppercase tracking-wider text-cocoa-soft @md:text-[11px]">Unit {u.n}</p>
              <p className="font-display text-[11px] font-bold leading-tight text-cocoa @md:text-sm">{u.title}</p>
              <p className="text-[9px] leading-snug text-cocoa-soft @md:text-xs">{u.subtitle}</p>
            </li>
          ))}
        </ol>
        <p style={d(4300)} className="vg-rise mt-3 flex flex-wrap gap-x-3 gap-y-1 font-display text-[10px] font-semibold text-cocoa @md:mt-5 @md:text-sm">
          <span>{PROGRAM.weeks} weeks</span><span className="text-coral">·</span>
          <span>{PROGRAM.lessonCount} lessons</span><span className="text-coral">·</span>
          <span>{PROGRAM.lessonMinutes} minutes each</span><span className="text-coral">·</span>
          <span>one website that grows all year</span>
        </p>
      </div>
    ),
  },
  {
    id: 'grades',
    duration: 7000,
    caption: 'It comes in an edition for each of grades 3, 4, 5 and 6. Every edition follows the same four units; the labels, standards and teaching notes are written for that grade.',
    render: () => (
      <div className="flex h-full flex-col justify-center">
        <Eyebrow>Separated by grade level</Eyebrow>
        <Title>One program, four grade editions.</Title>
        <div className="mt-4 grid grid-cols-4 gap-2 @md:mt-6 @md:gap-3">
          {GRADE_EDITIONS.map((g, i) => (
            <div key={g.grade} style={d(400 + i * 300)} className={clsx('vg-pop flex flex-col items-center rounded-xl p-2 text-center @md:p-4', ['bg-sage-soft', 'bg-mustard-soft', 'bg-peach-soft', 'bg-cream-deep'][i])}>
              <GraduationCap aria-hidden="true" className="h-4 w-4 text-coral @md:h-6 @md:w-6" />
              <p className="mt-1 font-display text-xl font-bold leading-none text-cocoa @md:text-4xl">{g.grade}</p>
              <p className="mt-1 font-display text-[10px] font-semibold text-cocoa-soft @md:text-xs">{g.name}</p>
            </div>
          ))}
        </div>
        <p style={d(1700)} className="vg-rise mt-3 text-center text-[10px] text-cocoa-soft @md:mt-4 @md:text-sm">
          Same lessons. Grade-level labels, standards and teaching notes.
        </p>
      </div>
    ),
  },
  {
    id: 'box',
    duration: 8000,
    caption: "Every program ships with four parts: a teacher's manual for the whole year, lesson slides for every lesson, four student workbooks per student, and twelve months of access to the hub.",
    render: () => (
      <div className="flex h-full flex-col justify-center">
        <Eyebrow>What is in the box</Eyebrow>
        <Title>Four parts. One connected year.</Title>
        <div className="mt-4 grid grid-cols-2 gap-2 @md:mt-5 @md:gap-3">
          {[
            { icon: BookOpenText, title: 'Teacher’s Manual', text: 'The whole year, lesson by lesson' },
            { icon: Presentation, title: 'Lesson Slides', text: `Ready to teach, all ${PROGRAM.lessonCount} lessons` },
            { icon: NotebookPen, title: 'Student Workbooks', text: 'Four per student, one per unit' },
            { icon: Globe2, title: 'Access to the Hub', text: `${SITE.accessMonths} months for your school` },
          ].map((p, i) => (
            <div key={p.title} style={d(400 + i * 350)} className={clsx('vg-pop flex items-center gap-2.5 rounded-xl p-2.5 @md:gap-3 @md:p-3.5', TINTS[i])}>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-paper text-coral @md:h-11 @md:w-11"><p.icon aria-hidden="true" className="h-4 w-4 @md:h-6 @md:w-6" /></span>
              <div className="min-w-0">
                <p className="font-display text-xs font-bold leading-tight text-cocoa @md:text-base">{p.title}</p>
                <p className="text-[10px] leading-snug text-cocoa-soft @md:text-xs">{p.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'who',
    duration: 7500,
    caption: 'Buy it for one classroom, a whole school, or a district, and add on-site professional development led by the creator of the program, or the Site Assistant that helps teachers run the hub.',
    render: () => (
      <div className="flex h-full flex-col justify-center">
        <Eyebrow>Who it is for</Eyebrow>
        <Title>A classroom, a school, or a whole district.</Title>
        <div className="mt-4 grid grid-cols-3 gap-2 @md:mt-6 @md:gap-3">
          {[
            { icon: Users, title: 'Classroom', text: 'One teacher, one class, one grade' },
            { icon: School, title: 'School', text: 'Up to 10 classrooms, any mix of grades' },
            { icon: Building2, title: 'District', text: 'Every school, every grade edition' },
          ].map((p, i) => (
            <div key={p.title} style={d(400 + i * 350)} className={clsx('vg-pop rounded-xl p-2.5 @md:p-4', TINTS[i])}>
              <p.icon aria-hidden="true" className="h-5 w-5 text-coral @md:h-7 @md:w-7" />
              <p className="mt-1.5 font-display text-sm font-bold text-cocoa @md:text-lg">{p.title}</p>
              <p className="text-[10px] leading-snug text-cocoa-soft @md:text-sm">{p.text}</p>
            </div>
          ))}
        </div>
        <div style={d(1700)} className="vg-rise mt-3 flex flex-wrap gap-1.5 @md:mt-4 @md:gap-2">
          {['+ On-site professional development', '+ Site Assistant for teachers', '+ Extra workbooks and manuals'].map((t) => (
            <span key={t} className="rounded-full border border-cocoa/15 bg-paper px-2 py-0.5 font-display text-[9px] font-semibold text-cocoa @md:px-3 @md:py-1 @md:text-xs">{t}</span>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'voices',
    duration: 10000,
    caption: `In students’ own words: “${TESTIMONIALS[0].quote}” “${TESTIMONIALS[3].quote}”`,
    render: () => (
      <div className="flex h-full flex-col justify-center">
        <Eyebrow>What students say</Eyebrow>
        <Title>In their own words.</Title>
        <ul className="mt-3 grid grid-cols-2 gap-2 @md:mt-5 @md:gap-3">
          {TESTIMONIALS.map((t, i) => (
            <li key={t.quote} style={d(400 + i * 1500)} className="vg-rise rounded-xl bg-paper p-2.5 shadow-card @md:p-4">
              <span aria-hidden="true" className="font-display text-xl leading-none text-mustard @md:text-3xl">“</span>
              <p className="-mt-1 text-[10px] leading-snug text-cocoa @md:text-sm">{t.quote}</p>
              <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.14em] text-coral @md:text-[10px]">{t.who}</p>
            </li>
          ))}
        </ul>
      </div>
    ),
  },
  {
    id: 'end',
    duration: 9000,
    caption: `Built by a teacher. Shaped by students. See the programs and choose the edition for your grade at ${SITE.siteUrl.replace('https://', '')}.`,
    render: () => (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <Sun aria-hidden="true" className="vg-pop h-9 w-9 text-mustard @md:h-14 @md:w-14" />
        <Title className="mt-2 text-2xl @md:text-4xl" delay={200}>Built by a teacher. Shaped by students.</Title>
        <p style={d(600)} className="vg-rise mt-2 max-w-[36ch] text-xs text-cocoa-soft @md:mt-3 @md:text-base">
          Choose the edition for your grade, then bring Brightside to your classroom, school or district this year.
        </p>
        <div style={d(1000)} className="vg-rise mt-4 flex flex-wrap justify-center gap-2 @md:mt-5">
          <ButtonLink href="/programs" size="md">See programs & pricing</ButtonLink>
          <ButtonLink href={SITE.hubUrl} external variant="ghost" size="md">Visit the live hub</ButtonLink>
        </div>
      </div>
    ),
  },
];

const TOTAL_MS = SCENES.reduce((n, s) => n + s.duration, 0);

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function Explainer({ className }: { className?: string }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [ended, setEnded] = useState(false);
  const [voice, setVoice] = useState(false);
  // How far into the current scene we are when paused, so resuming continues
  // rather than restarting (the progress bar is keyed on `run` to re-sync).
  const elapsedRef = useRef(0);
  const startedRef = useRef(0);
  // Set when a scene change is pending, so the old timer's cleanup does not
  // record the old scene's elapsed time as the new scene's.
  const freshRef = useRef(false);
  const [run, setRun] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  // The current index as a ref, so quick repeated clicks never read a stale one.
  const indexRef = useRef(0);
  indexRef.current = index;
  const scene = SCENES[index];
  const speechOk = useMemo(canSpeak, []);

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
    const remaining = Math.max(0, scene.duration - elapsedRef.current);
    const t = window.setTimeout(() => {
      if (indexRef.current < SCENES.length - 1) goTo(indexRef.current + 1);
      else {
        setPlaying(false);
        setEnded(true);
        elapsedRef.current = scene.duration;
      }
    }, remaining);
    return () => {
      window.clearTimeout(t);
      if (freshRef.current) elapsedRef.current = 0;
      else elapsedRef.current = Math.min(scene.duration, Date.now() - startedRef.current);
    };
  }, [playing, index, run, scene.duration, goTo]);

  // Narration: the browser reads the caption when the scene starts (or resumes).
  useEffect(() => {
    if (!speechOk) return;
    window.speechSynthesis.cancel();
    if (!voice || !playing) return;
    const u = new SpeechSynthesisUtterance(scene.caption);
    u.lang = 'en-US';
    u.rate = 1;
    window.speechSynthesis.speak(u);
    return () => window.speechSynthesis.cancel();
  }, [voice, playing, index, run, scene.caption, speechOk]);

  // Pause when the player scrolls out of view, resume when it comes back.
  const pausedByScroll = useRef(false);
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => {
      // A callback before layout (zero-height rect) says nothing about visibility.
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

  const minutes = Math.round(TOTAL_MS / 1000 / 60 * 10) / 10;

  return (
    <div
      ref={rootRef}
      className={clsx('@container w-full', className)}
      role="region"
      aria-label="What is The Brightside Wellness Project? An animated explainer"
      aria-roledescription="video"
      tabIndex={0}
      onKeyDown={onKey}
    >
      <div className={clsx('overflow-hidden rounded-2xl border border-cocoa/10 bg-cream-deep/60 shadow-soft', !playing && 'vg-paused')}>
        {/* Stage */}
        <div className="relative aspect-video w-full bg-[radial-gradient(ellipse_at_top_left,_#fbe3db_0%,_transparent_55%),radial-gradient(ellipse_at_bottom_right,_#e3e9dd_0%,_transparent_55%)] bg-cream">
          <div key={`${scene.id}-${run}`} className="absolute inset-0 px-4 py-3 @md:px-7 @md:py-5" aria-live="off">
            {scene.render()}
          </div>
          {!playing && !ended && (
            <button
              type="button"
              onClick={toggle}
              className="absolute inset-0 grid place-items-center bg-cocoa/10 backdrop-blur-[1px] transition hover:bg-cocoa/15"
              aria-label="Play"
            >
              <span className="grid h-14 w-14 place-items-center rounded-full bg-coral text-white shadow-soft @md:h-16 @md:w-16">
                <Play className="ml-1 h-7 w-7" fill="currentColor" />
              </span>
            </button>
          )}
          {ended && (
            <button
              type="button"
              onClick={() => goTo(0)}
              className="absolute right-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-cocoa/85 px-3 py-1.5 font-display text-xs font-semibold text-cream backdrop-blur transition hover:bg-cocoa @md:right-3 @md:top-3 @md:text-sm"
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
                  style={{ animationDuration: `${s.duration}ms`, animationDelay: `-${elapsedRef.current}ms` }}
                />
              ) : null}
            </button>
          ))}
        </div>

        {/* Caption and controls */}
        <div className="flex items-start gap-2 px-2 pb-2 pt-1.5 @md:gap-3 @md:px-3 @md:pb-3">
          <div className="flex shrink-0 items-center gap-0.5">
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
          <p className="min-w-0 flex-1 self-center text-[11px] leading-snug text-cocoa-soft @md:text-[13px]" aria-live="polite">
            <span className="sr-only">Scene {index + 1} of {SCENES.length}. </span>
            {scene.caption}
          </p>
          {speechOk && (
            <button
              type="button"
              onClick={() => setVoice((v) => !v)}
              aria-pressed={voice}
              className={clsx('shrink-0 self-center rounded-lg p-1.5 transition', voice ? 'bg-mustard-soft text-cocoa' : 'text-cocoa-soft hover:bg-cocoa/10')}
              aria-label={voice ? 'Turn narration off' : 'Turn narration on (read aloud by your browser)'}
              title={voice ? 'Narration on' : 'Read the captions aloud'}
            >
              {voice ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
      <p className="mt-2 text-center text-[11px] text-cocoa-soft @md:text-xs">
        About {minutes} minutes · {SCENES.length} scenes · captions included
      </p>
    </div>
  );
}
