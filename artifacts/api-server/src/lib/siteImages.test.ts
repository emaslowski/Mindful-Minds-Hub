import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseSiteImageUrl, siteImageUrl, sniffImageType } from './siteImages';

describe('site images', () => {
  it('recognises supported image bytes and nothing else', () => {
    assert.equal(sniffImageType(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0])), 'image/png');
    assert.equal(sniffImageType(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0])), 'image/jpeg');
    assert.equal(sniffImageType(Buffer.from('GIF89a......')), 'image/gif');
    assert.equal(sniffImageType(Buffer.from('RIFF....WEBPVP8 ')), 'image/webp');
    assert.equal(sniffImageType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')), null);
    assert.equal(sniffImageType(Buffer.from('%PDF-1.4')), null);
    assert.equal(sniffImageType(Buffer.alloc(0)), null);
  });

  it('only accepts addresses of its own generated names', () => {
    const name = 'm3x1k2-0a1b2c3d.png';
    assert.equal(siteImageUrl(name), '/api/site-images/m3x1k2-0a1b2c3d.png');
    assert.equal(parseSiteImageUrl('/api/site-images/m3x1k2-0a1b2c3d.png'), name);
    assert.equal(parseSiteImageUrl('/api/site-images/m3x1k2-0a1b2c3d.jpg'), 'm3x1k2-0a1b2c3d.jpg');
    assert.equal(parseSiteImageUrl('/api/site-images/../secrets.png'), null);
    assert.equal(parseSiteImageUrl('/api/site-images/logo.png'), null);
    assert.equal(parseSiteImageUrl('https://elsewhere.example/x.png'), null);
    assert.equal(parseSiteImageUrl('/assets/bright/tile-1.jpg'), null);
    assert.equal(parseSiteImageUrl(42), null);
  });
});
