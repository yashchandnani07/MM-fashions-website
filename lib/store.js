// Catalogue and photo storage: Vercel Blob (private store) when connected, a local .data folder in development.
import { readFile, writeFile, mkdir, unlink } from 'node:fs/promises';
import { get, put, del } from '@vercel/blob';
import seed from '../data/seed.json' with { type: 'json' };

const blob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const local = () => !blob() && !process.env.VERCEL;
export const ready = () => blob() || local();
const need = () => { if (!ready()) throw new Error('Storage is not connected yet.'); };
const dir = new URL('../.data/', import.meta.url);

async function read(path) {
  if (blob()) {
    const r = await get(path, { access: 'private', useCache: false });
    return r ? Buffer.from(await new Response(r.stream).arrayBuffer()) : null;
  }
  if (!local()) return null;
  return readFile(new URL(path, dir)).catch(e => { if (e.code === 'ENOENT') return null; throw e; });
}

async function write(path, body, type) {
  need();
  if (blob()) return void await put(path, body, { access: 'private', contentType: type, allowOverwrite: true, addRandomSuffix: false });
  await mkdir(new URL('./', new URL(path, dir)), { recursive: true });
  await writeFile(new URL(path, dir), body);
}

export async function readCatalog() {
  const saved = await read('catalog.json');
  return saved ? JSON.parse(saved) : structuredClone(seed);
}
export const writeCatalog = c => write('catalog.json', JSON.stringify(c), 'application/json');
export const putImage = (name, body, type) => write(`img/${name}`, body, type);
export const readImage = name => read(`img/${name}`);
export async function deleteImage(url) {
  const name = /^\/api\/img\?f=([\w.-]+)$/.exec(url)?.[1];
  if (!name) return; // starter photos ship with the site and stay
  if (blob()) await del(`img/${name}`);
  else await unlink(new URL(`img/${name}`, dir)).catch(() => {});
}
