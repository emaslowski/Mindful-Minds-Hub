import clsx from 'clsx';
import { BookMarked, GraduationCap, ListChecks } from 'lucide-react';

import { ButtonLink, Check } from './ui';
import { GRADE_EDITIONS, PROGRAM, type Grade, type GradeEdition } from '@/config';

const TINTS: Record<Grade, string> = {
  3: 'bg-sage-soft',
  4: 'bg-mustard-soft',
  5: 'bg-peach-soft',
  6: 'bg-cream-deep',
};

/**
 * Four cards, one per grade edition, each linking to the programs page with
 * that grade selected. Shown on the home page.
 */
export function GradeCards() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {GRADE_EDITIONS.map((g) => (
        <article key={g.grade} className="flex flex-col rounded-2xl border border-cocoa/10 bg-paper p-6 shadow-card">
          <span className={clsx('grid h-14 w-14 place-items-center rounded-xl font-display text-2xl font-bold text-cocoa', TINTS[g.grade])}>
            {g.grade}
          </span>
          <h3 className="mt-4 font-display text-2xl font-bold text-cocoa">{g.name} Program</h3>
          <p className="mt-2 text-sm leading-relaxed text-cocoa-soft">{g.tagline}</p>
          <ul className="mt-4 space-y-1.5 text-sm text-cocoa">
            {g.standards.slice(0, 3).map((s) => (
              <li key={s} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mustard" aria-hidden="true" />
                {s}
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-5">
            <ButtonLink href={`/programs?grade=${g.grade}`} variant="dark" className="w-full">
              See the {g.name} program
            </ButtonLink>
          </div>
        </article>
      ))}
    </div>
  );
}

/** Tabs for choosing a grade edition on the programs page. */
export function GradeTabs({ value, onChange, className }: { value: Grade; onChange: (g: Grade) => void; className?: string }) {
  return (
    <div role="tablist" aria-label="Grade edition" className={clsx('inline-flex flex-wrap justify-center gap-2 rounded-2xl border border-cocoa/10 bg-paper p-2 shadow-card', className)}>
      {GRADE_EDITIONS.map((g) => {
        const selected = g.grade === value;
        return (
          <button
            key={g.grade}
            type="button"
            role="tab"
            aria-selected={selected}
            id={`grade-tab-${g.grade}`}
            aria-controls="grade-panel"
            onClick={() => onChange(g.grade)}
            className={clsx(
              'rounded-xl px-5 py-2.5 font-display text-base font-semibold transition sm:px-7',
              selected ? 'bg-cocoa text-cream shadow-sm' : 'text-cocoa-soft hover:bg-cream hover:text-cocoa',
            )}
          >
            {g.name}
          </button>
        );
      })}
    </div>
  );
}

/** What one grade edition contains: standards and the teaching notes for that grade. */
export function GradePanel({ edition }: { edition: GradeEdition }) {
  return (
    <div id="grade-panel" role="tabpanel" aria-labelledby={`grade-tab-${edition.grade}`} className="rounded-2xl border border-cocoa/10 bg-paper p-7 shadow-card sm:p-10">
      <div className="flex flex-wrap items-start gap-5">
        <span className={clsx('grid h-16 w-16 shrink-0 place-items-center rounded-2xl font-display text-3xl font-bold text-cocoa', TINTS[edition.grade])}>
          {edition.grade}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-3xl font-bold text-cocoa">{edition.name} edition</h3>
          <p className="mt-2 text-lg text-cocoa-soft">{edition.tagline}</p>
        </div>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div>
          <h4 className="flex items-center gap-2 font-display text-lg font-semibold text-cocoa">
            <ListChecks className="h-5 w-5 text-coral" aria-hidden="true" />
            Standards cited in this edition
          </h4>
          <ul className="mt-3 space-y-2 text-[15px] text-cocoa">
            {edition.standards.map((s) => (
              <li key={s} className="flex gap-2.5">
                <Check className="mt-0.5" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="flex items-center gap-2 font-display text-lg font-semibold text-cocoa">
            <BookMarked className="h-5 w-5 text-coral" aria-hidden="true" />
            From the “Teaching this in {edition.name}” page
          </h4>
          <ul className="mt-3 space-y-2 text-[15px] text-cocoa">
            {edition.notes.map((n) => (
              <li key={n} className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mustard" aria-hidden="true" />
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-6 flex items-start gap-2 rounded-xl bg-cream px-4 py-3 text-sm text-cocoa-soft">
        <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-coral" aria-hidden="true" />
        Every edition follows the same four units and {PROGRAM.lessonCount} lessons. The manual, slides and workbooks carry the grade’s labels, its standards and these teaching notes.
      </p>
    </div>
  );
}
