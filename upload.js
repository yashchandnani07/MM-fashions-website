const $ = s => document.querySelector(s);
let data, current, busy = false, timer;

// all catalogue text goes in as text nodes, never as HTML
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};
const say = (text, bad) => {
  clearTimeout(timer);
  $('#msg').textContent = text;
  $('#msg').className = bad ? 'bad' : '';
  if (text && !bad) timer = setTimeout(() => say(''), 3000);
};
const show = signedIn => { $('#login').hidden = signedIn; $('#app').hidden = !signedIn; };

async function api(body, query = '') {
  const file = body instanceof Blob;
  const res = await fetch('/api/admin' + query, body === undefined ? {} : {
    method: 'POST',
    headers: { 'x-mm-admin': '1', 'content-type': file ? body.type : 'application/json' },
    body: file ? body : JSON.stringify(body),
  });
  const out = await res.json().catch(() => ({ error: 'The server did not respond properly.' }));
  if (!res.ok) {
    if (res.status === 401 && body?.action !== 'login') show(false);
    throw new Error(out.error);
  }
  return out;
}

// one change at a time, so two saves never overwrite each other
async function run(job, done = 'Saved. The site updates in a few seconds.') {
  if (busy) return say('Still saving, one moment.');
  busy = true;
  say('Saving…');
  try { await job(); say(done); }
  catch (e) { say(e.message, true); }
  busy = false;
}
const act = (body, done) => run(async () => { data = await api(body); render(); }, done);

// shrink photos in the browser so uploads are quick and pages load fast
async function shrink(file) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => { throw new Error(`${file.name} is not a photo this browser can read.`); });
  const k = Math.min(1, 1400 / Math.max(img.width, img.height));
  const c = el('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.84));
}
const send = async (file, params) => { data = await api(await shrink(file), '?' + new URLSearchParams({ action: 'upload', ...params })); };

const picker = (multiple, onpick) => el('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', multiple,
  onchange: e => { const files = [...e.target.files]; e.target.value = ''; if (files.length) onpick(files); } });
const button = (text, onclick, props = {}) => el('button', { type: 'button', textContent: text, onclick, ...props });
const field = (label, input) => el('label', {}, label, input);

function product(cat, p, i) {
  const slug = cat.slug, id = p.id;
  const name = el('input', { value: p.name, maxLength: 60, placeholder: 'Product name (optional)', ariaLabel: 'Product name',
    onchange: () => act({ action: 'editProduct', slug, id, name: name.value }) });
  const move = el('select', { ariaLabel: 'Category', onchange: () => act({ action: 'editProduct', slug, id, name: name.value, to: move.value }) },
    ...data.cats.map(c => el('option', { value: c.slug, textContent: c.name, selected: c.slug === slug })));
  const replace = picker(false, ([f]) => run(async () => { await send(f, { slug, id }); render(); }));
  replace.hidden = true;
  return el('div', { className: 'product' },
    el('img', { src: p.img, alt: p.name || `Photo ${i + 1}`, loading: 'lazy' }), name, move,
    el('div', { className: 'row' },
      button('← Earlier', () => act({ action: 'moveProduct', slug, id, by: -1 }), { disabled: i === 0 }),
      button('Later →', () => act({ action: 'moveProduct', slug, id, by: 1 }), { disabled: i === cat.products.length - 1 })),
    el('div', { className: 'row' },
      button(i === 0 ? 'Cover photo' : 'Make cover', () => act({ action: 'moveProduct', slug, id, by: 'first' }), { disabled: i === 0 }),
      button('Change photo', () => replace.click())),
    button('Delete', () => confirm(`Delete ${p.name || 'this product'}? This can't be undone.`) && act({ action: 'deleteProduct', slug, id }), { className: 'danger' }),
    replace);
}

function render() {
  const cat = data.cats.find(c => c.slug === current) || data.cats[0];
  current = cat?.slug;
  $('#cats').replaceChildren(...data.cats.map(c => el('li', {},
    el('button', { type: 'button', ariaCurrent: String(c === cat), onclick: () => { current = c.slug; render(); } }, c.name, el('span', { textContent: c.products.length })))));
  if (!cat) return $('#detail').replaceChildren(el('p', { textContent: 'Add your first category to begin.' }));
  const slug = cat.slug, i = data.cats.indexOf(cat);
  const name = el('input', { value: cat.name, maxLength: 40, required: true });
  const line = el('input', { value: cat.line, maxLength: 160 });
  $('#detail').replaceChildren(
    el('form', { onsubmit: e => { e.preventDefault(); act({ action: 'editCategory', slug, name: name.value, line: line.value }); } },
      el('div', { className: 'row' }, field('Category name', name), field('Short description', line)),
      el('div', { className: 'row' },
        el('button', { className: 'primary', textContent: 'Save category' }),
        button('Move up', () => act({ action: 'moveCategory', slug, by: -1 }), { disabled: i === 0 }),
        button('Move down', () => act({ action: 'moveCategory', slug, by: 1 }), { disabled: i === data.cats.length - 1 }),
        button('Delete category', () => confirm(`Delete "${cat.name}" and its ${cat.products.length} products? This can't be undone.`) && act({ action: 'deleteCategory', slug }), { className: 'danger' }))),
    el('label', { className: 'drop' }, `Add products to ${cat.name}: choose one or more photos`,
      picker(true, files => run(async () => {
        for (const [n, f] of files.entries()) {
          say(`Uploading ${n + 1} of ${files.length}…`);
          await send(f, { slug });
          render();
        }
      }, 'Uploaded.'))),
    el('div', { className: 'products' }, ...cat.products.map((p, n) => product(cat, p, n))));
}

$('#login').onsubmit = async e => {
  e.preventDefault();
  try {
    say('Signing in…');
    await api({ action: 'login', password: $('#password').value });
    $('#password').value = '';
    data = await api();
    say(''); show(true); render();
  } catch (err) { say(err.message, true); }
};
$('#add-cat').onsubmit = e => {
  e.preventDefault();
  run(async () => {
    data = await api({ action: 'addCategory', name: $('#new-name').value, line: $('#new-line').value });
    current = data.cats.at(-1).slug;
    e.target.reset();
    render();
  }, 'Category added.');
};
$('#logout').onclick = async () => { await api({ action: 'logout' }).catch(() => {}); show(false); };

api().then(d => { data = d; show(true); render(); }).catch(e => { show(false); if (e.message !== 'Please sign in.') say(e.message, true); });
