import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SITE_LAYOUT, mergeSiteContent, validateSiteContent } from '@workspace/site-content';

describe('site layout content', () => {
  it('accepts the default and rejects unknown looks or sections', () => {
    assert.equal(validateSiteContent('site.layout', DEFAULT_SITE_LAYOUT), null);
    assert.match(validateSiteContent('site.layout', { ...DEFAULT_SITE_LAYOUT, theme: 'neon' }) ?? '', /theme must be one of/);
    assert.match(validateSiteContent('site.layout', { ...DEFAULT_SITE_LAYOUT, homeSections: [{ id: 'hero', show: true }, { id: 'sidebar', show: true }] }) ?? '', /unknown homepage section/);
    assert.match(validateSiteContent('site.layout', { ...DEFAULT_SITE_LAYOUT, homeSections: [{ id: 'hero', show: true }] }) ?? '', /centers section/);
    assert.match(validateSiteContent('site.layout', { ...DEFAULT_SITE_LAYOUT, nav: [{ href: 'https://elsewhere.example', label: 'Out', show: true }] }) ?? '', /must be a path/);
  });

  it('merges a partial update into the current value', () => {
    const current = { ...DEFAULT_SITE_LAYOUT, theme: 'berry' };
    const { value, problem } = mergeSiteContent('site.layout', current, { corners: 'square', footer: { note: 'Go team!' } });
    assert.equal(problem, null);
    const v = value as typeof DEFAULT_SITE_LAYOUT;
    assert.equal(v.theme, 'berry');
    assert.equal(v.corners, 'square');
    assert.equal(v.footer.note, 'Go team!');
    assert.equal(v.footer.tagline, DEFAULT_SITE_LAYOUT.footer.tagline);
    assert.deepEqual(v.homeSections, DEFAULT_SITE_LAYOUT.homeSections);
  });

  it('refuses unknown fields, bad values and partial updates of list entries', () => {
    assert.match(mergeSiteContent('site.layout', DEFAULT_SITE_LAYOUT, { colour: 'red' }).problem ?? '', /no field "colour"/);
    assert.match(mergeSiteContent('site.layout', DEFAULT_SITE_LAYOUT, { theme: 'neon' }).problem ?? '', /theme must be one of/);
    assert.match(mergeSiteContent('home.centers', [], { title: 'x' }).problem ?? '', /cannot be partially updated/);
    assert.match(mergeSiteContent('site.layout', DEFAULT_SITE_LAYOUT, 'ocean').problem ?? '', /send an object/);
  });
});
