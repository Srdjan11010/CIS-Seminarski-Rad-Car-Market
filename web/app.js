const grid = document.getElementById('grid');
const empty = document.getElementById('empty');
const errorBox = document.getElementById('error');
const q = document.getElementById('q');
const yearSel = document.getElementById('year');
const reloadBtn = document.getElementById('reload');
document.getElementById('yearNow').textContent = new Date().getFullYear();

let data = [];

async function load() {
  errorBox.classList.add('hidden');
  empty.classList.add('hidden');
  grid.innerHTML = '';
  try {
    const res = await fetch('/api/cars', { headers: { 'Accept': 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
    render();
  } catch (e) {
    console.error('API error:', e);
    errorBox.textContent = `API error: ${e.message || e}`;
    errorBox.classList.remove('hidden');
  }
}

function render() {
  const term = q.value.trim().toLowerCase();
  const y = yearSel.value.trim();
  const filtered = data.filter(c => {
    const text = `${c.make} ${c.model}`.toLowerCase();
    const matchText = term ? text.includes(term) : true;
    const matchYear = y ? String(c.year) === y : true;
    return matchText && matchYear;
  });

  grid.innerHTML = '';
  if (filtered.length === 0) {
    empty.classList.remove('hidden');
    return;
  }

  for (const c of filtered) {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <h3>${c.make} ${c.model}</h3>
      <div class="meta"><span>God: ${c.year}</span></div>
      <div class="price">${Number(c.price).toLocaleString('sr-RS')} €</div>
      <div class="seller"><span>Prodavac:</span> ${c.seller || '-'}</div>
      <div class="seller"><span>Telefon:</span> ${c.phone || '-'}</div>
    `;
    grid.appendChild(card);
  }
}

q.addEventListener('input', render);
yearSel.addEventListener('change', render);
reloadBtn.addEventListener('click', load);

load();

