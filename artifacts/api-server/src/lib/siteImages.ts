/**
 * Pictures teachers attach in the Site Assistant chat (a logo, a photo for the
 * homepage, a tile image). They are stored in the storage bucket under
 *   <PRIVATE_OBJECT_DIR>/site-images/<name>
 * and served publicly at /api/site-images/<name>, so a page can show one by
 * that address. Names are generated here, never taken from the upload, so an
 * address can only ever point inside this folder.
 */
import { randomUUID } from 'crypto';
import type { Response } from 'express';
import { objectStorageClient, parseObjectPath } from './objectStorage';

export const SITE_IMAGE_MAX_BYTES = 8 * 1024 * 1024;
export const SITE_IMAGE_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
};
const NAME_PATTERN = /^[a-z0-9]+-[a-f0-9]{8}\.(png|jpg|gif|webp)$/;
const URL_PREFIX = '/api/site-images/';

function root(): { bucketName: string; prefix: string } {
  const dir = process.env.PRIVATE_OBJECT_DIR || '';
  if (!dir) throw new Error('PRIVATE_OBJECT_DIR not set. Set it to a /bucket/folder path in your Google Cloud Storage bucket.');
  const { bucketName, objectName } = parseObjectPath(`${dir.replace(/\/+$/, '')}/site-images`);
  return { bucketName, prefix: objectName };
}

/** The content type the bytes really are, by their first bytes; null when not a supported image. */
export function sniffImageType(bytes: Buffer): string | null {
  const ascii = (start: number, end: number) => bytes.toString('ascii', start, end);
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length >= 6 && ['GIF87a', 'GIF89a'].includes(ascii(0, 6))) return 'image/gif';
  if (bytes.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  return null;
}

export function siteImageUrl(name: string): string {
  return `${URL_PREFIX}${name}`;
}

/** `/api/site-images/<name>` → name, or null for any other address. */
export function parseSiteImageUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !value.startsWith(URL_PREFIX)) return null;
  const name = value.slice(URL_PREFIX.length);
  return NAME_PATTERN.test(name) ? name : null;
}

/** Stores an image and returns its public address. Throws when the bytes are not a supported image. */
export async function saveSiteImage(bytes: Buffer): Promise<{ name: string; url: string; contentType: string; size: number }> {
  if (bytes.length < 1 || bytes.length > SITE_IMAGE_MAX_BYTES) throw new Error(`Choose a picture smaller than ${SITE_IMAGE_MAX_BYTES / 1024 / 1024} MB.`);
  const contentType = sniffImageType(bytes);
  if (!contentType) throw new Error('Choose a PNG, JPEG, GIF or WebP picture.');
  const name = `${Date.now().toString(36)}-${randomUUID().replace(/-/g, '').slice(0, 8)}.${SITE_IMAGE_TYPES[contentType]}`;
  const { bucketName, prefix } = root();
  await objectStorageClient.bucket(bucketName).file(`${prefix}/${name}`).save(bytes, {
    contentType,
    resumable: false,
    metadata: { cacheControl: 'public, max-age=31536000, immutable' },
  });
  return { name, url: siteImageUrl(name), contentType, size: bytes.length };
}

/** Reads an image back (for the assistant to look at); null when it does not exist. */
export async function readSiteImage(name: string): Promise<{ bytes: Buffer; contentType: string } | null> {
  if (!NAME_PATTERN.test(name)) return null;
  const { bucketName, prefix } = root();
  const file = objectStorageClient.bucket(bucketName).file(`${prefix}/${name}`);
  const [exists] = await file.exists();
  if (!exists) return null;
  const [bytes] = await file.download();
  return { bytes, contentType: sniffImageType(bytes) ?? 'application/octet-stream' };
}

/** Streams an image to the browser; 404 when it does not exist. */
export async function streamSiteImage(name: string, res: Response): Promise<void> {
  if (!NAME_PATTERN.test(name)) { res.status(404).json({ error: 'Not found' }); return; }
  const { bucketName, prefix } = root();
  const file = objectStorageClient.bucket(bucketName).file(`${prefix}/${name}`);
  const [exists] = await file.exists();
  if (!exists) { res.status(404).json({ error: 'Not found' }); return; }
  const [metadata] = await file.getMetadata();
  res.setHeader('Content-Type', String(metadata.contentType ?? 'application/octet-stream'));
  if (metadata.size) res.setHeader('Content-Length', String(metadata.size));
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const stream = file.createReadStream();
  stream.on('error', () => {
    if (!res.headersSent) res.status(502).end();
    else res.destroy();
  });
  res.on('close', () => stream.destroy());
  stream.pipe(res);
}
