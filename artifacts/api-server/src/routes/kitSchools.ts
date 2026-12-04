/**
 * School login lookup for the Brightside kits site.
 *
 *   GET /kits/schools/:code                                        → { name, hubUrl, studioUrl, note } or 404
 *   GET /kits/schools/:code/resources                              → the printables library for that school's grades
 *   GET /kits/schools/:code/resources/:grade/:unit/:section/:name  → one file (PDF, PowerPoint…); ?download=1 saves it
 *
 * The list of schools lives in editable site content (`kits.schools`), so the
 * owner can add a school from the Teacher Command Center or the Site Assistant
 * without a deploy. Only the matching school is returned, never the whole list.
 * The library is the set of files under lesson-resources/ in the storage bucket
 * (see lib/lessonResources.ts), organised by grade edition and unit. A school
 * entry may name the grades it bought ("3,5"); a district entry leaves grades
 * empty and sees all four.
 */
import { Router, type IRouter, type Request, type Response } from 'express';
import { getSiteContent } from '../lib/siteContent';
import { parseFilename, parseFolder, parseGrades } from '../lib/lessonResources';
import { listLibrary, streamLibraryFile, type LessonResourceSection } from '../lib/lessonResourceStore';

const router: IRouter = Router();

export function normalizeCode(raw: unknown): string {
  return String(raw ?? '').trim().toUpperCase().replace(/\s+/g, '').slice(0, 40);
}

export function studioUrlFor(hubUrl: string): string {
  return `${hubUrl.replace(/\/+$/, '')}/studio/`;
}

async function findSchool(rawCode: unknown, res: Response) {
  const code = normalizeCode(rawCode);
  res.setHeader('Cache-Control', 'no-store');
  if (!code) { res.status(400).json({ error: 'Enter your school access code.' }); return null; }
  const schools = await getSiteContent('kits.schools');
  const school = schools.find((s) => normalizeCode(s.code) === code);
  if (!school) {
    res.status(404).json({ error: 'We could not find a school with that code. Check your welcome email, or contact us and we will look it up.' });
    return null;
  }
  return { code, school, grades: parseGrades((school as { grades?: unknown }).grades) };
}

router.get('/kits/schools/:code', async (req: Request, res: Response) => {
  const found = await findSchool(req.params.code, res);
  if (!found) return;
  const { school } = found;
  res.json({ name: school.name, hubUrl: school.hubUrl, studioUrl: studioUrlFor(school.hubUrl), note: school.note ?? '' });
});

router.get('/kits/schools/:code/resources', async (req: Request, res: Response) => {
  const found = await findSchool(req.params.code, res);
  if (!found) return;
  const withUrls = (section: LessonResourceSection) => ({
    ...section,
    files: section.files.map((file) => ({
      ...file,
      url: `/api/kits/schools/${encodeURIComponent(found.code)}/resources/${file.folder}/${encodeURIComponent(file.name)}`,
    })),
  });
  const grades = await listLibrary(found.grades);
  res.json({
    grades: grades.map((g) => ({
      ...g,
      program: withUrls(g.program),
      units: g.units.map((u) => ({ ...u, sections: u.sections.map(withUrls) })),
    })),
  });
});

router.get('/kits/schools/:code/resources/:grade/:unit/:section/:name', async (req: Request, res: Response) => {
  const found = await findSchool(req.params.code, res);
  if (!found) return;
  const folder = `${req.params.grade}/${req.params.unit}/${req.params.section}`;
  const parsed = parseFolder(folder);
  const name = parseFilename(req.params.name);
  if (!parsed || !name || !found.grades.includes(parsed.grade)) { res.status(404).json({ error: 'File not found' }); return; }
  await streamLibraryFile(folder, name, req, res);
});

export default router;
