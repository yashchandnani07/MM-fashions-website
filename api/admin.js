// Admin API. The password comes from the ADMIN_PASSWORD environment variable and is never stored in the code.
import { createHash, createHmac, timingSafeEqual, randomUUID } from 'node:crypto';
import { readCatalog, writeCatalog, putImage, deleteImage, ready } from '../lib/store.js';

const DAY = 864e5;
const hash = t => createHash('sha256').update(String(t)).digest();
const same = (a, b) => timingSafeEqual(hash(a), hash(b));
const sign = exp => createHmac('sha256', process.env.ADMIN_PASSWORD).update(`mm-admin:${exp}`).digest('hex');
const json = (body, status = 200, headers = {}) => Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } });
const fail = (msg, status = 400) => { throw Object.assign(new Error(msg), { status }); };
const cookie = (request, value, age) =>
  `mm_admin=${value}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${age}${new URL(request.url).protocol === 'https:' || process.env.VERCEL ? '; Secure' : ''}`;

function signedIn(request) {
  const [exp, mac] = (/(?:^|;\s*)mm_admin=([^;]+)/.exec(request.headers.get('cookie') || '')?.[1] || '').split('.');
  return Boolean(mac) && Number(exp) > Date.now() && same(mac, sign(exp));
}

const text = (v, max, what) => {
  const t = String(v ?? '').trim().slice(0, max);
  if (what && !t) fail(`${what} is required.`);
  return t;
};
const findCat = (data, slug) => data.cats.find(c => c.slug === slug) || fail('That category no longer exists.', 404);
const findAt = (list, id) => { const i = list.findIndex(p => p.id === id); return i < 0 ? fail('That product no longer exists.', 404) : i; };
const shift = (list, i, by) => {
  const j = Math.max(0, Math.min(list.length - 1, i + by));
  list.splice(j, 0, ...list.splice(i, 1));
};

const actions = {
  addCategory(data, { name, line }) {
    name = text(name, 40, 'Name');
    let slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'category';
    if (['index', 'upload', 'api', 'images'].includes(slug) || data.cats.some(c => c.slug === slug)) slug += `-${randomUUID().slice(0, 4)}`;
    data.cats.push({ slug, name, line: text(line, 160), products: [] });
  },
  editCategory(data, { slug, name, line }) {
    Object.assign(findCat(data, slug), { name: text(name, 40, 'Name'), line: text(line, 160) });
  },
  moveCategory(data, { slug, by }) {
    shift(data.cats, data.cats.indexOf(findCat(data, slug)), Math.sign(by));
  },
  deleteCategory(data, { slug }) {
    const [gone] = data.cats.splice(data.cats.indexOf(findCat(data, slug)), 1);
    return gone.products.map(p => p.img);
  },
  editProduct(data, { slug, id, name, to }) {
    const cat = findCat(data, slug), i = findAt(cat.products, id);
    cat.products[i].name = text(name, 60);
    if (to && to !== slug) findCat(data, to).products.push(...cat.products.splice(i, 1));
  },
  moveProduct(data, { slug, id, by }) {
    const list = findCat(data, slug).products;
    shift(list, findAt(list, id), by === 'first' ? -list.length : Math.sign(by));
  },
  deleteProduct(data, { slug, id }) {
    const list = findCat(data, slug).products;
    return list.splice(findAt(list, id), 1).map(p => p.img);
  },
};

// Upload: the request body is the image; adds a product, or replaces the photo of product `id`.
async function upload(request, q) {
  const body = Buffer.from(await request.arrayBuffer());
  if (body.length > 4e6) fail('Photo is too large.', 413);
  const ext = body.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'jpg'
    : body.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' ? 'png'
    : body.toString('latin1', 0, 4) === 'RIFF' && body.toString('latin1', 8, 12) === 'WEBP' ? 'webp'
    : fail('Only JPG, PNG or WebP photos can be uploaded.', 415);
  const data = await readCatalog();
  const cat = findCat(data, q.get('slug'));
  const id = q.get('id');
  const at = id ? findAt(cat.products, id) : -1;
  const file = `${randomUUID()}.${ext}`;
  await putImage(file, body, `image/${ext === 'jpg' ? 'jpeg' : ext}`);
  const img = `/api/img?f=${file}`;
  let old;
  if (at < 0) cat.products.push({ id: randomUUID(), img, name: text(q.get('name'), 60) });
  else { old = cat.products[at].img; cat.products[at].img = img; }
  await writeCatalog(data);
  if (old) await deleteImage(old);
  return json(data);
}

async function handle(request) {
  if (!process.env.ADMIN_PASSWORD) fail('Admin access is not set up yet: ADMIN_PASSWORD is missing.', 503);
  const q = new URL(request.url).searchParams;
  if (request.method === 'GET') {
    if (!signedIn(request)) fail('Please sign in.', 401);
    return json(await readCatalog());
  }
  // browsers can't send these headers cross-site without permission, which blocks forged requests
  if (request.headers.get('x-mm-admin') !== '1') fail('Bad request.', 403);
  if (q.get('action') === 'upload') {
    if (!signedIn(request)) fail('Please sign in.', 401);
    if (!ready()) fail('Storage is not connected yet.', 503);
    return upload(request, q);
  }
  const input = await request.json().catch(() => fail('Bad request.'));
  if (input.action === 'login') {
    if (!same(input.password, process.env.ADMIN_PASSWORD)) {
      await new Promise(r => setTimeout(r, 1500));
      fail('Wrong password.', 401);
    }
    const exp = Date.now() + DAY;
    return json({ ok: true }, 200, { 'set-cookie': cookie(request, `${exp}.${sign(exp)}`, DAY / 1000) });
  }
  if (input.action === 'logout') return json({ ok: true }, 200, { 'set-cookie': cookie(request, '', 0) });
  if (!signedIn(request)) fail('Please sign in.', 401);
  if (!Object.hasOwn(actions, input.action)) fail('Unknown action.');
  if (!ready()) fail('Storage is not connected yet.', 503);
  const data = await readCatalog();
  const removed = actions[input.action](data, input) || [];
  await writeCatalog(data);
  await Promise.all(removed.map(deleteImage));
  return json(data);
}

const run = request => handle(request).catch(e => {
  if (!e.status) console.error(e);
  return json({ error: e.status ? e.message : 'Something went wrong. Please try again.' }, e.status || 500);
});
export const GET = run;
export const POST = run;
