import clsx from 'clsx';
import { Sparkles } from 'lucide-react';

import { PROGRAM, UNITS } from '@/config';

const TINTS = ['bg-sage-soft', 'bg-mustard-soft', 'bg-peach-soft', 'bg-cream-deep'];
const WEEKS_PER_UNIT = PROGRAM.weeks / PROGRAM.unitCount;

/**
 * The four units of the year. `detailed` lists every core lesson; the compact
 * version shows the blurb and the unit's final product.
 */
export function YearAtAGlance({ detailed = false }: { detailed?: boolean }) {
  return (
    <ol className="grid gap-5 md:grid-cols-2" aria-label="The four units of the year">
      {UNITS.map((u, i) => {
        const firstWeek = i * WEEKS_PER_UNIT + 1;
        const lastWeek = (i + 1) * WEEKS_PER_UNIT;
        return (
          <li key={u.n} className="flex flex-col rounded-2xl border border-cocoa/10 bg-paper p-6 shadow-card sm:p-7">
            <div className="flex items-start gap-4">
              <span className={clsx('grid h-12 w-12 shrink-0 place-items-center rounded-xl font-display text-xl font-bold text-cocoa', TINTS[i])}>
                {u.n}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-xs font-bold uppercase tracking-[0.16em] text-coral">
                  Unit {u.n} · Weeks {firstWeek}–{lastWeek} · {PROGRAM.lessonsPerUnit} lessons
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-cocoa">{u.title}</h3>
                <p className="text-cocoa-soft">{u.subtitle}</p>
              </div>
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-cocoa-soft">{u.blurb}</p>
            {detailed && (
              <ol className="mt-4 grid gap-x-6 gap-y-1 text-sm text-cocoa sm:grid-cols-2" aria-label={`Unit ${u.n} core lessons`}>
                {u.lessons.map((title, j) => (
                  <li key={title} className="flex gap-2">
                    <span className="w-8 shrink-0 font-semibold text-cocoa-soft">{u.n}.{j + 1}</span>
                    <span>{title}</span>
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-cream px-4 py-3 text-sm text-cocoa">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-mustard" aria-hidden="true" />
              <span>
                <span className="font-semibold">By the end:</span> {u.product}.
              </span>
            </p>
          </li>
        );
      })}
    </ol>
  );
}
