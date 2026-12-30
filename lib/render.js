// Page templates. All catalogue text is escaped before it goes into HTML.
const esc = t => String(t ?? '').replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
const listing = names => names.join(', ').toLowerCase().replace(/^./, ch => ch.toUpperCase());
const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const count = n => `${words[n] ?? n} collection${n === 1 ? '' : 's'}`;

const arrow = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';
const logo = '<a class="logo" href="/" aria-label="MM Fashions home"><svg viewBox="0 0 40 28" aria-hidden="true"><path d="M2 26V3l9 13 9-13v23M20 3l9 13 9-13v23"/></svg><span>Fashions</span></a>';

const phones = ['9764973377', '9545973377'];
const insta = 'https://www.instagram.com/jewellerymmfashions4u9/';
const tel = n => `<a href="tel:+91${n}">+91 ${n.slice(0, 5)} ${n.slice(5)}</a>`;

const enquire = cats => `<section class="enquire" id="enquire">
<div class="pitch"><h2>Tell us what you're looking for.</h2>
<p>Share the piece or the occasion, and we'll help you find it.</p>
<ul>
<li><span>Call us</span>${phones.map(tel).join('')}</li>
<li><span>Instagram</span><a href="${insta}" target="_blank" rel="noopener">@jewellerymmfashions4u9</a></li>
</ul></div>
<form id="ask" data-phone="91${phones[0]}">
<label for="name">Your name</label><input id="name" name="name" autocomplete="name" maxlength="60" required>
<label for="want">What are you looking for?</label><select id="want" name="want">${cats.map(c => `<option>${esc(c.name)}</option>`).join('')}<option>Something else</option></select>
<label for="note">Your requirement</label><textarea id="note" name="note" rows="3" maxlength="500" placeholder="Style, occasion, quantity"></textarea>
<button class="btn wa" type="submit">Send on WhatsApp</button>
<small>Opens WhatsApp with your message typed. You press send.</small>
</form>
</section>`;

const page = (cats, title, desc, cls, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#006994">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Geist:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/style.css">
</head>
<body class="${cls}">
<header class="nav">${logo}
<nav aria-label="Main"><a class="home-link" href="/">Home</a><a href="/#categories">Categories</a><a href="/#looks">Looks</a><a href="/#enquire">Enquire</a></nav>
<a class="btn light" href="/#categories">View collection</a></header>
${body}
<footer><div class="foot">${logo}<ul>${cats.map(c => `<li><a href="/${c.slug}.html">${esc(c.name)}</a></li>`).join('')}</ul></div>
<div class="reach">${phones.map(tel).join('')}<a href="https://wa.me/91${phones[0]}" target="_blank" rel="noopener">WhatsApp</a><a href="${insta}" target="_blank" rel="noopener">Instagram</a></div>
<p>© ${new Date().getFullYear()} MM Fashions.</p></footer>
</body>
</html>
`;

const card = c => `<a class="card" href="/${c.slug}.html">${c.products[0] ? `<img src="${esc(c.products[0].img)}" alt="" loading="lazy">` : '<div class="blank">Photos coming soon</div>'}<span><b>${esc(c.name)}</b><i>${arrow}</i></span></a>`;
const looks = [
  ['/images/chains/04.jpg', 'chains', 'One bold chain, nothing else.', 'See chains'],
  ['/images/armcuffs/06.jpg', 'armcuffs', 'Gold tones, wrist to shoulder.', 'See armcuffs'],
  ['/images/mangalsutra/02.jpg', 'mangalsutra', 'Black beads on festive colour.', 'See mangalsutra'],
];

export function home({ cats }) {
  return page(cats, 'MM Fashions | Jewellery and hair accessories',
    esc(`${listing(cats.map(c => c.name))} from MM Fashions.`), 'home', `<main>
<section class="hero">
<div class="copy"><h1>Jewellery that finishes the look.</h1>
<p>${esc(listing(cats.slice(0, 4).map(c => c.name)))} and more. ${count(cats.length)}, chosen to be worn together.</p>
<div class="acts"><a class="btn dark" href="#categories">Explore the collection</a><a class="link" href="#looks">See the looks ${arrow}</a></div></div>
<img class="model" src="/images/hero.webp" alt="Woman seen from behind wearing gold-tone earrings, rings and a chain" fetchpriority="high">
</section>
<section class="panel" id="categories">
<div class="head"><h2>Shop by category.</h2><p>Pick a category to see every piece in it.</p></div>
<div class="grid">${cats.map(card).join('\n')}</div>
</section>
${enquire(cats)}
<section class="looks" id="looks">
<h2>Worn well, worn together.</h2>
<div>${looks.filter(l => cats.some(c => c.slug === l[1])).map(([src, slug, line, cta]) => `<a href="/${slug}.html"><img src="${src}" alt="" loading="lazy"><h3>${line}</h3><span class="link">${cta} ${arrow}</span></a>`).join('\n')}</div>
</section>
</main>
<script src="/enquire.js"></script>`);
}

export function category({ cats }, slug) {
  const c = cats.find(o => o.slug === slug);
  if (!c) return null;
  return page(cats, `${esc(c.name)} | MM Fashions`, esc(`${c.name} from MM Fashions. ${c.line}`), 'cat', `<main>
<section class="title"><h1>${esc(c.name)}.</h1><p>${esc(c.line)}</p></section>
<section class="panel">
<nav class="tabs" aria-label="Categories">${cats.map(o => `<a href="/${o.slug}.html"${o === c ? ' aria-current="page"' : ''}>${esc(o.name)}</a>`).join('')}</nav>
${c.products.length ? `<div class="gallery">${c.products.map((p, i) => `<button type="button" data-i="${i}" aria-label="Open ${esc(p.name || c.name)} photo ${i + 1} of ${c.products.length}"><img src="${esc(p.img)}" alt="${esc(p.name || `${c.name} photo ${i + 1}`)}"${i > 3 ? ' loading="lazy"' : ''}>${p.name ? `<span>${esc(p.name)}</span>` : ''}</button>`).join('\n')}</div>` : '<p class="none">New pieces are coming soon.</p>'}
</section>
</main>
<dialog id="viewer" aria-label="${esc(c.name)} photo viewer"><img alt=""><p></p>
<button type="button" class="x" aria-label="Close"><svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15"/></svg></button>
<button type="button" class="prev" aria-label="Previous photo">${arrow}</button><button type="button" class="next" aria-label="Next photo">${arrow}</button></dialog>
<script src="/gallery.js"></script>`);
}
