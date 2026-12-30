import { readCatalog } from '../lib/store.js';
import { home, category } from '../lib/render.js';

export async function GET(request) {
  const url = new URL(request.url);
  const p = url.searchParams.get('p') || url.pathname.slice(1).replace(/\.html$/, '') || 'index';
  const data = await readCatalog();
  const html = p === 'index' ? home(data) : category(data, p);
  return new Response(html ?? '<!doctype html><title>Not found</title><p>Page not found. <a href="/">Go home</a></p>', {
    status: html ? 200 : 404,
    // browsers always ask again; Vercel's edge keeps a copy for a few seconds
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', 'vercel-cdn-cache-control': 'max-age=10' },
  });
}
