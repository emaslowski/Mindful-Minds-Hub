import { useSearch } from 'wouter';

import { ButtonLink, Container, Eyebrow, Heading, Section } from '@/components/ui';
import { BrainMark } from '@/components/KitArt';
import { ContactEmail } from '@/components/ContactEmail';
import { SITE, assistantPlan, gradesLabel, kitById, parseGrades, pdOption } from '@/config';

export default function Thanks() {
  const params = new URLSearchParams(useSearch());
  const reference = params.get('ref');
  const kit = kitById(params.get('kit'));
  const grades = parseGrades(params.get('grade'));
  const pd = pdOption(params.get('pd'));
  const assistant = assistantPlan(params.get('assistant'));
  const payment = params.get('payment');
  const fromStripe = params.has('session_id');
  const emailed = params.get('emailed') !== '0';

  const headline = fromStripe
    ? 'Payment received. Thank you!'
    : payment === 'quote'
      ? 'Your quote request is in.'
      : 'Your order is in.';

  const next = fromStripe
    ? 'We will email your receipt and reach out within two school days to arrange shipping and set up your hub accounts.'
    : payment === 'card'
      ? 'We will email a secure checkout link within two school days. Your program ships as soon as payment clears.'
      : payment === 'purchase_order'
        ? 'We will email a formal quote and invoice within two school days, along with a W-9 for your business office.'
        : 'We will email a quote within two school days. Reply to that email with any questions.';

  return (
    <Section>
      <Container className="max-w-2xl text-center">
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-peach-soft">
          <BrainMark size={72} />
        </div>
        <Eyebrow className="mt-6">Thank you</Eyebrow>
        <Heading as="h1" className="mt-2">{headline}</Heading>
        <p className="mt-5 text-lg text-cocoa-soft">
          {next}
          {pd && ' We will also reach out to confirm dates for your on-site professional development.'}
        </p>
        {(kit || reference) && (
          <dl className="mx-auto mt-8 grid max-w-md gap-3 rounded-2xl border border-cocoa/10 bg-paper p-6 text-left shadow-card">
            {kit && (
              <div className="flex justify-between gap-4">
                <dt className="text-cocoa-soft">Program</dt>
                <dd className="font-bold text-cocoa">{kit.name}</dd>
              </div>
            )}
            {grades.length > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-cocoa-soft">Grade {grades.length === 1 ? 'edition' : 'editions'}</dt>
                <dd className="font-semibold text-cocoa">{gradesLabel(grades)}</dd>
              </div>
            )}
            {pd && (
              <div className="flex justify-between gap-4">
                <dt className="text-cocoa-soft">Professional development</dt>
                <dd className="font-semibold text-cocoa">{pd.name}</dd>
              </div>
            )}
            {assistant && (
              <div className="flex justify-between gap-4">
                <dt className="text-cocoa-soft">Site Assistant</dt>
                <dd className="font-semibold text-cocoa">{assistant.name} plan</dd>
              </div>
            )}
            {reference && (
              <div className="flex justify-between gap-4">
                <dt className="text-cocoa-soft">Reference</dt>
                <dd className="font-mono font-semibold text-cocoa">{reference}</dd>
              </div>
            )}
          </dl>
        )}
        {!emailed && (
          <p role="status" className="mx-auto mt-6 max-w-md rounded-xl border border-mustard/60 bg-mustard-soft p-4 text-left text-sm text-cocoa">
            Your request was recorded{reference ? ` under reference ${reference}` : ''}, but our confirmation email could not be sent just now.
            If you have not heard from us within two school days, email us and mention your reference.
          </p>
        )}
        <p className="mt-8 text-cocoa-soft">Questions in the meantime?</p>
        <ContactEmail className="mx-auto mt-3 max-w-lg text-left" />
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" variant="dark">Back to home</ButtonLink>
          <ButtonLink href={SITE.hubUrl} external variant="ghost">Visit the hub</ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
