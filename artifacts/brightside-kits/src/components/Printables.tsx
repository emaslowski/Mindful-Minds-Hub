import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { BookOpen, Download, ExternalLink, FileText, Layers, Package, Presentation, Printer } from 'lucide-react';

import { Eyebrow } from '@/components/ui';
import { SITE } from '@/config';

export interface PrintableFile {
  folder: string;
  name: string;
  size: number;
  contentType: string;
  updatedAt: string | null;
  url: string;
}

export interface PrintableSection {
  folder: string;
  title: string;
  files: PrintableFile[];
}

export interface PrintableUnit {
  unit: number;
  title: string;
  sections: PrintableSection[];
}

export interface PrintableGrade {
  grade: number;
  title: string;
  program: PrintableSection;
  units: PrintableUnit[];
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ext(file: PrintableFile): string {
  return file.name.slice(file.name.lastIndexOf('.') + 1).toUpperCase();
}

function FileIcon({ file }: { file: PrintableFile }) {
  const e = ext(file);
  if (e === 'PDF') return <FileText className="h-5 w-5 shrink-0 text-coral" aria-hidden="true" />;
  if (e === 'PPTX') return <Presentation className="h-5 w-5 shrink-0 text-mustard" aria-hidden="true" />;
  return <Package className="h-5 w-5 shrink-0 text-sage" aria-hidden="true" />;
}

function countFiles(grade: PrintableGrade): number {
  return grade.program.files.length + grade.units.reduce((n, u) => n + u.sections.reduce((m, s) => m + s.files.length, 0), 0);
}

function FileList({ files }: { files: PrintableFile[] }) {
  return (
    <ul className="divide-y divide-cocoa/10 border-t border-cocoa/10 px-5">
      {files.map((file) => (
        <li key={file.name} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <FileIcon file={file} />
            <div className="min-w-0">
              <p className="truncate font-semibold text-cocoa">{file.name}</p>
              <p className="text-xs text-cocoa-soft">
                {ext(file) === 'PPTX' ? 'PowerPoint' : ext(file)} · {formatBytes(file.size)}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={`${SITE.apiBaseUrl}${file.url}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-coral px-3 py-1.5 font-display text-sm font-semibold text-white hover:bg-coral/90"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" /> Open
            </a>
            <a
              href={`${SITE.apiBaseUrl}${file.url}?download=1`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cocoa/20 px-3 py-1.5 font-display text-sm font-semibold text-cocoa hover:border-coral hover:text-coral"
            >
              <Download className="h-4 w-4" aria-hidden="true" /> Download
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}

function SectionDetails({ section, open, icon }: { section: PrintableSection; open?: boolean; icon: 'unit' | 'lesson' | 'program' }) {
  const Icon = icon === 'lesson' ? BookOpen : icon === 'program' ? Layers : Package;
  return (
    <details open={open} className="group rounded-xl border border-cocoa/10 bg-cream">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3 font-display text-base font-semibold text-cocoa marker:content-none">
        <Icon className="h-5 w-5 shrink-0 text-coral" aria-hidden="true" />
        <span className="flex-1">{section.title}</span>
        <span className="text-sm font-sans font-normal text-cocoa-soft">
          {section.files.length} file{section.files.length === 1 ? '' : 's'}
        </span>
        <span className="text-cocoa-soft transition group-open:rotate-90" aria-hidden="true">›</span>
      </summary>
      <FileList files={section.files} />
    </details>
  );
}

/**
 * The lesson printables library, shown on the school login page once a school's
 * access code has been accepted. The hub API lists the files and streams them;
 * every link carries the school code, so only schools with a program can open them.
 * A school sees the grade editions it bought; a district sees all four.
 */
export function Printables({ code }: { code: string }) {
  const [grades, setGrades] = useState<PrintableGrade[] | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setGrades(null);
    setError(null);
    fetch(`${SITE.apiBaseUrl}/api/kits/schools/${encodeURIComponent(code)}/resources`)
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as { grades?: PrintableGrade[]; error?: string };
        if (!res.ok || !data.grades) throw new Error(data.error ?? 'The printables could not be loaded.');
        if (!cancelled) {
          setGrades(data.grades);
          setSelected((cur) => (cur !== null && data.grades!.some((g) => g.grade === cur) ? cur : data.grades![0]?.grade ?? null));
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'The printables could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, [code]);

  const total = grades?.reduce((n, g) => n + countFiles(g), 0) ?? 0;
  const grade = grades?.find((g) => g.grade === selected) ?? grades?.[0] ?? null;

  return (
    <section id="printables" className="mt-10 rounded-2xl border border-cocoa/10 bg-paper p-7 shadow-card" aria-labelledby="printables-heading">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <Eyebrow tone="sage">Lesson printables</Eyebrow>
          <h2 id="printables-heading" className="mt-2 font-display text-2xl font-bold text-cocoa">Printables for every lesson of every unit</h2>
          <p className="mt-2 max-w-2xl text-cocoa-soft">
            Lesson slides, student workbook pages and teacher printables for all four units, in the edition for your grade,
            each as an editable PowerPoint file and as a PDF.{' '}
            <strong className="font-semibold text-cocoa">Open</strong> shows a file in a new tab;{' '}
            <strong className="font-semibold text-cocoa">Download</strong> saves a copy you can edit or print.
            The complete decks and each unit’s Teacher’s Manual are under Whole unit; the four-unit manual is under Whole program.
          </p>
        </div>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-sage-soft text-sage">
          <Printer className="h-6 w-6" aria-hidden="true" />
        </span>
      </div>

      {error ? (
        <p role="alert" className="mt-6 text-sm font-semibold text-coral">{error}</p>
      ) : !grades ? (
        <p className="mt-6 text-sm text-cocoa-soft">Loading printables…</p>
      ) : total === 0 || !grade ? (
        <p className="mt-6 text-sm text-cocoa-soft">No printables have been posted yet. Check back soon.</p>
      ) : (
        <>
          {grades.length > 1 && (
            <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Grade edition">
              {grades.map((g) => (
                <button
                  key={g.grade}
                  type="button"
                  role="tab"
                  aria-selected={g.grade === grade.grade}
                  onClick={() => setSelected(g.grade)}
                  className={clsx(
                    'rounded-full border px-4 py-1.5 font-display text-sm font-semibold transition',
                    g.grade === grade.grade ? 'border-coral bg-coral text-white' : 'border-cocoa/20 bg-cream text-cocoa hover:border-coral hover:text-coral',
                  )}
                >
                  {g.title}
                </button>
              ))}
            </div>
          )}
          <div className="mt-5 space-y-3">
            {grade.program.files.length > 0 && <SectionDetails section={grade.program} icon="program" />}
            {grade.units
              .filter((u) => u.sections.some((s) => s.files.length > 0))
              .map((unit, i) => (
                <details key={unit.unit} open={i === 0} className="group/unit rounded-xl border border-cocoa/10 bg-paper">
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3.5 font-display text-lg font-semibold text-cocoa marker:content-none">
                    <Layers className="h-5 w-5 shrink-0 text-coral" aria-hidden="true" />
                    <span className="flex-1">{unit.title}</span>
                    <span className="text-sm font-sans font-normal text-cocoa-soft">
                      {unit.sections.reduce((n, s) => n + s.files.length, 0)} files
                    </span>
                    <span className="text-cocoa-soft transition group-open/unit:rotate-90" aria-hidden="true">›</span>
                  </summary>
                  <div className="space-y-2 border-t border-cocoa/10 p-3">
                    {unit.sections
                      .filter((s) => s.files.length > 0)
                      .map((section, j) => (
                        <SectionDetails key={section.folder} section={section} open={j === 0 && i === 0} icon={section.folder.endsWith('/unit') ? 'unit' : 'lesson'} />
                      ))}
                  </div>
                </details>
              ))}
          </div>
        </>
      )}
    </section>
  );
}
