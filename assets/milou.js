// Leeftijd en verjaardag van Milou (geboren op 29 juni 2024)
{
  const nu = new Date(), vandaag = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate());
  let verjaardag = new Date(nu.getFullYear(), 5, 29);
  const jaar = nu.getFullYear() - 2024 - (vandaag < verjaardag ? 1 : 0);
  if (vandaag > verjaardag) verjaardag = new Date(nu.getFullYear() + 1, 5, 29);
  const dagen = Math.round((verjaardag - vandaag) / 864e5);
  const el = document.getElementById('leeftijd');
  el.textContent = dagen === 0
    ? `Hoera! Milou is vandaag ${jaar} geworden.`
    : `Ze is nu ${jaar} jaar. Nog ${dagen} ${dagen === 1 ? 'nachtje' : 'nachtjes'} slapen tot ze ${jaar + 1} wordt.`;
  el.hidden = false;
}

// Haar ogen volgen de muis of vinger
const milou = document.getElementById('milou');
const ogen = [...milou.querySelectorAll('.oog')].map(oog => ({ wit: oog.querySelector('ellipse'), pupil: oog.querySelector('.pupil') }));
function kijk(x, y) {
  for (const { wit, pupil } of ogen) {
    const b = wit.getBoundingClientRect();
    const dx = x - (b.left + b.width / 2), dy = y - (b.top + b.height / 2), d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 160);
    pupil.style.transform = `translate(${dx / d * 13 * k}px, ${dy / d * 5 * k}px)`;
  }
}
addEventListener('pointermove', e => kijk(e.clientX, e.clientY), { passive: true });
addEventListener('pointerdown', e => kijk(e.clientX, e.clientY), { passive: true });

// Aaien
const ballon = document.getElementById('ballon');
const geluiden = ['Miauw!', 'Prrrrr', 'Mrrrauw?', 'Prrt!'];
let beurt = 0, klok;
milou.addEventListener('click', () => {
  ballon.textContent = geluiden[beurt++ % geluiden.length];
  ballon.classList.add('toon');
  milou.classList.add('blij');
  clearTimeout(klok);
  klok = setTimeout(() => { ballon.classList.remove('toon'); milou.classList.remove('blij'); }, 1500);
});

// Ranglijst van het spel (top 10, snelste eerst). De scores staan op de hosting van het spel.
// Lukt ophalen niet (bijvoorbeeld op de testsite, waar geen PHP draait), dan blijft het blok verborgen.
const medailles = ['🥇', '🥈', '🥉'];
const tijd = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const datum = d => {
  const [j, m, dag] = String(d).split('-').map(Number);
  const dt = new Date(j, m - 1, dag);
  return isNaN(dt) ? '' : dt.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' });
};
function toonRanglijst(top) {
  const lijst = document.getElementById('scores');
  const rijen = top.filter(r => r && Number.isFinite(r.time)).slice(0, 10);
  lijst.replaceChildren(...rijen.map((r, i) => {
    const li = document.createElement('li');
    const cel = (klas, tekst) => { const s = document.createElement('span'); s.className = klas; s.textContent = tekst; li.append(s); };
    cel('plek', medailles[i] || `${i + 1}.`);
    cel('naam', String(r.name ?? ''));   // spelers kiezen hun naam zelf: alleen als tekst
    cel('tijd', tijd(r.time));
    cel('datum', datum(r.date));
    return li;
  }));
  lijst.hidden = rijen.length === 0;
  document.getElementById('leeg').hidden = rijen.length > 0;
  document.getElementById('ranglijst').hidden = false;
}
fetch('/game/api/scores.php', { cache: 'no-store' })
  .then(r => r.ok ? r.json() : Promise.reject(r.status))
  .then(d => { if (d && d.ok && Array.isArray(d.top)) toonRanglijst(d.top); })
  .catch(() => {});
