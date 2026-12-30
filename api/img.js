import { readImage } from '../lib/store.js';

const types = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export async function GET(request) {
  const name = new URL(request.url).searchParams.get('f') || '';
  const ext = /^[\w-]+\.(jpg|png|webp)$/.exec(name)?.[1];
  const body = ext && await readImage(name);
  if (!body) return new Response('Not found', { status: 404 });
  // names are never reused, so a photo can be cached for good
  return new Response(body, { headers: { 'content-type': types[ext], 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
}
