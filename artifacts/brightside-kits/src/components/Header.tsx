import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Menu, X } from 'lucide-react';
import clsx from 'clsx';

import { ButtonLink, Container } from './ui';
import { SITE } from '@/config';
import { scrollToHash } from '@/lib/scroll';

/** Clicking the link for the section you are already looking at should still scroll to it. */
function rescrollIfSame(href: string) {
  const hash = href.slice(href.indexOf('#'));
  if (href.includes('#') && window.location.pathname + window.location.hash === href) scrollToHash(hash);
}

const NAV = [
  { href: '/#grades', label: 'Grade levels' },
  { href: '/#year', label: 'The year' },
  { href: '/#hub', label: 'The hub' },
  { href: '/#about', label: 'About' },
  { href: '/#pd', label: 'Professional development' },
  { href: '/programs', label: 'Programs & pricing' },
  { href: '/#faq', label: 'FAQ' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-cocoa/10 bg-cream/85 backdrop-blur">
      <Container className="flex h-18 items-center justify-between gap-4 py-2">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label={`${SITE.name} home`} onClick={() => setOpen(false)}>
          {/* shrink-0: in this flex row the wide nav would otherwise squeeze the logo narrower than its height allows. */}
          <img src="/logo-cloud.png" alt="" width={1200} height={785} className="h-12 w-auto shrink-0 sm:h-16" />
        </Link>

        <nav className="hidden items-center gap-5 xl:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => rescrollIfSame(item.href)}
              className={clsx(
                'whitespace-nowrap font-display text-[15px] font-medium text-cocoa-soft transition hover:text-cocoa',
                location === item.href && 'text-cocoa',
              )}
            >
              {item.label}
            </Link>
          ))}
          <ButtonLink href="/school-login" size="md" variant="ghost" className="whitespace-nowrap">School login</ButtonLink>
          <ButtonLink href="/order" size="md" className="whitespace-nowrap">Order a program</ButtonLink>
        </nav>

        <button
          type="button"
          className="rounded-full p-2 text-cocoa xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </Container>

      {open && (
        <nav id="mobile-nav" className="border-t border-cocoa/10 bg-cream xl:hidden" aria-label="Main">
          <Container className="flex flex-col gap-1 py-3">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => { setOpen(false); rescrollIfSame(item.href); }}
                className="rounded-lg px-3 py-3 font-display text-lg font-medium text-cocoa hover:bg-paper"
              >
                {item.label}
              </Link>
            ))}
            <ButtonLink href="/school-login" className="mt-2" variant="ghost" onClick={() => setOpen(false)}>
              School login
            </ButtonLink>
            <ButtonLink href="/order" className="mt-2" onClick={() => setOpen(false)}>
              Order a program
            </ButtonLink>
          </Container>
        </nav>
      )}
    </header>
  );
}
