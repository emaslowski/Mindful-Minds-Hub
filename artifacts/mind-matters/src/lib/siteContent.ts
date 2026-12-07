/**
 * Editable site content for the main site.
 *
 * `useSiteContent('home.hero')` returns the teacher's override when one
 * exists, otherwise the default from @workspace/site-content. Pages render
 * immediately with the default and switch to the override once loaded, so a
 * failed or slow request never blanks a page.
 */
import { useQuery } from '@tanstack/react-query';
import {
  DEFAULT_SITE_LAYOUT, HERO_ALIGNS, HOME_SECTION_IDS, SITE_CONTENT, SITE_CORNERS, SITE_HEADING_FONTS, SITE_THEMES,
  type SiteContentKey, type SiteContentValue, type SiteContentValues, type SiteLayout,
} from '@workspace/site-content';

async function fetchOverrides(): Promise<SiteContentValues> {
  const res = await fetch('/api/public/site-content', { credentials: 'include' });
  if (!res.ok) return {};
  const body = (await res.json()) as { values?: SiteContentValues };
  return body.values ?? {};
}

export function useSiteContentOverrides() {
  return useQuery({
    queryKey: ['site-content'],
    queryFn: fetchOverrides,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useSiteContent<K extends SiteContentKey>(key: K): SiteContentValue<K> {
  const { data } = useSiteContentOverrides();
  return (data?.[key] ?? SITE_CONTENT[key].default) as SiteContentValue<K>;
}

/**
 * The layout entry with anything unknown replaced by the default, so an old
 * or hand-edited value can never break a page: unknown theme names fall back,
 * missing homepage sections are appended (hidden ones stay hidden).
 */
export function useSiteLayout(): SiteLayout {
  const raw = useSiteContent('site.layout');
  const d = DEFAULT_SITE_LAYOUT;
  const pick = (value: string, allowed: readonly string[], fallback: string) => (allowed.includes(value) ? value : fallback);
  const known = (raw.homeSections ?? []).filter((s) => (HOME_SECTION_IDS as readonly string[]).includes(s.id));
  const seen = new Set(known.map((s) => s.id));
  const homeSections = [...known, ...d.homeSections.filter((s) => !seen.has(s.id))];
  return {
    theme: pick(raw.theme, SITE_THEMES, d.theme),
    corners: pick(raw.corners, SITE_CORNERS, d.corners),
    headingFont: pick(raw.headingFont, SITE_HEADING_FONTS, d.headingFont),
    heroAlign: pick(raw.heroAlign ?? d.heroAlign, HERO_ALIGNS, d.heroAlign),
    homeSections,
    nav: (raw.nav ?? d.nav).filter((l) => typeof l.href === 'string' && l.href.startsWith('/') && l.label),
    headerButtons: { ...d.headerButtons, ...(raw.headerButtons ?? {}) },
    footer: { ...d.footer, ...(raw.footer ?? {}) },
  };
}
