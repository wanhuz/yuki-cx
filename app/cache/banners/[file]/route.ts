import fs from 'node:fs/promises';
import path from 'node:path';

const CACHE_DIR = process.env.BANNER_CACHE_DIR ?? path.resolve('data/cache/banners');
const TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.webp': 'image/webp',
};

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;           
  const safe = path.basename(file);       
  try {
    const data = await fs.readFile(path.join(CACHE_DIR, safe));
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': TYPES[path.extname(safe).toLowerCase()] ?? 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}