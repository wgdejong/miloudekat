// Teksten staan in taal.js (t = de teksten in de gekozen taal)

// Leeftijd en verjaardag van Milou (geboren op 29 juni 2024)
function toonLeeftijd() {
  const nu = new Date(), vandaag = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate());
  let verjaardag = new Date(nu.getFullYear(), 5, 29);
  const jaar = nu.getFullYear() - 2024 - (vandaag < verjaardag ? 1 : 0);
  if (vandaag > verjaardag) verjaardag = new Date(nu.getFullYear() + 1, 5, 29);
  const dagen = Math.round((verjaardag - vandaag) / 864e5);
  const el = document.getElementById('leeftijd');
  el.textContent = dagen === 0
    ? t.jarig(jaar)
    : t.leeftijd(jaar, dagen);
  el.hidden = false;
}
toonLeeftijd();
addEventListener('taalwissel', toonLeeftijd);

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

// ---------- Milou aaien, boos maken, laten slapen ----------
const rustig = matchMedia('(prefers-reduced-motion: reduce)');
const isNacht = () => document.documentElement.dataset.tijd === 'nacht';
const ballon = document.getElementById('ballon');
let beurt = 0, klok, slaapklok, tikken = [];

function reageer(tekst, stand, duur) {
  ballon.textContent = tekst;
  ballon.classList.add('toon');
  milou.classList.remove('blij', 'boos');
  if (stand) milou.classList.add(stand);
  clearTimeout(klok);
  klok = setTimeout(() => { ballon.classList.remove('toon'); milou.classList.remove('blij', 'boos'); }, duur);
}
function hartjes() {
  if (rustig.matches) return;
  for (let i = 0; i < 5; i++) {
    const h = document.createElement('span');
    h.className = 'hartje'; h.textContent = '♥'; h.setAttribute('aria-hidden', 'true');
    h.style.left = `${12 + Math.random() * 34}%`;
    milou.append(h);
    h.animate([{ transform: 'translateY(0) scale(.4)', opacity: 0 }, { opacity: 1, offset: .25 },
      { transform: `translate(${Math.random() * 60 - 30}px, -${90 + Math.random() * 70}px) scale(1.1)`, opacity: 0 }],
      { duration: 1300 + Math.random() * 500, delay: i * 110, easing: 'ease-out', fill: 'both' }).onfinish = () => h.remove();
  }
}
// Doet niemand iets, dan valt ze in slaap ('s nachts sneller). Alleen een aai maakt haar wakker.
function slaap() {
  ballon.classList.remove('toon');
  milou.classList.remove('blij', 'boos');
  milou.classList.add('slaapt');
}
function blijfWakker() {
  clearTimeout(slaapklok);
  slaapklok = setTimeout(slaap, isNacht() ? 20000 : 45000);
}
for (const soort of ['pointermove', 'pointerdown', 'keydown', 'scroll']) addEventListener(soort, blijfWakker, { passive: true });
blijfWakker();

milou.addEventListener('click', () => {
  if (milou.classList.contains('slaapt')) {
    milou.classList.remove('slaapt');
    tikken = [];
    return reageer(t.wakker, '', 1800);
  }
  const nu = Date.now();
  tikken = tikken.filter(tik => nu - tik < 4000).concat(nu);
  if (tikken.length > 6) return reageer(t.boos, 'boos', 2200);
  hartjes();
  reageer(t.geluiden[beurt++ % t.geluiden.length], 'blij', 1500);
});

// ---------- Vang de muis ----------
{
  const muis = document.getElementById('muis'), tuin = muis.parentElement, vangst = document.getElementById('vangst');
  let gevangen = 0, loop = null, vluchten = false;
  try { gevangen = parseInt(localStorage.getItem('muizen'), 10) || 0; } catch {}
  const toon = () => {
    vangst.textContent = t.muizen(gevangen);
    vangst.hidden = gevangen === 0;
  };
  toon();
  addEventListener('taalwissel', toon);
  const zet = (x, kant) => `translateX(${x}px) scaleX(${kant})`;
  function ren() {
    vluchten = false;
    const breed = tuin.clientWidth, kant = Math.random() < .5 ? 1 : -1, boven = Math.random() < .6;
    muis.style.top = boven ? '.6rem' : 'auto';
    muis.style.bottom = boven ? 'auto' : '.6rem';
    muis.dataset.kant = kant;
    if (rustig.matches) { muis.style.transform = zet(Math.random() * (breed - 110), kant); return; }
    const van = kant > 0 ? -120 : breed + 20, naar = kant > 0 ? breed + 20 : -120;
    loop = muis.animate([{ transform: zet(van, kant) }, { transform: zet(naar, kant) }],
      { duration: (breed + 140) / (130 + Math.random() * 110 + Math.min(gevangen, 20) * 6) * 1000, delay: 600 + Math.random() * 1600, fill: 'both' });
    loop.onfinish = ren;
  }
  function vang() {
    if (vluchten) return;
    vluchten = true;
    gevangen++;
    try { localStorage.setItem('muizen', gevangen); } catch {}
    toon();
    if (rustig.matches) return ren();
    // Piep! En weg is hij.
    const x = muis.getBoundingClientRect().left - tuin.getBoundingClientRect().left, kant = +muis.dataset.kant;
    loop.onfinish = null;
    loop.cancel();
    const piep = document.createElement('span');
    piep.className = 'piep'; piep.textContent = t.piep; piep.setAttribute('aria-hidden', 'true');
    piep.style.left = `${Math.max(8, Math.min(tuin.clientWidth - 70, x + 20))}px`;
    piep.style.top = `${muis.offsetTop - 14}px`;
    tuin.append(piep);
    setTimeout(() => piep.remove(), 900);
    loop = muis.animate([{ transform: zet(x, kant) }, { transform: `${zet(x, kant)} translateY(-16px)`, offset: .3 }, { transform: zet(kant > 0 ? tuin.clientWidth + 20 : -120, kant) }],
      { duration: 650, easing: 'ease-in', fill: 'both' });
    loop.onfinish = ren;
  }
  muis.addEventListener('pointerdown', vang);
  muis.addEventListener('click', e => { if (e.detail === 0) vang(); });   // toetsenbord
  ren();
}

// ---------- Knopje naar beneden (rechtop gehouden telefoon en tablet): weg zodra je zelf scrolt ----------
{
  const verder = document.getElementById('verder'), over = document.getElementById('over');
  const kijkOfWeg = () => verder.classList.toggle('weg', scrollY > 40);
  addEventListener('scroll', kijkOfWeg, { passive: true });
  kijkOfWeg();
  verder.addEventListener('click', e => {
    e.preventDefault();   // geen #over in het adres, anders opent de pagina de volgende keer halverwege
    over.querySelector('h2').focus({ preventScroll: true });
    over.scrollIntoView({ behavior: rustig.matches ? 'auto' : 'smooth' });
  });
}

// ---------- Een muisje piept boven de dakgoot uit en duikt naar beneden, tot je zelf scrolt ----------
if (!rustig.matches) {
  const gids = document.getElementById('gids'), muisje = gids.firstElementChild, goot = document.querySelector('.goot');
  const raam = document.querySelector('.raam');
  let wacht, volg, loop;
  const plan = ms => { clearTimeout(wacht); wacht = setTimeout(duik, ms); };
  const klaar = () => { clearInterval(volg); gids.classList.remove('actief', 'los'); kijk(innerWidth / 2, innerHeight); };
  function stop() {
    if (scrollY <= 40) return;
    clearTimeout(wacht);
    removeEventListener('scroll', stop);
    // al aan het duiken? dan mag hij dat afmaken
    if (loop && !gids.classList.contains('los')) { loop.cancel(); klaar(); }
  }
  async function duik() {
    // alleen als de dakgoot in beeld is
    if (document.hidden || goot.getBoundingClientRect().top > innerHeight - 20) return plan(4000);
    const h = muisje.getBoundingClientRect().height, y = (px, draai = 0) => `translateY(${px}px) rotate(${draai}deg)`;
    const weg = h + 12, piep = h * .34 - 36, rand = -38;   // de goot is 36px hoog
    gids.classList.add('actief');
    volg = setInterval(() => { const b = muisje.getBoundingClientRect(); kijk(b.left + b.width / 2, b.top + 10); }, 60);
    try {
      loop = muisje.animate([
        { transform: y(weg), easing: 'ease-out' }, { transform: y(piep), offset: .12 },
        { transform: y(piep), offset: .3 }, { transform: y(piep, -9), offset: .36 }, { transform: y(piep, -9), offset: .5 },
        { transform: y(piep, 9), offset: .58 }, { transform: y(piep, 9), offset: .72 }, { transform: y(piep), offset: .78 },
        { transform: y(piep + 9), offset: .86, easing: 'ease-out' }, { transform: y(rand) }], { duration: 2800, fill: 'both' });
      await loop.finished;
      gids.classList.add('los');
      const duikvlucht = muisje.animate([
        { transform: y(rand), easing: 'ease-out' }, { transform: y(rand - 24, 60), offset: .3, easing: 'ease-in' },
        { transform: y(raam.offsetTop + h + 30, 180) }], { duration: 950, fill: 'both' });
      loop.cancel();
      loop = duikvlucht;
      await loop.finished;
      loop.cancel();
    } catch { return; }   // afgebroken door scrollen
    klaar();
    if (scrollY <= 40) plan(12000);
  }
  addEventListener('scroll', stop, { passive: true });
  if (scrollY <= 40) plan(2500);
}

// ---------- Sterren (alleen 's nachts zichtbaar) ----------
for (let i = 0; i < 70; i++) {
  const s = document.createElement('i'), maat = 1.5 + Math.random() ** 3 * 4;
  s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${maat}px;height:${maat}px;opacity:${.4 + Math.random() * .6}`;
  document.querySelector('.sterren').append(s);
}

// ---------- Kerst (de hele maand december, zie tijd.js) ----------
if (document.documentElement.classList.contains('kerst')) {
  const wens = () => {
    document.getElementById('groet').textContent = new Date().getDate() > 26 && new Date().getMonth() === 11 ? t.nieuwjaar : t.kerst;
  };
  wens();
  addEventListener('taalwissel', wens);
  const sneeuw = document.getElementById('sneeuw');
  for (let i = 0; i < 30; i++) {
    const v = document.createElement('i'), maat = 4 + Math.random() * 7, duur = 9 + Math.random() * 10;
    v.style.cssText = `left:${Math.random() * 100}%;width:${maat}px;height:${maat}px;animation-duration:${duur}s;animation-delay:-${Math.random() * duur}s;--zwaai:${Math.random() * 80 - 40}px`;
    sneeuw.append(v);
  }
}

// Ranglijst van het spel (top 10, snelste eerst). De scores staan op de hosting van het spel.
// Lukt ophalen niet (bijvoorbeeld op de testsite, waar geen PHP draait), dan blijft het blok verborgen.
const medailles = ['🥇', '🥈', '🥉'];
const tijd = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const datum = d => {
  const [j, m, dag] = String(d).split('-').map(Number);
  const dt = new Date(j, m - 1, dag);
  return isNaN(dt) ? '' : dt.toLocaleDateString(t.datum, { day: 'numeric', month: 'short', year: 'numeric' });
};
let scores = null;
function toonRanglijst(top) {
  scores = top;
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
addEventListener('taalwissel', () => { if (scores) toonRanglijst(scores); });
fetch('/game/api/scores.php', { cache: 'no-store' })
  .then(r => r.ok ? r.json() : Promise.reject(r.status))
  .then(d => { if (d && d.ok && Array.isArray(d.top)) toonRanglijst(d.top); })
  .catch(() => {});
