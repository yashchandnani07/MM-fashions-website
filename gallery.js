const thumbs = [...document.querySelectorAll('.gallery button')];
const box = document.getElementById('viewer');
const big = box.querySelector('img'), count = box.querySelector('p');
let at = 0, touch = 0;
const show = i => {
  at = (i + thumbs.length) % thumbs.length;
  const t = thumbs[at].querySelector('img');
  big.src = t.src; big.alt = t.alt;
  const name = thumbs[at].querySelector('span')?.textContent;
  count.textContent = `${name ? name + '  ·  ' : ''}${at + 1} / ${thumbs.length}`;
};
thumbs.forEach((t, i) => t.addEventListener('click', () => { show(i); box.showModal(); }));
box.querySelector('.x').onclick = () => box.close();
box.querySelector('.prev').onclick = () => show(at - 1);
box.querySelector('.next').onclick = () => show(at + 1);
box.addEventListener('click', e => { if (e.target === box) box.close(); });
box.addEventListener('close', () => thumbs[at].focus());
box.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') show(at - 1);
  if (e.key === 'ArrowRight') show(at + 1);
});
box.addEventListener('touchstart', e => { touch = e.changedTouches[0].clientX; }, { passive: true });
box.addEventListener('touchend', e => {
  const d = e.changedTouches[0].clientX - touch;
  if (Math.abs(d) > 50) show(at + (d < 0 ? 1 : -1));
});
// keep the current category tab in view on phones
const tab = document.querySelector(".tabs [aria-current]");
tab.parentElement.scrollLeft = tab.offsetLeft - (tab.parentElement.clientWidth - tab.offsetWidth) / 2;
