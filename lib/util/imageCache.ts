// lib/util/imageCache.ts
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const CACHE_DIR = process.env.BANNER_CACHE_DIR ?? path.resolve('data/cache/banners');

// Dedupe concurrent downloads of the same URL within this process
const inflight = new Map<string, Promise<string>>();

export function cacheImage(remoteUrl: string): Promise<string> {
  const existing = inflight.get(remoteUrl);
  if (existing) return existing;

  const p = doCache(remoteUrl).finally(() => inflight.delete(remoteUrl));
  inflight.set(remoteUrl, p);
  return p;
}

async function doCache(remoteUrl: string): Promise<string> {
  await fs.mkdir(CACHE_DIR, { recursive: true });

  const ext = path.extname(new URL(remoteUrl).pathname) || '.jpg';
  const hash = crypto.createHash('sha1').update(remoteUrl).digest('hex');
  const filename = `${hash}${ext}`;
  const filepath = path.join(CACHE_DIR, filename);
  const publicPath = `/cache/banners/${filename}`;

  // Already cached (and non-trivially sized)? Skip download.
  try {
    const stat = await fs.stat(filepath);
    if (stat.size > 1024) return publicPath;
    await fs.unlink(filepath); // tiny/corrupt leftover, re-download
  } catch {}

  const res = await fetch(remoteUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      Referer: new URL(remoteUrl).origin, // helps with hotlink protection
    },
  });
  if (!res.ok) throw new Error(`Failed to download ${remoteUrl}: ${res.status}`);

  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.startsWith('image/')) {
    throw new Error(`Not an image (${contentType}): ${remoteUrl}`);
  }

  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1024) throw new Error(`Image too small: ${remoteUrl}`);

  // Write to a unique temp file, then rename (atomic on the same filesystem)
  const tmp = `${filepath}.${crypto.randomUUID()}.tmp`;
  try {
    await fs.writeFile(tmp, buf);
    await fs.rename(tmp, filepath);
  } catch (e) {
    await fs.unlink(tmp).catch(() => {});
    throw e;
  }

  return publicPath;
}