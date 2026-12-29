// Builds index.html and one page per category. Run: node build.mjs
// To change photos: put .jpg/.png/.webp files in images/<slug>/ (first file = cover) and run again.
import { readdirSync, writeFileSync } from 'node:fs';

const cats = [
  ['armcuffs', 'Armcuffs', 'open cuffs, leaf spirals and stacked bands for the wrist and upper arm.'],
  ['chains', 'Chains', 'fine links, bold curbs and layered lengths.'],
  ['earrings', 'Earrings', 'hoops, drops, pearls and festive chandbalis.'],
  ['earcuffs', 'Earcuffs', 'slip-on shapes that follow the curve of the ear.'],
  ['mangalsutra', 'Mangalsutra', 'black beads and gold tones, from daily wear to festive.'],
  ['kada', 'Kada', 'slim everyday bangles and ornate statement kadas.'],
  ['rings', 'Rings', 'signets, stones and slender bands to stack.'],
  ['claw-clips', 'Claw clips', 'tortoiseshell, metal and beaded clips for every updo.'],
].map(([slug, name, line]) => ({ slug, name, line,
  pics: readdirSync(`images/${slug}`).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).sort().map(f => `images/${slug}/${f}`) }));

const arrow = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';
const logo = '<a class="logo" href="index.html" aria-label="MM Fashions home"><svg viewBox="0 0 40 28" aria-hidden="true"><path d="M2 26V3l9 13 9-13v23M20 3l9 13 9-13v23"/></svg><span>Fashions</span></a>';

const phones = ['9764973377', '9545973377'];
const insta = 'https://www.instagram.com/jewellerymmfashions4u9/';
const tel = n => `<a href="tel:+91${n}">+91 ${n.slice(0, 5)} ${n.slice(5)}</a>`;

const enquire = `<section class="enquire" id="enquire">
<div class="pitch"><h2>tell us what you're looking for.</h2>
<p>share the piece or the occasion, and we'll help you find it.</p>
<ul>
<li><span>call us</span>${phones.map(tel).join('')}</li>
<li><span>instagram</span><a href="${insta}" target="_blank" rel="noopener">@jewellerymmfashions4u9</a></li>
</ul></div>
<form id="ask" data-phone="91${phones[0]}">
<label for="name">your name</label><input id="name" name="name" autocomplete="name" maxlength="60" required>
<label for="want">what are you looking for?</label><select id="want" name="want">${cats.map(c => `<option>${c.name}</option>`).join('')}<option>Something else</option></select>
<label for="note">your requirement</label><textarea id="note" name="note" rows="3" maxlength="500" placeholder="style, occasion, quantity"></textarea>
<button class="btn wa" type="submit">send on WhatsApp</button>
<small>opens WhatsApp with your message typed. you press send.</small>
</form>
</section>`;

const page = (title, desc, cls, body) => `<!doctype html>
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
<link rel="stylesheet" href="style.css">
</head>
<body class="${cls}">
<header class="nav">${logo}
<nav aria-label="Main"><a class="home-link" href="index.html">home</a><a href="index.html#categories">categories</a><a href="index.html#looks">looks</a><a href="index.html#enquire">enquire</a></nav>
<a class="btn light" href="index.html#categories">view collection</a></header>
${body}
<footer><div class="foot">${logo}<ul>${cats.map(c => `<li><a href="${c.slug}.html">${c.name.toLowerCase()}</a></li>`).join('')}</ul></div>
<div class="reach">${phones.map(tel).join('')}<a href="https://wa.me/91${phones[0]}" target="_blank" rel="noopener">WhatsApp</a><a href="${insta}" target="_blank" rel="noopener">Instagram</a></div>
<p>© ${new Date().getFullYear()} MM Fashions. Sample photos shown in this draft.</p></footer>
</body>
</html>
`;

const card = c => `<a class="card" href="${c.slug}.html"><img src="${c.pics[0]}" alt="" loading="lazy"><span><b>${c.name}</b><i>${arrow}</i></span></a>`;
const looks = [
  ['images/chains/04.jpg', 'chains', 'one bold chain, nothing else.', 'see chains'],
  ['images/armcuffs/06.jpg', 'armcuffs', 'gold tones, wrist to shoulder.', 'see armcuffs'],
  ['images/mangalsutra/02.jpg', 'mangalsutra', 'black beads on festive colour.', 'see mangalsutra'],
];

writeFileSync('index.html', page('MM Fashions | Jewellery and hair accessories',
  'Armcuffs, chains, earrings, earcuffs, mangalsutra, kada, rings and claw clips from MM Fashions.', 'home', `<main>
<section class="hero">
<div class="copy"><h1>jewellery that finishes the look.</h1>
<p>armcuffs, chains, mangalsutra, kada and more. eight collections, chosen to be worn together.</p>
<div class="acts"><a class="btn dark" href="#categories">explore the collection</a><a class="link" href="#looks">see the looks ${arrow}</a></div></div>
<img class="model" src="images/hero.webp" alt="Woman seen from behind wearing gold-tone earrings, rings and a chain" fetchpriority="high">
</section>
<section class="panel" id="categories">
<div class="head"><h2>shop by category.</h2><p>pick a category to see every piece in it.</p></div>
<div class="grid">${cats.map(card).join('\n')}</div>
</section>
${enquire}
<section class="looks" id="looks">
<h2>worn well, worn together.</h2>
<div>${looks.map(([src, slug, line, cta]) => `<a href="${slug}.html"><img src="${src}" alt="" loading="lazy"><h3>${line}</h3><span class="link">${cta} ${arrow}</span></a>`).join('\n')}</div>
</section>
</main>
<script src="enquire.js"></script>`));

for (const c of cats) writeFileSync(`${c.slug}.html`, page(`${c.name} | MM Fashions`, `${c.name} from MM Fashions: ${c.line}`, 'cat', `<main>
<section class="title"><h1>${c.name.toLowerCase()}.</h1><p>${c.line}</p></section>
<section class="panel">
<nav class="tabs" aria-label="Categories">${cats.map(o => `<a href="${o.slug}.html"${o === c ? ' aria-current="page"' : ''}>${o.name}</a>`).join('')}</nav>
<div class="gallery">${c.pics.map((p, i) => `<button type="button" data-i="${i}" aria-label="Open ${c.name} photo ${i + 1} of ${c.pics.length}"><img src="${p}" alt="${c.name} photo ${i + 1}"${i > 3 ? ' loading="lazy"' : ''}></button>`).join('\n')}</div>
</section>
</main>
<dialog id="viewer" aria-label="${c.name} photo viewer"><img alt=""><p></p>
<button type="button" class="x" aria-label="Close"><svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15"/></svg></button>
<button type="button" class="prev" aria-label="Previous photo">${arrow}</button><button type="button" class="next" aria-label="Next photo">${arrow}</button></dialog>
<script src="gallery.js"></script>`));
