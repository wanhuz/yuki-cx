// lib/util/imageCache.ts
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const CACHE_DIR = process.env.BANNER_CACHE_DIR ?? path.resolve('data/cache/banners');

export async function cacheImage(remoteUrl: string): Promise<string> {
  await fs.mkdir(CACHE_DIR, { recursive: true });

  const ext = path.extname(new URL(remoteUrl).pathname) || '.jpg';
  const hash = crypto.createHash('sha1').update(remoteUrl).digest('hex');
  const filename = `${hash}${ext}`;
  const filepath = path.join(CACHE_DIR, filename);

  // Already cached? Skip download.
  try {
    await fs.access(filepath);
    return `/cache/banners/${filename}`;
  } catch {}

  const res = await fetch(remoteUrl);
  if (!res.ok) throw new Error(`Failed to download ${remoteUrl}: ${res.status}`);

  await fs.writeFile(filepath, Buffer.from(await res.arrayBuffer()));
  return `/cache/banners/${filename}`;
}