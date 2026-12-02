import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLocation, useSearch } from 'wouter';
import { CreditCard, FileText, MessageSquareQuote } from 'lucide-react';
import clsx from 'clsx';

import { Button, ButtonLink, Container, Eyebrow, Heading, Section } from '@/components/ui';
import {
  ASSISTANT, EXTRAS, GRADE_EDITIONS, KITS, LAUNCH_OFFER, PD, PROGRAM, SITE,
  assistantPlan, formatPrice, gradesLabel, kitById, parseGrades, pdOption, pdPresenter,
  type AssistantPlanId, type ExtraId, type Grade, type KitId, type PdDays,
} from '@/config';

type PaymentMethod = 'card' | 'purchase_order' | 'quote';

const PAYMENT_OPTIONS: { id: PaymentMethod; icon: typeof CreditCard; title: string; text: string }[] = [
  { id: 'purchase_order', icon: FileText, title: 'Purchase order', text: 'We send a quote and invoice; your business office pays net-30.' },
  { id: 'card', icon: CreditCard, title: 'Card or ACH', text: 'We email a secure checkout link you can pay right away.' },
  { id: 'quote', icon: MessageSquareQuote, title: 'Just a quote for now', text: 'Get pricing to bring to your board or principal.' },
];

interface FormState {
  kit: KitId;
  /** Grade editions in the order. */
  grades: Grade[];
  quantity: number;
  organization: string;
  contactName: string;
  role: string;
  email: string;
  phone: string;
  address: string;
  schools: string;
  teachers: string;
  students: string;
  pdDays: PdDays;
  pdTiming: string;
  pdParticipants: string;
  pdLocation: string;
  /** Extra materials by id → quantity. */
  extras: Record<ExtraId, number>;
  /** Site Assistant plan, or '' for none. */
  assistant: AssistantPlanId | '';
  payment: PaymentMethod;
  poNumber: string;
  notes: string;
}

function clampQty(v: unknown, max = 500): number {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : 0;
}

const fieldCls =
  'w-full rounded-2xl border border-cocoa/15 bg-paper px-4 py-3 text-cocoa placeholder:text-cocoa/40 focus:border-mustard';
const labelCls = 'mb-1.5 block font-display text-[15px] font-semibold text-cocoa';
const choiceCls = (selected: boolean) =>
  clsx(
    'cursor-pointer rounded-2xl border-2 p-4 transition',
    selected ? 'border-mustard bg-mustard-soft/50' : 'border-cocoa/10 bg-paper hover:border-cocoa/30',
  );

function Field({ label, htmlFor, required, hint, children }: { label: string; htmlFor: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelCls}>
        {label}
        {required && <span className="text-coral"> *</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-cocoa-soft">{hint}</p>}
    </div>
  );
}

function parsePdDays(raw: string | null): PdDays {
  return pdOption(raw)?.days ?? 0;
}

export default function Order() {
  const search = useSearch();
  const [, navigate] = useLocation();
  const initial = useMemo(() => {
    const params = new URLSearchParams(search);
    return {
      kit: kitById(params.get('kit'))?.id ?? 'school',
      grades: parseGrades(params.get('grade') ?? params.get('grades')),
      pdDays: parsePdDays(params.get('pd')),
      extras: {
        workbooks: clampQty(params.get('workbooks')),
        manual: clampQty(params.get('manual')),
      } as Record<ExtraId, number>,
      assistant: (assistantPlan(params.get('assistant'))?.id ?? '') as AssistantPlanId | '',
    };
  }, [search]);

  const [form, setForm] = useState<FormState>({
    kit: initial.kit,
    grades: initial.grades,
    quantity: 1,
    organization: '',
    contactName: '',
    role: '',
    email: '',
    phone: '',
    address: '',
    schools: '',
    teachers: '',
    students: '',
    pdDays: initial.pdDays,
    pdTiming: '',
    pdParticipants: '',
    pdLocation: '',
    extras: initial.extras,
    assistant: initial.assistant,
    payment: initial.kit === 'district' ? 'quote' : 'purchase_order',
    poNumber: '',
    notes: '',
  });
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm((f) => ({
      ...f,
      kit: initial.kit,
      grades: initial.grades.length ? initial.grades : f.grades,
      pdDays: initial.pdDays || f.pdDays,
      assistant: initial.assistant || f.assistant,
      payment: initial.kit === 'district' ? 'quote' : f.payment,
    }));
  }, [initial]);

  useEffect(() => {
    document.title = `Order a program — ${SITE.name}`;
    return () => {
      document.title = `${SITE.name} — Full-Year Wellness Programs for Grades 3–6`;
    };
  }, []);

  const kit = kitById(form.kit)!;
  const isDistrict = kit.id === 'district';
  const isClassroom = kit.id === 'classroom';
  const offer = isDistrict && LAUNCH_OFFER.enabled ? LAUNCH_OFFER : null;
  const pd = pdOption(form.pdDays);
  const kitSubtotal = kit.price === null ? null : kit.price * Math.max(1, form.quantity);
  const extraLines = EXTRAS.filter((x) => form.extras[x.id] > 0).map((x) => ({ ...x, qty: form.extras[x.id], subtotal: x.price * form.extras[x.id] }));
  const extrasSubtotal = extraLines.reduce((sum, l) => sum + l.subtotal, 0);
  const assistant = assistantPlan(form.assistant);
  const total = kitSubtotal === null ? null : kitSubtotal + (pd?.price ?? 0) + extrasSubtotal + (assistant?.price ?? 0);
  const gradesMissing = !isDistrict && form.grades.length === 0;

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function setExtra(id: ExtraId, value: unknown) {
    setForm((f) => ({ ...f, extras: { ...f.extras, [id]: clampQty(value) } }));
  }

  function toggleGrade(g: Grade) {
    setForm((f) => {
      const grades = f.grades.includes(g) ? f.grades.filter((x) => x !== g) : [...f.grades, g].sort((a, b) => a - b);
      return { ...f, grades };
    });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (gradesMissing) {
      setStatus('error');
      setError(isClassroom ? 'Please choose the grade edition for your class.' : 'Please choose at least one grade edition.');
      document.getElementById('grades-legend')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setStatus('sending');
    setError(null);
    try {
      const res = await fetch(`${SITE.apiBaseUrl}/api/kits/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, promo: offer?.code ?? '', source: window.location.origin }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; reference?: string; emailed?: boolean };
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong. Please try again.');
      const q = new URLSearchParams({ ref: data.reference ?? '', kit: kit.id, payment: form.payment });
      if (form.grades.length) q.set('grade', form.grades.join(','));
      if (pd) q.set('pd', String(pd.days));
      if (assistant) q.set('assistant', assistant.id);
      if (data.emailed === false) q.set('emailed', '0');
      navigate(`/thanks?${q.toString()}`);
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  }

  const mailtoFallback = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(`Program order: ${kit.name}`)}&body=${encodeURIComponent(
    [
      `Program: ${kit.name}`,
      `Grade editions: ${gradesLabel(form.grades)}`,
      `Quantity: ${form.quantity}`,
      `Professional development: ${pd ? `${pd.days} days on site (${form.pdTiming || 'dates TBD'})` : 'none'}`,
      `Extra materials: ${extraLines.length ? extraLines.map((l) => `${l.qty} × ${l.name} (${l.unit})`).join(', ') : 'none'}`,
      `Organization: ${form.organization}`,
      `Contact: ${form.contactName} (${form.role})`,
      `Email: ${form.email}`,
      `Phone: ${form.phone}`,
      `Shipping address: ${form.address}`,
      `Payment: ${form.payment}`,
      `Notes: ${form.notes}`,
    ].join('\n'),
  )}`;

  return (
    <Section className="pt-10">
      <Container className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <Eyebrow>Order a program</Eyebrow>
          <Heading as="h1" className="mt-2">Tell us about your classroom, school or district</Heading>
          <p className="mt-4 max-w-xl text-lg text-cocoa-soft">
            Fill in the form and we will confirm by email within two school days with a quote,
            invoice or checkout link, whichever you choose below.
          </p>

          <form onSubmit={onSubmit} className="mt-10 space-y-10" noValidate>
            {/* Program */}
            <fieldset>
              <legend className="font-display text-2xl font-semibold text-cocoa">1. Choose a program</legend>
              <p className="mt-2 max-w-xl text-cocoa-soft">
                Every program is the full school year: {PROGRAM.unitCount} units, {PROGRAM.lessonCount} lessons, two a week.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {KITS.map((k) => (
                  <label key={k.id} className={choiceCls(form.kit === k.id)}>
                    <input
                      type="radio"
                      name="kit"
                      value={k.id}
                      checked={form.kit === k.id}
                      onChange={() => {
                        set('kit', k.id);
                        if (k.id === 'district') set('payment', 'quote');
                        // A classroom covers one grade: keep the first one chosen.
                        if (k.id === 'classroom') setForm((f) => ({ ...f, kit: k.id, grades: f.grades.slice(0, 1) }));
                      }}
                      className="sr-only"
                    />
                    <span className="block font-display text-lg font-semibold text-cocoa">{k.name}</span>
                    <span className="block text-sm text-cocoa-soft">{k.audience}</span>
                    <span className="mt-2 block font-display text-xl font-semibold text-cocoa">{formatPrice(k.price)}</span>
                    <span className="block text-xs text-cocoa-soft">{k.price === null ? k.priceNote : 'full school year'}</span>
                    {k.id === 'district' && LAUNCH_OFFER.enabled && (
                      <span className="mt-1 block text-sm font-semibold text-coral">First district: {LAUNCH_OFFER.discountPercent}% off</span>
                    )}
                  </label>
                ))}
              </div>
              {!isDistrict && (
                <div className="mt-4 max-w-xs">
                  <Field label={isClassroom ? 'Number of classrooms' : 'Number of buildings'} htmlFor="quantity" hint={isClassroom ? 'One Classroom Program per class.' : 'One School Program per building (up to 10 classrooms each).'}>
                    <input
                      id="quantity"
                      type="number"
                      min={1}
                      max={500}
                      value={form.quantity}
                      onChange={(e) => set('quantity', Math.max(1, Number(e.target.value) || 1))}
                      className={fieldCls}
                    />
                  </Field>
                </div>
              )}
              {isDistrict && (
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <Field label="Number of schools" htmlFor="schools">
                    <input id="schools" type="text" inputMode="numeric" value={form.schools} onChange={(e) => set('schools', e.target.value)} className={fieldCls} placeholder="e.g. 4" />
                  </Field>
                  <Field label="Teachers" htmlFor="teachers">
                    <input id="teachers" type="text" inputMode="numeric" value={form.teachers} onChange={(e) => set('teachers', e.target.value)} className={fieldCls} placeholder="e.g. 28" />
                  </Field>
                  <Field label="Students" htmlFor="students">
                    <input id="students" type="text" inputMode="numeric" value={form.students} onChange={(e) => set('students', e.target.value)} className={fieldCls} placeholder="e.g. 900" />
                  </Field>
                </div>
              )}
            </fieldset>

            {/* Grade editions */}
            <fieldset>
              <legend id="grades-legend" className="font-display text-2xl font-semibold text-cocoa">
                2. Which grade {isClassroom ? 'edition' : 'editions'}?
                {!isDistrict && <span className="text-coral"> *</span>}
              </legend>
              <p className="mt-2 max-w-xl text-cocoa-soft">
                {isClassroom
                  ? 'Choose the edition written for your class. Each edition has the same four units with grade-level labels, standards and teaching notes.'
                  : isDistrict
                    ? 'A District License includes all four editions. Tick the grades you plan to start with, if you know them.'
                    : 'Tick every grade you are buying for. Each teacher receives the manual, slides and workbooks for their own grade.'}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {GRADE_EDITIONS.map((g) => {
                  const selected = form.grades.includes(g.grade);
                  return (
                    <label key={g.grade} className={choiceCls(selected)}>
                      <input
                        type={isClassroom ? 'radio' : 'checkbox'}
                        name="grade"
                        value={g.grade}
                        checked={selected}
                        onChange={() => (isClassroom ? set('grades', [g.grade]) : toggleGrade(g.grade))}
                        className="sr-only"
                      />
                      <span className="block font-display text-2xl font-bold text-cocoa">{g.name}</span>
                      <span className="mt-1 block text-xs leading-snug text-cocoa-soft">{g.standards[0]}</span>
                    </label>
                  );
                })}
              </div>
              {gradesMissing && status === 'error' && (
                <p className="mt-2 text-sm font-semibold text-coral">
                  {isClassroom ? 'Choose the grade edition for your class.' : 'Choose at least one grade edition.'}
                </p>
              )}
            </fieldset>

            {/* Professional development */}
            <fieldset>
              <legend className="font-display text-2xl font-semibold text-cocoa">3. Add on-site professional development?</legend>
              <p className="mt-2 max-w-xl text-cocoa-soft">
                {pdPresenter().charAt(0).toUpperCase() + pdPresenter().slice(1)} comes to you for hands-on training. {PD.groupSize}. Optional.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <label className={choiceCls(form.pdDays === 0)}>
                  <input type="radio" name="pd" value="0" checked={form.pdDays === 0} onChange={() => set('pdDays', 0)} className="sr-only" />
                  <span className="block font-display text-lg font-semibold text-cocoa">No PD for now</span>
                  <span className="block text-sm text-cocoa-soft">Program only. You can add it later.</span>
                  <span className="mt-2 block font-display text-xl font-semibold text-cocoa">$0</span>
                </label>
                {PD.options.map((o) => (
                  <label key={o.days} className={choiceCls(form.pdDays === o.days)}>
                    <input type="radio" name="pd" value={o.days} checked={form.pdDays === o.days} onChange={() => set('pdDays', o.days)} className="sr-only" />
                    <span className="block font-display text-lg font-semibold text-cocoa">{o.name}</span>
                    <span className="block text-sm text-cocoa-soft">{o.summary}</span>
                    <span className="mt-2 block font-display text-xl font-semibold text-cocoa">+{formatPrice(o.price)}</span>
                  </label>
                ))}
              </div>
              {pd && (
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <Field label="Preferred dates" htmlFor="pdTiming" hint="A month, a week, or 'before school starts'.">
                    <input id="pdTiming" value={form.pdTiming} onChange={(e) => set('pdTiming', e.target.value)} className={fieldCls} placeholder="e.g. late August" />
                  </Field>
                  <Field label="Educators attending" htmlFor="pdParticipants">
                    <input id="pdParticipants" type="text" inputMode="numeric" value={form.pdParticipants} onChange={(e) => set('pdParticipants', e.target.value)} className={fieldCls} placeholder="e.g. 24" />
                  </Field>
                  <Field label="Where" htmlFor="pdLocation" hint="School or district office, and the city.">
                    <input id="pdLocation" value={form.pdLocation} onChange={(e) => set('pdLocation', e.target.value)} className={fieldCls} placeholder="District office, Middleport NY" />
                  </Field>
                  <p className="text-sm text-cocoa-soft sm:col-span-3">{PD.travelNote}</p>
                </div>
              )}
            </fieldset>

            {/* Site Assistant */}
            <fieldset>
              <legend className="font-display text-2xl font-semibold text-cocoa">4. Add the Site Assistant?</legend>
              <p className="mt-2 max-w-xl text-cocoa-soft">
                {ASSISTANT.tagline}: teachers say what they need and it does the clicking, with every change shown first. {ASSISTANT.termMonths} months, every teacher at the school. Optional.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                <label className={choiceCls(form.assistant === '')}>
                  <input type="radio" name="assistant" value="" checked={form.assistant === ''} onChange={() => set('assistant', '')} className="sr-only" />
                  <span className="block font-display text-lg font-semibold text-cocoa">Not now</span>
                  <span className="block text-sm text-cocoa-soft">You can add it later.</span>
                  <span className="mt-2 block font-display text-xl font-semibold text-cocoa">$0</span>
                </label>
                {ASSISTANT.plans.map((p) => (
                  <label key={p.id} className={choiceCls(form.assistant === p.id)}>
                    <input type="radio" name="assistant" value={p.id} checked={form.assistant === p.id} onChange={() => set('assistant', p.id)} className="sr-only" />
                    <span className="block font-display text-lg font-semibold text-cocoa">{p.name}</span>
                    <span className="block text-sm text-cocoa-soft">{p.requestsPerMonth} requests a month. {p.blurb}</span>
                    <span className="mt-2 block font-display text-xl font-semibold text-cocoa">+{formatPrice(p.price)}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Extra materials */}
            <fieldset>
              <legend className="font-display text-2xl font-semibold text-cocoa">5. Add extra materials?</legend>
              <p className="mt-2 max-w-xl text-cocoa-soft">
                For additional classes or teachers beyond what the program covers. Tell us the grade edition in the notes. Optional.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {EXTRAS.map((x) => (
                  <div key={x.id} className={choiceCls(form.extras[x.id] > 0)}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="block font-display text-lg font-semibold text-cocoa">{x.name}</span>
                        <span className="block text-sm text-cocoa-soft">{formatPrice(x.price)} per {x.unit}</span>
                      </div>
                      <label className="shrink-0">
                        <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-cocoa-soft">Qty</span>
                        <input
                          type="number"
                          min={0}
                          max={500}
                          value={form.extras[x.id]}
                          onChange={(e) => setExtra(x.id, e.target.value)}
                          aria-label={`${x.name} quantity`}
                          className="w-20 rounded-lg border border-cocoa/15 bg-paper px-3 py-2 text-cocoa focus:border-mustard"
                        />
                      </label>
                    </div>
                    {form.extras[x.id] > 0 && (
                      <span className="mt-2 block font-display text-base font-semibold text-cocoa">
                        {form.extras[x.id]} × {formatPrice(x.price)} = {formatPrice(x.price * form.extras[x.id])}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </fieldset>

            {/* Contact */}
            <fieldset>
              <legend className="font-display text-2xl font-semibold text-cocoa">6. Your details</legend>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="School or district" htmlFor="organization" required>
                    <input id="organization" required value={form.organization} onChange={(e) => set('organization', e.target.value)} className={fieldCls} placeholder="Roy-Hart Central School District" />
                  </Field>
                </div>
                <Field label="Your name" htmlFor="contactName" required>
                  <input id="contactName" required autoComplete="name" value={form.contactName} onChange={(e) => set('contactName', e.target.value)} className={fieldCls} />
                </Field>
                <Field label="Role" htmlFor="role">
                  <input id="role" autoComplete="organization-title" value={form.role} onChange={(e) => set('role', e.target.value)} className={fieldCls} placeholder="Teacher, principal, counselor, purchasing…" />
                </Field>
                <Field label="Work email" htmlFor="email" required>
                  <input id="email" type="email" required autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} className={fieldCls} />
                </Field>
                <Field label="Phone" htmlFor="phone">
                  <input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} className={fieldCls} />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Shipping address" htmlFor="address" required={!isDistrict} hint="Where the printed manuals and workbooks should go.">
                    <textarea id="address" rows={2} required={!isDistrict} autoComplete="street-address" value={form.address} onChange={(e) => set('address', e.target.value)} className={fieldCls} />
                  </Field>
                </div>
              </div>
            </fieldset>

            {/* Payment */}
            <fieldset>
              <legend className="font-display text-2xl font-semibold text-cocoa">7. How would you like to pay?</legend>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {PAYMENT_OPTIONS.map(({ id, icon: Icon, title, text }) => (
                  <label key={id} className={choiceCls(form.payment === id)}>
                    <input type="radio" name="payment" value={id} checked={form.payment === id} onChange={() => set('payment', id)} className="sr-only" />
                    <Icon className="h-6 w-6 text-coral" />
                    <span className="mt-2 block font-display text-lg font-semibold text-cocoa">{title}</span>
                    <span className="block text-sm text-cocoa-soft">{text}</span>
                  </label>
                ))}
              </div>
              {form.payment === 'purchase_order' && (
                <div className="mt-4 max-w-xs">
                  <Field label="PO number (if you have one)" htmlFor="poNumber">
                    <input id="poNumber" value={form.poNumber} onChange={(e) => set('poNumber', e.target.value)} className={fieldCls} />
                  </Field>
                </div>
              )}
            </fieldset>

            <Field label="Anything else we should know?" htmlFor="notes" hint="How many classes per grade, start date, tax-exempt status, or questions.">
              <textarea id="notes" rows={4} value={form.notes} onChange={(e) => set('notes', e.target.value)} className={fieldCls} />
            </Field>

            {error && (
              <div role="alert" className="rounded-2xl border border-coral/40 bg-peach-soft/60 p-4 text-cocoa">
                <p className="font-semibold">{error}</p>
                <p className="mt-1 text-sm">
                  You can also{' '}
                  <a href={mailtoFallback} className="font-semibold text-coral underline underline-offset-4">
                    email your order to {SITE.contactEmail}
                  </a>
                  .
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4">
              <Button type="submit" size="lg" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : form.payment === 'quote' ? 'Request my quote' : 'Place order'}
              </Button>
              <p className="text-sm text-cocoa-soft">No payment is taken on this page.</p>
            </div>
          </form>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-cocoa/10 bg-paper p-6 shadow-card">
            <h2 className="font-display text-xl font-semibold text-cocoa">Order summary</h2>
            <dl className="mt-4 space-y-3 text-[15px]">
              <div className="flex justify-between gap-4">
                <dt className="text-cocoa-soft">Program</dt>
                <dd className="font-bold text-cocoa">{kit.name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-cocoa-soft">Grade {form.grades.length === 1 ? 'edition' : 'editions'}</dt>
                <dd className={clsx('text-right font-semibold', form.grades.length ? 'text-cocoa' : 'text-cocoa-soft')}>
                  {isDistrict && form.grades.length === 0 ? 'All four' : gradesLabel(form.grades)}
                </dd>
              </div>
              {!isDistrict && (
                <div className="flex justify-between gap-4">
                  <dt className="text-cocoa-soft">{isClassroom ? 'Classrooms' : 'Buildings'}</dt>
                  <dd className="font-semibold text-cocoa">{form.quantity}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-cocoa-soft">Hub access</dt>
                <dd className="font-semibold text-cocoa">{SITE.accessMonths} months</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-cocoa-soft">On-site PD</dt>
                <dd className="text-right font-semibold text-cocoa">
                  {pd ? `${pd.days} days · +${formatPrice(pd.price)}` : 'None'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-cocoa-soft">Site Assistant</dt>
                <dd className="text-right font-semibold text-cocoa">
                  {assistant ? `${assistant.name} · +${formatPrice(assistant.price)}` : 'None'}
                </dd>
              </div>
              {extraLines.map((l) => (
                <div key={l.id} className="flex justify-between gap-4">
                  <dt className="text-cocoa-soft">{l.qty} × {l.name}</dt>
                  <dd className="text-right font-semibold text-cocoa">+{formatPrice(l.subtotal)}</dd>
                </div>
              ))}
              {offer && (
                <div className="flex justify-between gap-4">
                  <dt className="text-cocoa-soft">{offer.name}</dt>
                  <dd className="text-right font-semibold text-coral">{offer.discountPercent}% off your quote</dd>
                </div>
              )}
              <div className="flex justify-between gap-4 border-t border-cocoa/10 pt-3">
                <dt className="font-display text-lg font-semibold text-cocoa">Estimated total</dt>
                <dd className="font-display text-2xl font-semibold text-cocoa">{total === null ? 'Quote' : formatPrice(total)}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-cocoa-soft">
              Shipping{pd ? ', PD travel' : ''} and applicable tax are added to the invoice. Tax-exempt schools: add your certificate in the notes.
              {offer && ` ${offer.fine}`}
            </p>
            <ul className="mt-5 space-y-2 text-sm text-cocoa">
              {kit.includes.slice(0, 5).map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mustard" aria-hidden="true" />
                  {line}
                </li>
              ))}
              {pd && (
                <li className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" aria-hidden="true" />
                  {pd.name}: {pd.days} days of on-site professional development
                </li>
              )}
            </ul>
            {kit.checkoutUrl && !pd && (
              <div className="mt-6 border-t border-cocoa/10 pt-5">
                <p className="text-sm text-cocoa-soft">Prefer to pay by card right now?</p>
                <ButtonLink href={kit.checkoutUrl} external variant="dark" className="mt-2 w-full">Pay online</ButtonLink>
              </div>
            )}
          </div>
        </aside>
      </Container>
    </Section>
  );
}
