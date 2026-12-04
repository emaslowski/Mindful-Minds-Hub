# The Brightside Wellness Project — programs site

A standalone marketing and ordering website for the Brightside Full-Year
Wellness Program (teacher's manual, lesson slides, student workbooks, and
access to The Brightside Project hub), sold in a grade edition for each of
grades 3, 4, 5 and 6. It is a static site (Vite + React + Tailwind) with one
backend dependency: the order form posts to `POST /api/kits/orders` on the main
hub's API server, which emails the order to you and a confirmation to the buyer.

Pages:

| Path      | What                                                            |
|-----------|-----------------------------------------------------------------|
| `/`       | Home: grade editions, the year at a glance, what's inside, the hub, pricing, FAQ |
| `/programs` | Programs & pricing: grade tabs (`?grade=3`…`6`), every lesson, the three programs, comparison table, district buying (`/kits` still works) |
| `/order`  | Order / quote form (`?kit=classroom`, `school` or `district`; `&grade=5` or `&grade=3,5` preselects grade editions) |
| `/thanks` | Confirmation (also the return page for Stripe checkout)          |
| `/school-login` | School login: a school enters its access code and gets its hub links |

The program is a full school year: four units of fourteen lessons, two
45-minute lessons a week for 36 weeks (`PROGRAM` in `src/config.ts`). The four
units (`UNITS`: title, blurb, final product and the twelve core lesson titles)
and the four grade editions (`GRADE_EDITIONS`: standards cited and the
"Teaching this in Grade N" notes) are listed on the home and programs pages.
Every edition has the same lessons; the labels, standards and teaching notes are
the grade's own.

The site sells to three audiences: individual teachers (Classroom Program, one
grade edition, card payment, no purchase order), schools (School Program, any
mix of grade editions) and districts (all four editions). The order form asks
for the grade edition(s) in step 2 and sends them as `grades` to the API, which
requires exactly one for a classroom and at least one for a school. Every
program can be bought with the **on-site professional development** add-on: a
2-day or 3-day institute led in person by the program's creator. The order form
has a step for it (`/order?pd=2` or `?pd=3` preselects it), the price is added
to the estimated total, and the order email lists the requested dates,
headcount and location.

## The explainer video

The animated explainer under the logo on the home page is
`src/components/Explainer.tsx`; its script (one caption per scene) is
`src/explainerScript.ts`. The picture is drawn on a fixed 600 × 338 canvas and
scaled to the player, so it looks the same at every width.

To narrate it in your own voice, record each scene as its own clip, name the
clips `scene-01` … `scene-11` (`.m4a`, `.mp3` or `.wav`, one format for all)
and put them in `public/explainer/`. The player finds them by name: each
scene then lasts as long as its clip, the video waits for a click before
playing (browsers block sound that starts on its own), and a mute button
appears. Scenes without a clip play silently for the `seconds` given in the
script. Change the words in `explainerScript.ts` if you change them when you
record, so the captions match.

## School login (access codes)

Each school that buys a program gets an access code and a hub address. The list
lives in the hub's editable site content under the key `kits.schools`, so you
add a school without a deploy: open the Teacher Command Center → Site
Assistant and say, for example, "Add Lincoln Middle School to the kit schools
with code LINCOLN-2026 and hub URL https://…". Each entry has `name`, `code`,
`hubUrl` and an optional `note`. The kits site looks codes up through
`GET /api/kits/schools/:code` and only ever returns the one matching school.
A demo entry (`BRIGHT-DEMO`) points at the main hub; remove it when you no
longer want it.

A welcome email can link straight to `/school-login?code=XXXX`: the page signs
the school in on arrival.

### Lesson printables

After a valid code, the same page shows the **Lesson printables** library,
organised by grade edition (tabs) and unit: a **Whole program** section (the
grade's four-unit Teacher's Manual), and for each unit a **Whole unit**
section (complete slides, workbook and printables as PDF plus the editable
PowerPoint files, and the unit's Teacher's Manual) and one section per lesson
(that lesson's slides, workbook pages and teacher printables, each as an
editable `.pptx` and a `.pdf`). A school sees the grades it bought (the
optional `grades` field of its `kits.schools` entry, e.g. `"3,5"`); a district
entry leaves `grades` empty and sees all four. The files are read from the
hub's storage bucket under `<PRIVATE_OBJECT_DIR>/lesson-resources/` as
`grade-G/unit-N/unit/`, `grade-G/unit-N/lesson-00/` (the introduction) …
`lesson-13/`, and `grade-G/program/manual/`; the file name is the title shown.
Add, replace or delete files in those bucket folders (Cloud Console → Storage →
`brightside-project-uploads` → `.private/lesson-resources`) and the page
updates on the next visit, no deploy needed. Only `.pdf`, `.pptx`, `.docx`,
`.xlsx`, `.png`, `.jpg` and `.zip` files are listed. The API endpoints are
`GET /api/kits/schools/:code/resources` and
`GET /api/kits/schools/:code/resources/grade-G/unit-N/:section/:file`
(`?download=1` saves instead of opening).

## Edit the content

Everything you are likely to change is in [src/config.ts](src/config.ts):
prices, what each program includes, the grade editions, the four units, the
contact email, the hub URL, the FAQ and
the list of hub centers. Page copy lives in `src/pages/`.

Materials sold on their own (extra workbook sets, extra manuals) are `EXTRAS`:
name, unit, price and blurb. They appear on the programs page, as step 5 of the
order form (`/order?workbooks=2&manual=1` preselects quantities) and in the
order email. The ids (`workbooks`, `manual`) must match `EXTRA_LABELS` in the
API's `kitOrders.ts` if you add a new one.

The Site Assistant add-on is `ASSISTANT`: three 12-month plans (Starter,
Standard, Plus) with a monthly request allowance and placeholder prices. It
appears on the programs page, as step 4 of the order form (`/order?assistant=standard`
preselects a plan) and in the order email. The plan ids must match the
`ASSISTANT_PLANS` on the hub (`lib/assistant/access.ts`), where you grant the
school's teachers their membership after the order comes in.

The launch discount for the first district is `LAUNCH_OFFER` (percentage,
details, fine print). Set `enabled: false` once a district has claimed it and
every badge, callout and FAQ entry about it disappears. District orders carry
the offer `code` so it shows up in the order email as "Offer code".

The "About the creator" section is the `ABOUT` object (name, title, photo in
`public/`, bio paragraphs) and the student quotes are `TESTIMONIALS`.

The faint classroom photos that fade through behind the home-page hero are
`STUDENT_PHOTOS` (files in `public/students/`, resized to 1600px on the long
side). `STUDENT_PHOTO_SECONDS` sets how long each one shows and
`STUDENT_PHOTO_CAPTION` is the small line under the logo. An empty list turns
the backdrop and caption off. The photos are decorative and washed out to about
a fifth of their strength; viewers with "reduce motion" turned on see the first
photo without the rotation. Only use photos you have permission to publish.

The professional-development add-on is the `PD` object in the same file:
`presenterName` (your name, shown as "led by … , creator of the program"),
`groupSize`, `travelNote`, the two `options` (days, name, price, summary,
"best for") and the day-by-day `days` agenda. The prices there are
placeholders until you set them.

The logo is `public/logo.png` (1000px, transparent background). Full-resolution
copies: `public/logo-transparent-print.png` (transparent) and
`public/logo-print.png` (the original with its cream background). The four product illustrations are SVG
components in `src/components/KitArt.tsx`; replace any of them with a real
photo by swapping the component for an `<img>`.

## Take payments

The "Buy" buttons send buyers to the order form, which emails you the order so
you can invoice the district or accept a purchase order. To take card or ACH
payments directly:

1. In Stripe, create a **Payment Link** for each program
   (Dashboard → Payment Links → New). Set the confirmation page to
   `https://thebrightsidewellnessproject.com/thanks?session_id={CHECKOUT_SESSION_ID}`.
2. Paste each link into `checkoutUrl` for that program in `src/config.ts`.
3. Rebuild and deploy. The "Buy now" button now goes straight to Stripe, and
   the order form keeps working for purchase orders and quotes.

## Order emails

The API server emails orders using the same SMTP settings as the rest of the
app (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`). Recipients are, in order of
preference, `KIT_ORDER_EMAILS`, then `SITE_OWNER_EMAILS`, then the first
`ADMIN_EMAILS` entry. Without SMTP configured, orders are written to the server
log and the buyer still sees the confirmation page.

## Run it locally

From the repository root:

```bash
pnpm install
pnpm run dev:kits          # http://localhost:5176 (forwards /api to :8080)
pnpm run dev               # in another terminal, if you want the order form to work
```

## Deploy

The site is static, so any static host works (Cloud Run, Netlify, Vercel,
Cloudflare Pages, GitHub Pages). Build with the API's public URL so the order
form knows where to post:

```bash
VITE_API_BASE_URL=https://thebrightsidehub-480156548115.us-east1.run.app pnpm run build:kits
# output: artifacts/brightside-kits/dist/public
```

### Google Cloud Run (same project as the hub)

Cloud Build builds the image (no local Docker needed) and Cloud Run serves it
as the service `brightside-kits`. From the repository root:

```bash
gcloud builds submit --config artifacts/brightside-kits/cloudbuild.yaml .
gcloud run deploy brightside-kits \
  --image us-east1-docker.pkg.dev/the-brightside-project-llc/cloud-run-source-deploy/brightside-kits:latest \
  --region us-east1 --port 8080 --allow-unauthenticated
```

Repeat both commands whenever the site changes.

### Connect thebrightsidewellnessproject.com

1. Verify the domain once in [Google Search Console](https://search.google.com/search-console)
   with the Google account that owns the Cloud project (add a TXT record at
   your registrar when asked).
2. Map it to the service:
   ```bash
   gcloud beta run domain-mappings create --service brightside-kits \
     --domain thebrightsidewellnessproject.com --region us-east1
   gcloud beta run domain-mappings create --service brightside-kits \
     --domain www.thebrightsidewellnessproject.com --region us-east1
   ```
   Each command prints the DNS records to add (A/AAAA records for the root
   domain, a CNAME to `ghs.googlehosted.com` for `www`).
3. Add those records at your registrar. The certificate is issued
   automatically once DNS propagates, usually within an hour.

Alternatively, Cloud Run → the service → **Manage custom domains** does the
same thing in the console.
