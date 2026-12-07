/**
 * Editable site content.
 *
 * Text and lists on the main site that used to be hardcoded in the React
 * pages live here as *defaults*. Teachers (and the Site Assistant) can
 * override any entry; overrides are stored in the `site_content` table and
 * served by GET /api/public/site-content. The page shows the override when
 * one exists and the default otherwise, so a reset is always possible.
 *
 * Every entry's value must keep the same shape as its default (same keys,
 * same types; arrays may change length). `validateSiteContent` enforces it.
 *
 * Shared by the main site (reads), the API server (validation, journal
 * prompts) and the Site Assistant (tool descriptions).
 */

export interface SiteContentEntry<T = unknown> {
  /** Short human label, e.g. "Homepage headline". */
  label: string;
  /** Where it shows and what each field means. Read by teachers and the assistant. */
  description: string;
  /** Site page the content appears on, e.g. "Home". */
  page: string;
  default: T;
  /** Extra rules beyond the shape (allowed words, unique ids…). Returns a problem, or null. */
  check?: (value: T) => string | null;
}

function entry<T>(e: SiteContentEntry<T>): SiteContentEntry<T> { return e; }

// ── Layout and look ─────────────────────────────────────────────────────────
export const SITE_THEMES = ['sunrise', 'ocean', 'meadow', 'berry', 'sunset', 'slate'] as const;
export const SITE_CORNERS = ['rounded', 'soft', 'square'] as const;
export const SITE_HEADING_FONTS = ['classic', 'friendly', 'playful'] as const;
export const HERO_ALIGNS = ['center', 'left'] as const;
export const HOME_SECTION_IDS = ['hero', 'photo', 'banner', 'updates', 'centers', 'crafts', 'creators', 'process', 'more'] as const;
export type SiteTheme = (typeof SITE_THEMES)[number];
export type HomeSectionId = (typeof HOME_SECTION_IDS)[number];

export interface SiteLayout {
  theme: string;
  corners: string;
  headingFont: string;
  /** Where the homepage headline block sits: centered on the page or on the left. */
  heroAlign: string;
  homeSections: { id: string; show: boolean }[];
  nav: { href: string; label: string; show: boolean }[];
  headerButtons: { checkIn: boolean; review: boolean; studio: boolean };
  footer: { tagline: string; note: string; showLandscape: boolean };
}

export const DEFAULT_SITE_LAYOUT: SiteLayout = {
  theme: 'sunrise',
  corners: 'rounded',
  headingFont: 'classic',
  heroAlign: 'left',
  homeSections: HOME_SECTION_IDS.map((id) => ({ id, show: true })),
  nav: [
    { href: '/', label: 'Home', show: true },
    { href: '/events', label: 'Events', show: true },
    { href: '/contact', label: 'Contact Us', show: true },
  ],
  headerButtons: { checkIn: true, review: true, studio: true },
  footer: { tagline: 'Learn. Create. Connect. Belong.', note: 'Same students. Brighter days.', showLandscape: true },
};

function checkSiteLayout(v: SiteLayout): string | null {
  if (!(SITE_THEMES as readonly string[]).includes(v.theme)) return `theme must be one of ${SITE_THEMES.join(', ')}`;
  if (!(SITE_CORNERS as readonly string[]).includes(v.corners)) return `corners must be one of ${SITE_CORNERS.join(', ')}`;
  if (!(SITE_HEADING_FONTS as readonly string[]).includes(v.headingFont)) return `headingFont must be one of ${SITE_HEADING_FONTS.join(', ')}`;
  if (!(HERO_ALIGNS as readonly string[]).includes(v.heroAlign)) return `heroAlign must be one of ${HERO_ALIGNS.join(', ')}`;
  const ids = v.homeSections.map((s) => s.id);
  for (const id of ids) if (!(HOME_SECTION_IDS as readonly string[]).includes(id)) return `unknown homepage section "${id}"; use ${HOME_SECTION_IDS.join(', ')}`;
  if (new Set(ids).size !== ids.length) return 'each homepage section may appear once';
  if (!v.homeSections.some((s) => s.id === 'centers' && s.show)) return 'the centers section (the tiles) must stay shown';
  for (const link of v.nav) {
    if (!link.href.startsWith('/') || /\s/.test(link.href)) return `nav href "${link.href}" must be a path on this site, like /events`;
    if (!link.label.trim() || link.label.length > 30) return 'every nav label needs 1 to 30 characters';
  }
  if (v.nav.length > 10) return 'keep the header to 10 links or fewer';
  if (v.footer.tagline.length > 80 || v.footer.note.length > 80) return 'footer lines must be 80 characters or fewer';
  return null;
}

export const SITE_CONTENT = {
  'home.hero': entry({
    label: 'Homepage headline and intro',
    page: 'Home',
    description: 'The top of the homepage: the big headline, the paragraph under it, the "Explore" button label, the purpose sentence below the button, and the two lines of the banner under the hero (tagline shown in large serif text, and the smaller mission sentence).',
    default: {
      headline: 'A brighter school starts with us.',
      intro: 'A student-created community hub to learn, create, connect, and feel a sense of belonging.',
      exploreButton: 'Explore the Centers',
      purpose: 'The Brightside Project is about connection and a sense of belonging with peers. Games are just one activity here—not the main focus of this website.',
      bannerTagline: 'Created by students. Connected by kindness.',
      bannerMission: 'Students practice research, digital citizenship, collaboration, and creative communication while making useful content for our school community.',
      centersTitle: 'Find your bright spot',
      creatorsTitle: 'Behind every bright idea is a student creator',
      processTitle: 'How we create',
    },
  }),
  'home.centers': entry({
    label: 'Homepage center tiles',
    page: 'Home',
    description: 'The grid of tiles on the homepage. Each tile has a title, a one-line description, the page it links to (href, a path on this site like /connect), and an image: a file name from the site\'s tile set (tile-1.jpg … tile-13.jpg) or the address of a photo uploaded through the Site Assistant (starts with /api/site-images/). Reorder, reword, add or remove tiles.',
    default: [
      { title: 'Student Stories & Blogs', description: 'Ideas, encouragement, and student voices.', href: '/connect', image: 'tile-1.jpg' },
      { title: 'Podcasts & Videos', description: 'Listen, watch, and learn from peers.', href: '/listen/podcast', image: 'tile-2.jpg' },
      { title: 'Art & Drawing Studio', description: 'Create art and follow drawing tutorials.', href: '/create', image: 'tile-3.jpg' },
      { title: 'Craft Corner', description: 'Hands-on crafts picked by your teachers, with steps to follow.', href: '/crafts', image: 'tile-3.jpg' },
      { title: 'Games & Challenges', description: 'Try quizzes, activities, and fun challenges.', href: '/games', image: 'tile-4.jpg' },
      { title: 'Plants & Gardening', description: 'Grow plants, learn gardening tips, and explore student projects.', href: '/gardening', image: 'tile-5.jpg' },
      { title: 'Journaling Center', description: 'Reflect with private writing prompts.', href: '/grow/journal', image: 'tile-6.jpg' },
      { title: 'Movement & Sports', description: 'Stretch, move, and learn new skills.', href: '/move', image: 'tile-7.jpg' },
      { title: 'Music & Mindful Moments', description: 'Find sounds and guided pauses.', href: '/listen', image: 'tile-8.jpg' },
      { title: 'Cooking & Healthy Recipes', description: 'Discover recipes and kitchen creativity.', href: '/create/cooking', image: 'tile-9.jpg' },
      { title: 'Language Corner', description: 'Play Spanish vocabulary and ASL handshape games.', href: '/language-corner', image: 'tile-10.jpg' },
      { title: 'Friendship & Belonging', description: 'Practice kindness, teamwork, and inclusion.', href: '/connect', image: 'tile-11.jpg' },
      { title: 'School & Community Events', description: 'Discover events, clubs, and activities.', href: '/events', image: 'tile-12.jpg' },
      { title: 'Groups & Connections', description: 'Find teacher-approved ways to join in.', href: '/connect', image: 'tile-13.jpg' },
      { title: 'ASMR', description: 'Listen to gentle, teacher-approved sounds created by students.', href: '/listen/asmr', image: 'tile-8.jpg' },
    ],
  }),
  'home.photo': entry({
    label: 'Homepage photo',
    page: 'Home',
    description: 'An optional picture on the homepage: a photo or the school logo. url is the address of a picture uploaded through the Site Assistant (attach it in the chat; it starts with /api/site-images/). placement is "beside" (to the right of the big headline, good for a logo or crest) or "under" (a wide photo under the headline, good for a landscape). caption is a short line under the picture, or empty. Leave url empty to show no picture.',
    default: { url: '', caption: '', placement: 'under' },
    check: (v) => (['under', 'beside'].includes(v.placement) ? null : 'placement must be "under" or "beside"'),
  }),
  'site.logo': entry({
    label: 'Site logo (top-left corner of every page)',
    page: 'Every page',
    description: 'The logo picture next to the site name in the header. url is the address of a picture uploaded through the Site Assistant (attach it in the chat and ask for it to become the logo; it starts with /api/site-images/), or empty to show the default sun icon. alt is a few words describing the picture for screen readers.',
    default: { url: '', alt: '' },
  }),
  'site.layout': entry({
    label: 'Layout and look of the whole site',
    page: 'Every page',
    description: 'How the site is arranged and coloured. theme: the colour scheme, one of sunrise (warm terracotta, the default), ocean (blues and teal), meadow (greens), berry (plum and rose), sunset (coral and amber) or slate (calm blue-grey). corners: rounded, soft or square. headingFont: classic (elegant serif), friendly (rounded) or playful (handwritten). heroAlign: left (the words on the left with the round Explore button on the right, the default) or center (everything stacked and centered). homeSections: the homepage sections in the order they appear, each {id, show}; ids are hero (headline), photo (the homepage photo), banner (tagline strip), updates (latest updates), centers (the tiles; must stay shown), crafts (Craft Corner), creators (student creator roles), process (how we create), more (the two "more ways to belong" cards). nav: the header links in order, each {href, label, show}; href is a path on this site such as /events, /learn, /move, /grow, /create, /connect, /listen, /crafts, /contact or /s/<slug> for a custom section. headerButtons: which quick buttons show in the header (checkIn, review, studio). footer: tagline (the line under the site name), note (the handwritten line on the right) and showLandscape (the hills picture).',
    default: DEFAULT_SITE_LAYOUT,
    check: checkSiteLayout,
  }),
  'home.creatorRoles': entry({
    label: 'Homepage "who creates" roles',
    page: 'Home',
    description: 'The list of student roles shown on the homepage (Writers, Researchers, …).',
    default: ['Writers', 'Researchers', 'Artists', 'Podcasters', 'Video Creators', 'Designers', 'Community Reporters'],
  }),
  'home.processSteps': entry({
    label: 'Homepage "how it works" steps',
    page: 'Home',
    description: 'The steps shown on the homepage, in order. Each has a title and an image file name from the step set (step-1.jpg … step-7.jpg).',
    default: [
      { title: 'Listen to student ideas', image: 'step-1.jpg' },
      { title: 'Research', image: 'step-2.jpg' },
      { title: 'Create', image: 'step-3.jpg' },
      { title: 'Collaborate', image: 'step-4.jpg' },
      { title: 'Revise', image: 'step-5.jpg' },
      { title: 'Teacher review', image: 'step-6.jpg' },
      { title: 'Share', image: 'step-7.jpg' },
    ],
  }),
  'kits.schools': entry({
    label: 'Kit schools (school login on the kits site)',
    page: 'Kits site → School login',
    description: 'Schools and districts that bought a learning kit. Each has a name, the access code printed in their welcome email (letters, numbers and dashes; not case-sensitive), the URL of their hub (the student site; the teacher sign-in is that URL plus /studio/), an optional note shown to them after signing in, and optional grades (for example "3,5") that limit which grade editions the school sees in the printables library; leave grades empty for a district, which sees all four. On the kits site, a school types its code on the School login page to get its links. Add an entry when a kit is sold; remove the demo entry when you no longer need it.',
    default: [
      { name: 'Demo School', code: 'BRIGHT-DEMO', grades: '', hubUrl: 'https://thebrightsidehub-480156548115.us-east1.run.app', note: 'This is the demo hub. Your school gets its own address when your kit is set up.' },
    ],
  }),
  'site.rules': entry({
    label: 'Website Rules (first-visit agreement)',
    page: 'Every page, first visit',
    description: 'The rules every first-time visitor must read and accept before entering the site, one rule per list item. The list starts EMPTY on a new hub so no dialog shows; after Lesson 3 the class writes its Community Promise and the teacher publishes it here. Change the list and every visitor is asked to accept again. Clear the list to turn the dialog off.',
    default: [] as string[],
  }),
  'journal.dailyPrompts': entry({
    label: 'Daily journal prompts',
    page: 'Grow → Journal',
    description: 'The pool of prompts shown one per day in the Journaling Center. The prompt for a day is chosen by the day of the year, cycling through the list, so any number of prompts works.',
    default: [
      'What is something that made you smile today? Why?',
      'Describe a challenge you faced recently. How did you handle it?',
      'What is one thing you are proud of about yourself?',
      'If you could change one thing about your day, what would it be?',
      'Write about someone who made a positive difference in your life.',
      'What does a perfect day look like for you? Describe it.',
      'What are three things you want to accomplish this week?',
    ],
  }),
} as const satisfies Record<string, SiteContentEntry>;

export type SiteContentKey = keyof typeof SITE_CONTENT;
export type SiteContentValue<K extends SiteContentKey> = (typeof SITE_CONTENT)[K]['default'];
export type SiteContentValues = { [K in SiteContentKey]?: SiteContentValue<K> };

export const SITE_CONTENT_KEYS = Object.keys(SITE_CONTENT) as SiteContentKey[];

export function isSiteContentKey(key: string): key is SiteContentKey {
  return Object.prototype.hasOwnProperty.call(SITE_CONTENT, key);
}

/**
 * Checks that `value` has the same shape as the entry's default. Returns an
 * error message, or null when the value is acceptable.
 */
export function validateSiteContent(key: SiteContentKey, value: unknown): string | null {
  const shape = matchShape(SITE_CONTENT[key].default, value, key);
  if (shape) return shape;
  const check = (SITE_CONTENT[key] as SiteContentEntry).check;
  return check ? check(value) : null;
}

/**
 * A partial update of an object-shaped entry: the given top-level fields
 * replace the current ones (lists are replaced whole). Returns the merged
 * value, or a problem message when the entry is not an object or the result
 * does not validate.
 */
export function mergeSiteContent(key: SiteContentKey, current: unknown, patch: unknown): { value: unknown; problem: string | null } {
  const template = SITE_CONTENT[key].default;
  if (Array.isArray(template) || typeof template !== 'object' || template === null) return { value: current, problem: `${key} cannot be partially updated; send the whole value` };
  if (typeof patch !== 'object' || patch === null || Array.isArray(patch)) return { value: current, problem: 'send an object with the fields to change' };
  // A value saved before a field was added gets that field's default, so older hubs keep working.
  const base = { ...(template as Record<string, unknown>), ...((typeof current === 'object' && current !== null && !Array.isArray(current) ? current : {}) as Record<string, unknown>) };
  const value: Record<string, unknown> = { ...base };
  for (const [field, incoming] of Object.entries(patch as Record<string, unknown>)) {
    if (!(field in (template as Record<string, unknown>))) return { value: current, problem: `${key} has no field "${field}"` };
    const tmpl = (template as Record<string, unknown>)[field];
    const cur = base[field];
    // A nested object (headerButtons, footer) merges too; anything else is replaced.
    value[field] = tmpl && typeof tmpl === 'object' && !Array.isArray(tmpl) && incoming && typeof incoming === 'object' && !Array.isArray(incoming)
      ? { ...(cur as Record<string, unknown>), ...(incoming as Record<string, unknown>) }
      : incoming;
  }
  return { value, problem: validateSiteContent(key, value) };
}

function matchShape(template: unknown, value: unknown, path: string): string | null {
  if (Array.isArray(template)) {
    if (!Array.isArray(value)) return `${path} must be a list`;
    if (template.length === 0) {
      // An entry whose default is an empty list holds plain text items.
      for (let i = 0; i < value.length; i++) {
        if (typeof value[i] !== 'string') return `${path}[${i}] must be text`;
        if ((value[i] as string).length > 5000) return `${path}[${i}] is too long (max 5000 characters)`;
      }
      return null;
    }
    for (let i = 0; i < value.length; i++) {
      const err = matchShape(template[0], value[i], `${path}[${i}]`);
      if (err) return err;
    }
    return null;
  }
  if (template === null) {
    return value === null || typeof value === 'string' ? null : `${path} must be text or empty`;
  }
  if (typeof template === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return `${path} must be an object`;
    const t = template as Record<string, unknown>;
    const v = value as Record<string, unknown>;
    for (const k of Object.keys(t)) {
      if (!(k in v)) return `${path}.${k} is missing`;
      const err = matchShape(t[k], v[k], `${path}.${k}`);
      if (err) return err;
    }
    for (const k of Object.keys(v)) if (!(k in t)) return `${path}.${k} is not a known field`;
    return null;
  }
  if (typeof value !== typeof template) return `${path} must be ${typeof template === 'string' ? 'text' : typeof template}`;
  if (typeof value === 'string' && value.length > 5000) return `${path} is too long (max 5000 characters)`;
  if (typeof value === 'number' && !Number.isFinite(value)) return `${path} must be a number`;
  return null;
}
