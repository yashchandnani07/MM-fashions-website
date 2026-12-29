const form = document.getElementById('ask');
form.addEventListener('submit', e => {
  e.preventDefault();
  const { name, want, note } = Object.fromEntries(new FormData(form));
  const text = [`Hi MM Fashions, I'm ${name.trim()}.`, `I'm looking for: ${want}`, note.trim()].filter(Boolean).join('\n');
  window.open(`https://wa.me/${form.dataset.phone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});
