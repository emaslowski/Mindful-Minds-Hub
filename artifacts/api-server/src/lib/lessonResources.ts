/**
 * Lesson printables library: naming rules shared by the teacher route and its tests.
 *
 * Files live in Google Cloud Storage under
 *   <PRIVATE_OBJECT_DIR>/lesson-resources/<folder>/<filename>
 * where <folder> has three segments:
 *   grade-G/unit-N/unit        whole-unit files (full decks, the unit's Teacher's Manual)
 *   grade-G/unit-N/lesson-00   the unit's introduction lesson
 *   grade-G/unit-N/lesson-01 … lesson-13
 *   grade-G/program/manual     the four-unit Teacher's Manual for that grade
 * for G in 3–6 and N in 1–4. Each lesson holds its slides, workbook pages and
 * printables as editable PowerPoint files and as PDFs.
 * Nothing is stored in the database: the folder is the place and the file name
 * is the title, so a file can be added, replaced or removed straight in the
 * bucket without a deploy.
 */

export const GRADES: readonly number[] = [3, 4, 5, 6];
export const PROGRAM_FOLDER = 'program';
export const PROGRAM_SECTION = 'manual';
export const UNIT_FOLDER = 'unit';
export const MAX_FILE_BYTES = 200 * 1024 * 1024;

export interface UnitInfo {
  n: number;
  title: string;
  /** Index 0 is the introduction lesson; 1–13 are the numbered lessons. */
  lessons: readonly string[];
}

export const UNITS: readonly UnitInfo[] = [
  {
    n: 1,
    title: 'Digital Citizens',
    lessons: [
      'Welcome to The Brightside Wellness Project',
      'Website Detectives',
      'A Place for Every Kind of Day',
      'What Makes an Online Community Safe and Welcoming?',
      'Being a Digital Citizen: Your Digital Footprint',
      'Student Voice, Leadership, and Team Roles',
      'Listening to Our School Community',
      'Why a Survey?',
      'Research Before We Create',
      'Our Website is LIVE!',
      'Scripting a Podcast Together',
      'Podcast Rehearsal and Revision',
      'What is AI? Code Your First Website Feature',
      'Keep Building: Spiral Review',
    ],
  },
  {
    n: 2,
    title: 'Mindful Minds',
    lessons: [
      'Meet Your Mind',
      'Name It to Tame It',
      'Your Brain on a Hard Day',
      'Breathe, Ground, Reset',
      'Check In: What Is the Data Saying?',
      'Worries: Big, Small and Not Mine',
      'Sleep, Screens and Your Day',
      'The Attention Economy',
      'Journaling for a Better Day',
      'Move to Feel Better',
      'Script a Calm Audio',
      'Record, Review, Release',
      'Asking for Help: Trusted Adults',
      'Keep Growing: Spiral Review',
    ],
  },
  {
    n: 3,
    title: 'Kind by Design',
    lessons: [
      'Kindness Is a Design Choice',
      'Walk in Their Shoes: Empathy Interviews',
      'Many Kinds of Brains and Bodies',
      'Words on a Screen',
      'Bystander to Upstander',
      'Conflict Online: Pause, Repair, Reconnect',
      'Kind Comments, Real Comments',
      'Design the Kindness Challenge',
      'Making Together: The Craft Corner',
      'Storyboard an Upstander Video',
      'Film, Edit, Caption',
      'Plan a Brightside Event',
      'Measure the Kindness',
      'Keep Caring: Spiral Review',
    ],
  },
  {
    n: 4,
    title: 'Creator Studio',
    lessons: [
      'Lights, Mic, Website',
      'True or Trick? Fact-Checking Online',
      'Ads, Sponsors and Persuasion',
      'Credit Where It Is Due',
      'Pitch the Season',
      'Interview Like a Journalist',
      'Data Stories',
      'Script and Storyboard',
      'Record Day',
      'Edit Like a Pro',
      'Captions, Transcripts and Alt Text',
      'Code It: A Smarter Feature',
      'Showcase Night',
      'Pass the Torch: Spiral Review and Handoff',
    ],
  },
];

const CONTENT_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  zip: 'application/zip',
};

export function gradeFolder(grade: number): string {
  return `grade-${grade}`;
}

export function unitFolder(unit: number): string {
  return `unit-${unit}`;
}

export function lessonFolder(n: number): string {
  return `lesson-${String(n).padStart(2, '0')}`;
}

/** The sections of one unit, in display order: the whole-unit files, then the introduction and lessons 1–13. */
export function unitSections(grade: number, unit: number): string[] {
  const u = UNITS.find((x) => x.n === unit);
  if (!u) return [];
  const base = `${gradeFolder(grade)}/${unitFolder(unit)}`;
  return [`${base}/${UNIT_FOLDER}`, ...u.lessons.map((_, i) => `${base}/${lessonFolder(i)}`)];
}

export function programSection(grade: number): string {
  return `${gradeFolder(grade)}/${PROGRAM_FOLDER}/${PROGRAM_SECTION}`;
}

/** Every folder the library knows, in display order. */
export const FOLDERS: readonly string[] = GRADES.flatMap((g) => [programSection(g), ...UNITS.flatMap((u) => unitSections(g, u.n))]);

export interface ParsedFolder {
  grade: number;
  unit: number | null;
  section: string;
}

/** `grade-5/unit-3/lesson-02` → { grade: 5, unit: 3, section: 'lesson-02' }; null for anything the library does not know. */
export function parseFolder(value: unknown): ParsedFolder | null {
  if (typeof value !== 'string' || !FOLDERS.includes(value)) return null;
  const [g, u, section] = value.split('/');
  return { grade: Number(g.slice('grade-'.length)), unit: u === PROGRAM_FOLDER ? null : Number(u.slice('unit-'.length)), section };
}

/** Grades a school may see: "3,5" → [3, 5]; anything empty or unknown → every grade (a district). */
export function parseGrades(raw: unknown): number[] {
  const parts = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(/[\s,]+/) : typeof raw === 'number' ? [raw] : [];
  const grades = Array.from(new Set(parts.map((p) => Number(p)).filter((g) => GRADES.includes(g)))).sort();
  return grades.length ? grades : [...GRADES];
}

/** A display-friendly file name that is safe as a single object path segment. */
export function parseFilename(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const name = value.replace(/\s+/g, ' ').trim();
  if (name.length < 5 || name.length > 120) return null;
  if (/[\\/\x00-\x1f\x7f]/.test(name) || name.includes('..') || name.startsWith('.')) return null;
  const ext = name.slice(name.lastIndexOf('.') + 1).toLowerCase();
  if (!name.includes('.') || !(ext in CONTENT_TYPES)) return null;
  return name;
}

export function contentTypeFor(filename: string): string {
  const ext = filename.slice(filename.lastIndexOf('.') + 1).toLowerCase();
  return CONTENT_TYPES[ext] ?? 'application/octet-stream';
}

export function gradeTitle(grade: number): string {
  return `Grade ${grade}`;
}

export function unitTitle(unit: number): string {
  const u = UNITS.find((x) => x.n === unit);
  return u ? `Unit ${unit}: ${u.title}` : `Unit ${unit}`;
}

export function folderTitle(folder: string): string {
  const parsed = parseFolder(folder);
  if (!parsed) return folder;
  if (parsed.unit === null) return 'Whole program';
  if (parsed.section === UNIT_FOLDER) return 'Whole unit';
  const n = Number(parsed.section.slice('lesson-'.length));
  const u = UNITS.find((x) => x.n === parsed.unit);
  const title = u?.lessons[n] ?? '';
  return n === 0 ? `Introduction: ${title}` : `Lesson ${parsed.unit}.${n}: ${title}`;
}
