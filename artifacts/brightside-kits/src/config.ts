/**
 * Everything a non-developer is likely to change lives here: prices, what each
 * program includes, the grade editions, the four units, checkout links, contact
 * details and the link to the hub.
 *
 * Prices are placeholders until you set them. To take card payments, create a
 * Stripe Payment Link per program (https://dashboard.stripe.com/payment-links)
 * and paste its URL into `checkoutUrl`. While `checkoutUrl` is empty, the "Buy"
 * button sends the buyer to the order form instead, which emails you the
 * order so you can invoice the district or accept their purchase order.
 */

export const SITE = {
  name: 'The Brightside Wellness Project',
  shortName: 'Brightside Programs',
  tagline: 'A full-year wellness curriculum for grades 3 to 6.',
  /** Public address of this site. */
  siteUrl: 'https://www.thebrightsidewellnessproject.com',
  /** Where buyers' questions and orders are sent (shown on the site). */
  contactEmail: 'brightsidewellnesshub@gmail.com',
  /** The live student wellness website that comes with every program. */
  hubUrl: 'https://thebrightsidehub-480156548115.us-east1.run.app',
  hubName: 'The Brightside Project Hub',
  /**
   * Base URL of the API that receives order-form submissions. Leave empty when
   * the site is served from the same origin as the API, or when Vite proxies
   * /api in development. Set VITE_API_BASE_URL at build time for production,
   * e.g. https://thebrightsidehub-480156548115.us-east1.run.app
   */
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '',
  /** Months of hub access included with each program. */
  accessMonths: 12,
} as const;

/** The shape of the year. The same for every grade edition. */
export const PROGRAM = {
  name: 'Full-Year Wellness Program',
  weeks: 36,
  lessonsPerWeek: 2,
  unitCount: 4,
  lessonsPerUnit: 14,
  lessonCount: 56,
  lessonMinutes: 45,
  summary:
    'Four units of fourteen lessons, taught two times a week for the whole school year. Students build, run and grow a real wellness website for their school: Unit 1 builds the site and the team, Unit 2 looks inward at feelings, focus and balance, Unit 3 looks outward at kindness and community, and Unit 4 is a production season that ends with a showcase night and a handoff to next year’s class.',
} as const;

/** A grade edition: the same lessons, with labels, standards and teaching notes written for that grade. */
export type Grade = 3 | 4 | 5 | 6;

export const GRADES: Grade[] = [3, 4, 5, 6];

export interface GradeEdition {
  grade: Grade;
  name: string;
  /** One line under the name. */
  tagline: string;
  /** The standards cited in this edition's manual. */
  standards: string[];
  /** What the "Teaching this in Grade N" page tells the teacher. */
  notes: string[];
}

export const GRADE_EDITIONS: GradeEdition[] = [
  {
    grade: 3,
    name: 'Grade 3',
    tagline: 'Rich talking, light writing: sorts, four-corners and acting-out carry the thinking.',
    standards: [
      'NYS Computer Science & Digital Fluency, grades 2–3 band',
      'ISTE Standards for Students',
      'NGSS engineering design 3-5-ETS1',
      'NYS SEL benchmarks, late elementary',
      'National Health Education Standards 1–8 (Unit 2)',
    ],
    notes: [
      'Prompts are read aloud; drawings, labels and sentence starters count. Exit tickets are two or three sentences.',
      'The “If you have 30 minutes” cut in each lesson is the default plan; the full flow is the stretch.',
      'Keyboarding is new, so Studio drafts are short, dictated to a partner or voice-typed. Pairs share one project on work days.',
      'The podcast is one-minute segments, the Kindness Challenge is one shared class challenge, and the coding lesson is a teacher-led think-aloud.',
    ],
  },
  {
    grade: 4,
    name: 'Grade 4',
    tagline: 'Run as written, with a hand on the first prompt and a second day for the long lessons.',
    standards: [
      'NYS Computer Science & Digital Fluency, grades 4–6 band',
      'ISTE Standards for Students',
      'NGSS engineering design 3-5-ETS1',
      'NYS SEL benchmarks, late elementary',
      'National Health Education Standards 1–8 (Unit 2)',
    ],
    notes: [
      'The first prompt on each workbook page is read aloud, then students continue on their own. Exit tickets are three or four sentences.',
      'Lesson flows run as written; two-day lessons get their second day.',
      'Most students type their own Studio drafts by the third week. One Studio tool is introduced per lesson.',
      'Survey tallying in pairs, the podcast in two takes, the Kindness Challenge in teams, and the coding lesson with the planted bug as a pair task.',
    ],
  },
  {
    grade: 5,
    name: 'Grade 5',
    tagline: 'The program’s home grade: written at a fifth-grade reading level and run exactly as written.',
    standards: [
      'NYS Computer Science & Digital Fluency, grades 4–6 band',
      'ISTE Standards for Students',
      'NGSS engineering design 3-5-ETS1',
      'NYS SEL benchmarks, late elementary',
      'National Health Education Standards 1–8 (Unit 2)',
    ],
    notes: [
      'Every lesson, workbook page and slide is written for this grade; no adjustments are needed.',
      'Students read the prompts themselves and write full exit tickets with a reason behind each answer.',
      'Students type their own Studio drafts from Unit 1 and run peer review in the Studio by Unit 2.',
      'The podcast is a full episode, the Kindness Challenge runs for 14 days with a shared tracker, and students trace and fix the planted bug in the coding lesson.',
    ],
  },
  {
    grade: 6,
    name: 'Grade 6',
    tagline: 'Depth over speed: students lead the vocabulary, the peer review and the moderation.',
    standards: [
      'NYS Computer Science & Digital Fluency, grades 4–6 band',
      'ISTE Standards for Students',
      'NGSS engineering design MS-ETS1',
      'NYS SEL benchmarks, middle school',
      'National Health Education Standards 1–8 (Unit 2)',
    ],
    notes: [
      'Exit tickets are full paragraphs with a claim, evidence from the lesson and a reason. Sentence starters retire after Unit 1.',
      'Warm-ups shrink to three minutes and the saved time goes to depth. Studio work days are independent: each student owns a piece and a deadline.',
      'Students draft directly in the Studio, meet Analytics and Peer Review in Unit 1, and can moderate a younger class’s posts under teacher review.',
      'Website Detectives uses a student-written rubric, the survey is analyzed in a spreadsheet, the podcast has show notes, and the coding lesson adds a second condition.',
    ],
  },
];

export function gradeEdition(grade: number | string | null | undefined): GradeEdition | undefined {
  const n = Number(grade);
  return GRADE_EDITIONS.find((g) => g.grade === n);
}

/** Parse "5" or "3,5,6" from a URL into known grades, in order, without duplicates. */
export function parseGrades(raw: string | null | undefined): Grade[] {
  if (!raw) return [];
  const out: Grade[] = [];
  for (const part of raw.split(',')) {
    const g = gradeEdition(part.trim())?.grade;
    if (g && !out.includes(g)) out.push(g);
  }
  return out.sort((a, b) => a - b);
}

export function gradesLabel(grades: readonly Grade[]): string {
  if (grades.length === 0) return 'Not chosen yet';
  return grades.length === 1 ? `Grade ${grades[0]}` : `Grades ${grades.join(', ')}`;
}

/** The four units of the year, in order. Each is nine weeks. */
export interface Unit {
  n: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  blurb: string;
  /** What the class has made by the end of the unit. */
  product: string;
  /** The twelve core lessons (the launch lesson and spiral review are not listed). */
  lessons: string[];
}

export const UNITS: Unit[] = [
  {
    n: 1,
    title: 'Digital Citizens',
    subtitle: 'Build the website and the team',
    blurb:
      'Students go from looking at websites to publishing their own work on the hub and writing their first code in its Coding Lab. Lessons 1 to 4 are about looking and behaving well online, lessons 5 to 7 give students their jobs and their audience, and lessons 8 to 12 are making: planning, researching, drafting and submitting real content through the Studio.',
    product: 'A live school website with published student work, a recorded podcast and a first coded feature',
    lessons: [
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
    ],
  },
  {
    n: 2,
    title: 'Mindful Minds',
    subtitle: 'Feelings, focus and balance',
    blurb:
      'The website team becomes the school wellness team. Students learn a feelings vocabulary, calm-down tools and healthy screen habits, then publish them through the hub. By the end they have built a Feelings Toolkit a visitor can use on an ordinary day or a hard one.',
    product: 'A Feelings Toolkit: Check In cards, journal prompts, a recorded breathing guide and a brain-break routine',
    lessons: [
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
    ],
  },
  {
    n: 3,
    title: 'Kind by Design',
    subtitle: 'Community and upstanders',
    blurb:
      'The class turns outward. Students study empathy, inclusion, how tone lands on a screen and what an upstander does, then use the hub to make the whole school kinder: a 14-day Kindness Challenge, Craft Corner how-tos, a captioned upstander video and the Events page for a kindness week.',
    product: 'A 14-day Kindness Challenge, Craft Corner how-tos, an upstander video and a school event page',
    lessons: [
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
    ],
  },
  {
    n: 4,
    title: 'Creator Studio',
    subtitle: 'The Brightside showcase',
    blurb:
      'The capstone. Production teams run a full season of shows for the hub: fact-checking, pitching, interviewing, scripting, recording, editing and publishing, with media literacy as the thread so every piece is true, credited and accessible. The year ends with a showcase night and a handoff to next year’s class.',
    product: 'A fact-checked podcast season, a short documentary, a data story, a Credits page, a second coded feature and a showcase night',
    lessons: [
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
    ],
  },
];

export type KitId = 'classroom' | 'school' | 'district';

export interface Kit {
  id: KitId;
  name: string;
  audience: string;
  /** Which grade editions come with it. */
  grades: string;
  /** Whole dollars. `null` means "request a quote". */
  price: number | null;
  priceNote: string;
  /** Stripe Payment Link (or any checkout URL). Empty = use the order form. */
  checkoutUrl: string;
  highlight?: boolean;
  teachers: string;
  students: string;
  includes: string[];
}

/**
 * The three ways to buy the Full-Year Program. Every program is a full school
 * year of one or more grade editions; the difference is how many teachers and
 * students it covers and how much support comes with it.
 */
export const KITS: Kit[] = [
  {
    id: 'classroom',
    name: 'Classroom Program',
    audience: 'One teacher, one class, one grade',
    grades: 'One grade edition (3, 4, 5 or 6)',
    price: 1499,
    priceNote: 'per classroom for the full school year, includes 12 months of hub access. Pay by card, no purchase order needed.',
    checkoutUrl: '',
    teachers: '1 teacher account',
    students: 'Up to 35 students',
    includes: [
      'Teacher’s Manual, Four-Unit Edition for your grade (print + PDF)',
      'Lesson slides for all 56 lessons',
      'Four student workbooks per student, one per unit (35 students)',
      'Lesson printables library',
      '12 months of hub access for the class',
      'Email support',
    ],
  },
  {
    id: 'school',
    name: 'School Program',
    audience: 'Up to 10 classrooms in one building',
    grades: 'Any mix of grade editions',
    price: 10900,
    priceNote: 'for the full school year, includes 12 months of hub access',
    checkoutUrl: '',
    highlight: true,
    teachers: 'Up to 10 teacher accounts',
    students: 'Up to 350 students',
    includes: [
      '10 Teacher’s Manuals in the grade editions you choose (print + PDF)',
      'Lesson slides for all 56 lessons in every grade edition you choose',
      'Four student workbooks per student, one per unit (350 students)',
      'Lesson printables library',
      '12 months of hub access for the whole school',
      'School-branded hub (name, logo, colors)',
      'Live 60-minute teacher onboarding session',
      'Priority email support',
    ],
  },
  {
    id: 'district',
    name: 'District License',
    audience: 'Every school in the district',
    grades: 'All four grade editions',
    price: null,
    priceNote: 'custom quote, purchase orders welcome',
    checkoutUrl: '',
    teachers: 'Unlimited teacher accounts',
    students: 'Unlimited students',
    includes: [
      'Teacher’s Manuals for every participating classroom, in its grade edition',
      'Lesson slides for all 56 lessons, grades 3 to 6',
      'Four student workbooks per participating student',
      '12 months of hub access district-wide',
      'A branded hub for each school',
      'Onboarding sessions for every school',
      'Dedicated support contact',
      'Multi-year pricing available',
    ],
  },
];

/**
 * Materials sold on their own, for schools that need extra copies or want to
 * start with just the printed pieces. Also offered as add-ons on the order form.
 */
export type ExtraId = 'workbooks' | 'manual';

export interface Extra {
  id: ExtraId;
  name: string;
  /** What one unit is. */
  unit: string;
  /** Whole dollars per unit. */
  price: number;
  blurb: string;
}

export const EXTRAS: Extra[] = [
  {
    id: 'workbooks',
    name: 'Student workbooks, full year',
    unit: 'class set of 30 (four workbooks each)',
    price: 695,
    blurb: 'All four unit workbooks for 30 students: check-ins, journaling prompts, project planners and the exit ticket for every lesson. Order a set for each additional class, or a fresh set for next year.',
  },
  {
    id: 'manual',
    name: 'Teacher’s Manual, Four-Unit Edition',
    unit: 'manual',
    price: 249,
    blurb: 'The full-year manual for one grade: the 36-week calendar, a scripted flow for all 56 lessons, rubrics and the printables, in print with a PDF copy. One per additional teacher.',
  },
];

export function extraById(id: string | null | undefined): Extra | undefined {
  return EXTRAS.find((e) => e.id === id);
}

/**
 * Launch offer for the first district to buy. Set `enabled: false` once it has
 * been claimed and the badges, callouts and FAQ entry disappear. The
 * percentage is a placeholder until you set it.
 */
const LAUNCH_DISCOUNT = 20;

export const LAUNCH_OFFER = {
  enabled: true,
  name: 'Founding District offer',
  /** Percent off the District License quote. */
  discountPercent: LAUNCH_DISCOUNT,
  /** Sent with district orders so the offer shows up in the order email. */
  code: 'FOUNDING-DISTRICT',
  short: `The first district to purchase saves ${LAUNCH_DISCOUNT}% on its District License.`,
  details: [
    'Applies to the full District License quote, including every school in the first year',
    `Also takes ${LAUNCH_DISCOUNT}% off on-site professional development added to the same order`,
    'Founding District status on the hub and in Brightside materials',
    'Locked-in renewal pricing for the second year',
  ],
  fine: 'One district only, first come, first served. The discount is applied to the quote we send, not on this site.',
};

export function kitById(id: string | null | undefined): Kit | undefined {
  return KITS.find((k) => k.id === id);
}

export function formatPrice(price: number | null): string {
  if (price === null) return 'Custom';
  return `$${price.toLocaleString('en-US')}`;
}

/**
 * On-site professional development: the program's creator comes to the
 * school or district and leads 2 or 3 days of training. It can be added to any
 * program for an additional rate. Prices are placeholders until you set them.
 */
export type PdDays = 0 | 2 | 3;

export interface PdOption {
  days: Exclude<PdDays, 0>;
  name: string;
  /** Whole dollars, in addition to the program price. */
  price: number;
  summary: string;
  bestFor: string;
}

export const PD = {
  title: 'On-site professional development',
  /** Shown on the site, e.g. "led by Jane Smith, creator of the program". Leave empty to say "the program's creator". */
  presenterName: 'Erica Maslowski, M.Ed.',
  /** How many educators one session is designed for. */
  groupSize: 'Up to 30 educators per session',
  /** Shown next to the prices. */
  travelNote: 'Travel and lodging are billed at cost and quoted up front, so there are no surprises on the invoice.',
  options: [
    {
      days: 2,
      name: '2-day institute',
      price: 4500,
      summary: 'Foundations plus the hub: everything teachers need to launch the year with confidence.',
      bestFor: 'A single school or a small group of schools launching together',
    },
    {
      days: 3,
      name: '3-day institute',
      price: 6500,
      summary: 'The 2-day institute plus a coaching day: model lessons in real classrooms and a leadership planning session.',
      bestFor: 'Districts rolling out across several buildings and grade levels',
    },
  ] as PdOption[],
  /** What happens on each day. Day 3 only applies to the 3-day institute. */
  days: [
    {
      day: 1,
      title: 'Foundations and the teacher’s manual',
      points: [
        'The why behind the program: belonging, self-awareness and creative communication',
        'A guided walk through the four units, the 36-week calendar and the rubrics',
        'Model lessons taught live, with teachers as the students',
        'Leading sensitive conversations and knowing when to involve counselors',
      ],
    },
    {
      day: 2,
      title: 'The hub in practice',
      points: [
        'Hands-on time in the Student Studio and the Teacher Command Center',
        'Reviewing, publishing and celebrating student work',
        'Private journaling, teacher alerts and student privacy',
        'Building each teacher’s first-month plan before they leave',
      ],
    },
    {
      day: 3,
      title: 'Coaching day (3-day institute only)',
      points: [
        'Co-teaching and observing the first lessons in real classrooms',
        'Small-group coaching by grade level',
        'A leadership session on measuring impact and sustaining the program',
        'A year-long rollout and renewal plan for the district',
      ],
    },
  ],
} as const;

export function pdOption(days: number | string | null | undefined): PdOption | undefined {
  const n = Number(days);
  return PD.options.find((o) => o.days === n);
}

export function pdPresenter(): string {
  return PD.presenterName ? `${PD.presenterName}, creator of ${SITE.name}` : `the creator of ${SITE.name}`;
}

/**
 * Site Assistant add-on: the AI helper inside the Teacher Command Center that
 * moderates, publishes and edits the hub on a teacher's instructions. Sold as a
 * 12-month plan with a monthly request allowance, matching the hub access that
 * comes with every program. The plan ids must match ASSISTANT_PLANS on the hub.
 * Prices are placeholders until you set them.
 */
export type AssistantPlanId = 'starter' | 'standard' | 'plus';

export interface AssistantPlan {
  id: AssistantPlanId;
  name: string;
  /** Teacher requests per month (one request = one message to the assistant). */
  requestsPerMonth: number;
  /** Whole dollars for 12 months. */
  price: number;
  blurb: string;
  bestFor: string;
}

export const ASSISTANT = {
  title: 'Site Assistant',
  tagline: 'An AI helper in the Teacher Command Center',
  summary:
    'Teachers tell the Site Assistant what they need in plain English and it does the clicking: approve student work, publish a page, add an event, update the site text, look up who still owes a draft. Every change is shown before it is applied, and the teacher stays in charge.',
  termMonths: 12,
  note: 'Each plan runs 12 months, the same as your hub access, and covers every teacher at the school. Requests reset on the first of each month.',
  plans: [
    {
      id: 'starter',
      name: 'Starter',
      requestsPerMonth: 50,
      price: 120,
      blurb: 'A few questions or changes a week.',
      bestFor: 'One teacher running the hub for a class',
    },
    {
      id: 'standard',
      name: 'Standard',
      requestsPerMonth: 200,
      price: 360,
      blurb: 'Moderating, publishing and editing most days.',
      bestFor: 'A school with two or three teachers sharing the work',
    },
    {
      id: 'plus',
      name: 'Plus',
      requestsPerMonth: 600,
      price: 840,
      blurb: 'Heavy daily use, or a teacher who runs the site for others.',
      bestFor: 'A district hub or a large school',
    },
  ] as AssistantPlan[],
} as const;

export function assistantPlan(id: string | null | undefined): AssistantPlan | undefined {
  return ASSISTANT.plans.find((p) => p.id === id);
}

/** The four parts of every program, used across the site. */
export const KIT_PARTS = [
  {
    key: 'manual',
    title: 'Teacher’s Manual',
    short: 'The whole year, lesson by lesson, in the edition for your grade.',
    details: [
      `A ${PROGRAM.weeks}-week calendar: four units, two ${PROGRAM.lessonMinutes}-minute lessons a week`,
      `A scripted minute-by-minute flow for all ${PROGRAM.lessonCount} lessons, with openers, wrap-ups and exit tickets`,
      'Rubrics, exit-ticket look-fors and the end-of-unit Exit the Class Ticket',
      'A “Teaching this in your grade” page with grade-banded standards and pacing notes',
      'Guidance for sensitive conversations and when to involve counselors',
    ],
  },
  {
    key: 'slides',
    title: 'Lesson Slides',
    short: 'Ready-to-teach slides for every lesson of every unit.',
    details: [
      'One deck per unit, editable in PowerPoint or Google Slides',
      'Warm-ups, Words to Know, mini-lessons, activity instructions and exit tickets',
      'Speaker notes that follow the teacher’s manual',
      'Illustrated in the Brightside style so every class feels consistent',
    ],
  },
  {
    key: 'workbooks',
    title: 'Student Workbooks',
    short: 'Four printed workbooks per student, one for each unit.',
    details: [
      'Daily check-ins, gratitude pages and private journaling prompts',
      'A page set for every lesson, ending in the exit ticket',
      'Project planners for stories, podcasts, videos, crafts and events',
      'Space for peer feedback and teacher comments',
    ],
  },
  {
    key: 'hub',
    title: 'Access to the Hub',
    short: 'A live student-led wellness website for your school, all year.',
    details: [
      'Students publish stories, art, podcasts and videos after teacher review',
      'Private journaling with teacher alerts for concerning entries',
      'Centers for movement, gardening, cooking, music, crafts, games and languages',
      'A Teacher Command Center with review queues, rosters and analytics',
    ],
  },
] as const;

/** Centers on the hub, shown in the "the website" section. */
export const HUB_CENTERS = [
  { title: 'Student Stories & Blogs', blurb: 'Ideas, encouragement and student voices.' },
  { title: 'Podcasts & Videos', blurb: 'Listen, watch and learn from peers.' },
  { title: 'Art & Drawing Studio', blurb: 'Create art and follow drawing tutorials.' },
  { title: 'Journaling Center', blurb: 'Reflect with private writing prompts.' },
  { title: 'Movement & Sports', blurb: 'Stretch, move and learn new skills.' },
  { title: 'Plants & Gardening', blurb: 'Grow plants and track observations.' },
  { title: 'Cooking & Healthy Recipes', blurb: 'Discover recipes and kitchen creativity.' },
  { title: 'Music & Mindful Moments', blurb: 'Find sounds and guided pauses.' },
  { title: 'Language Corner', blurb: 'Spanish vocabulary and ASL handshape games.' },
  { title: 'Friendship & Belonging', blurb: 'Practice kindness, teamwork and inclusion.' },
  { title: 'Games & Challenges', blurb: 'Quizzes, puzzles and fun challenges.' },
  { title: 'School & Community Events', blurb: 'Discover events, clubs and activities.' },
];

/**
 * Classroom photos that fade through, very lightly, behind the home-page hero.
 * Files live in public/students/. Add or remove entries freely; an empty list
 * turns the backdrop off. Each is shown for `STUDENT_PHOTO_SECONDS` seconds.
 */
export const STUDENT_PHOTOS = [
  { src: '/students/workbook-rules.jpg', alt: 'A student writing community promise rules in a Brightside workbook' },
  { src: '/students/workbook-podcast.jpg', alt: 'A student reading a script into a podcast microphone' },
  { src: '/students/workbook-drawing.jpg', alt: 'A student drawing a resource idea in a Brightside workbook' },
];
export const STUDENT_PHOTO_SECONDS = 7;
export const STUDENT_PHOTO_CAPTION = 'Pictured: students working through their Brightside workbooks.';

/** The "About the creator" section on the home page. */
export const ABOUT = {
  name: 'Erica Maslowski, M.Ed.',
  title: 'Founder of The Brightside Wellness Project',
  /** In /public. */
  photo: '/erica-maslowski.jpg',
  photoAlt: 'Erica Maslowski at her classroom desk',
  paragraphs: [
    'Welcome! I am the creator and founder of The Brightside Wellness Project. After over 10 years in education, I found that the mental health crisis of students has increased tenfold. I created this website because I wanted my students to have a place where they could feel understood, find encouragement, and see that other kids their age go through some of the same things they do.',
    'I also wanted students to help build that space. In our Digital Literacy class, they write articles, plan podcasts, and create activities based on what they think would help another student their age. That might mean sharing what to do when you feel left out, how to ask for help, or a small way to make someone feel welcome. My hope is that every student who visits finds something they can use and leaves feeling a little more connected.',
  ],
};

/** Student testimonials, shown on the home page. Quotes are reproduced as written. */
export const TESTIMONIALS = [
  { quote: 'It made me feel better about myself.', who: 'Brightside student' },
  { quote: 'It helped me because it makes me feel connected with the people who like the same thing as me.', who: 'Brightside student' },
  { quote: 'It helped by giving me answers to my problems when I needed answers most.', who: 'Brightside student' },
  { quote: 'It helped me cheer up on a bad day once and I love all the podcasts and art videos!', who: 'Brightside student' },
];

export const FAQ = [
  {
    q: 'Who is the program for?',
    a: 'Students in grades 3 to 6. There is a grade edition for each of the four grades, so a teacher orders the one written for their class. The lessons work in classrooms, advisory periods, health classes, ELA blocks, technology classes and after-school programs, and they are written so any teacher can lead them, not only health or counseling staff.',
  },
  {
    q: 'How long does the program take?',
    a: `A full school year: ${PROGRAM.weeks} weeks at ${PROGRAM.lessonsPerWeek} lessons a week, each ${PROGRAM.lessonMinutes} minutes. The year is four nine-week units of ${PROGRAM.lessonsPerUnit} lessons: a launch lesson, twelve core lessons, two Studio work days and a two-day spiral review. The teacher’s manual includes the week-by-week calendar, and the hub keeps students engaged between lessons.`,
  },
  {
    q: 'What is different between the grade editions?',
    a: 'The four units and the lesson flow are the same in every edition, because the program was written for grades 3 to 6 with the fifth-grade reading level as its middle. Each edition carries its own grade labels, the standards for that grade band (for example the New York Computer Science and Digital Fluency 2–3 band for Grade 3 and the middle-school engineering design and SEL standards for Grade 6), and a “Teaching this in your grade” page with reading, pacing and technology notes and a paragraph per unit.',
  },
  {
    q: 'Can one school buy several grade editions?',
    a: 'Yes. The School Program covers up to 10 classrooms in any mix of grades 3 to 6, and each teacher receives the manual, slides and workbooks for their own grade. A District License includes all four editions for every participating school.',
  },
  {
    q: 'What happens after the 12 months of hub access?',
    a: 'Nothing disappears. Student work stays published, and you can renew hub access for the next school year at a reduced rate. The printed materials and slide decks are yours to keep, and a returning class can run the four units again with new products.',
  },
  {
    q: 'Can our district pay with a purchase order?',
    a: 'Yes. Choose "Purchase order" on the order form and we will send a formal quote, a W-9 and vendor paperwork. We also accept card payments and ACH for schools that prefer to pay online.',
  },
  {
    q: 'How is student privacy handled?',
    a: 'Students sign in with their school Google accounts. Journals are private to the student, with an alert to the teacher only when an entry suggests a student may be at risk. Nothing is published on the hub until a teacher approves it.',
  },
  {
    q: 'Can we customize the hub for our school?',
    a: 'School and District licenses include a branded hub with your school name, logo and colors. Teachers can also edit homepage text, add sections, post crafts and manage events without a developer.',
  },
  ...(LAUNCH_OFFER.enabled
    ? [
        {
          q: 'What is the Founding District offer?',
          a: `${LAUNCH_OFFER.short} ${LAUNCH_OFFER.details[0]}, and ${LAUNCH_OFFER.details[1].charAt(0).toLowerCase()}${LAUNCH_OFFER.details[1].slice(1)}. ${LAUNCH_OFFER.fine} Request a district quote and it is applied automatically if the offer is still open.`,
        },
      ]
    : []),
  {
    q: 'Can we buy workbooks or manuals on their own?',
    a: `Yes. A full-year workbook set is ${formatPrice(EXTRAS[0].price)} for a ${EXTRAS[0].unit}, and the Teacher’s Manual, Four-Unit Edition is ${formatPrice(EXTRAS[1].price)} each. Add them to any program order, or order them by themselves for extra classes, new teachers or next year's students.`,
  },
  {
    q: 'What is the Site Assistant?',
    a: `An AI helper inside the Teacher Command Center. Teachers describe what they need in plain English (approve these projects, add this event, change this text) and it does the work, showing every change before it is applied. It is sold as a ${ASSISTANT.termMonths}-month add-on with a monthly request allowance: ${ASSISTANT.plans.map((p) => `${p.name} (${p.requestsPerMonth} a month) ${formatPrice(p.price)}`).join(', ')}. One plan covers every teacher at the school.`,
  },
  {
    q: 'Can I buy a program as an individual teacher?',
    a: 'Yes. The Classroom Program is built for one teacher and one class, and you can pay by card without going through purchasing. If your school will reimburse you or wants to pay directly, choose "Purchase order" on the order form and we will send a quote you can hand to your principal.',
  },
  {
    q: 'Can you come to our district for professional development?',
    a: `Yes. ${PD.title} can be added to any program: a 2-day institute covers the curriculum and the hub, and the 3-day institute adds a coaching day with model lessons in real classrooms and a leadership planning session. Sessions are led in person by ${pdPresenter()} for ${PD.groupSize.toLowerCase()}. Choose it on the order form and we will confirm dates with you.`,
  },
];
