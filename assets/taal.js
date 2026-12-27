// Nederlands (standaard) en Engels. De Nederlandse teksten staan in index.html; hier staat de Engelse vertaling
// en alle tekst die door milou.js wordt gemaakt. De taal komt uit ?taal=nl of ?taal=en in het adres,
// anders uit de vorige keuze. Het spel gebruikt dezelfde afspraak (?taal= en localStorage 'milou-taal').
const TEKST = {
  nl: {
    datum: 'nl-NL',
    kerst: 'Milou wenst je een vrolijk kerstfeest!',
    nieuwjaar: 'Milou wenst je een gelukkig nieuwjaar!',
    jarig: jaar => `Hoera! Milou is vandaag ${jaar} geworden.`,
    leeftijd: (jaar, dagen) => `Ze is nu ${jaar} jaar. Nog ${dagen} ${dagen === 1 ? 'nachtje' : 'nachtjes'} slapen tot ze ${jaar + 1} wordt.`,
    geluiden: ['Miauw!', 'Prrrrr', 'Mrrrauw?', 'Prrt!'],
    wakker: 'Mrrr... miauw?',
    boos: 'Grrr, nu is het genoeg!',
    piep: 'Piep!',
    muizen: n => `🐭 ${n} ${n === 1 ? 'muis' : 'muizen'} gevangen`,
  },
  en: {
    datum: 'en-GB',
    kerst: 'Milou wishes you a merry Christmas!',
    nieuwjaar: 'Milou wishes you a happy New Year!',
    jarig: jaar => `Hooray! Milou turns ${jaar} today.`,
    leeftijd: (jaar, dagen) => `She is ${jaar} now. Only ${dagen} more ${dagen === 1 ? 'sleep' : 'sleeps'} until she turns ${jaar + 1}.`,
    geluiden: ['Meow!', 'Purrrrr', 'Mrrreow?', 'Prrt!'],
    wakker: 'Mrrr... meow?',
    boos: 'Grrr, that’s enough!',
    piep: 'Squeak!',
    muizen: n => `🐭 ${n} ${n === 1 ? 'mouse' : 'mice'} caught`,
    // vaste teksten in index.html, per data-t
    pagina: {
      titel: 'Milou the cat – a Siberian cat with her own game',
      omschrijving: 'This is Milou, a dark grey, long-haired Siberian cat. Play her very own game too.',
      groet: 'A Siberian cat with her own game.',
      speel: 'Play the game',
      aai: 'Pet Milou',
      plaatje: 'Cartoon of Milou: a dark grey, long-haired cat with a pale ruff, tufted ears and grey-green eyes',
      meer: 'More about Milou',
      wie: 'Who is Milou?',
      over: 'Milou is a Siberian cat, born on 29 June 2024. She has a long, dark grey coat with a pale ruff.',
      vang: 'Catch the mouse',
      spelkop: 'Play with Milou',
      speluitleg: 'Take good care of her and reach 1000 points as fast as you can. Your time is your score.',
      start: 'Start the game',
      ranglijst: '🏆 Leaderboard',
      snelst: 'Who is the fastest to 1000 points?',
      leeg1: 'Nobody on the leaderboard yet.',
      leeg2: 'Play the game',
      leeg3: 'and be the first!',
      wissel: 'Bekijk deze pagina in het Nederlands',
    },
  },
};

let taal = 'nl';
{
  const geldig = t => t === 'nl' || t === 'en';
  const adres = new URLSearchParams(location.search).get('taal');
  try { const bewaard = localStorage.getItem('milou-taal'); if (geldig(bewaard)) taal = bewaard; } catch {}
  if (geldig(adres)) taal = adres;
}
let t = TEKST[taal];

{
  // data-t vult de tekst; data-t-attr een attribuut, bijvoorbeeld data-t-attr="alt"
  const delen = [...document.querySelectorAll('[data-t]')].map(el => {
    const attr = el.dataset.tAttr;
    return { el, attr, sleutel: el.dataset.t, nl: attr ? el.getAttribute(attr) : el.textContent };
  });
  // het vaste adres voor zoekmachines, ook als de pagina zonder www of op de testsite open staat
  const vast = document.head.appendChild(document.createElement('link'));
  vast.rel = 'canonical';
  function zetTaal(nieuw) {
    taal = nieuw;
    t = TEKST[taal];
    document.documentElement.lang = taal;
    vast.href = 'https://www.miloudekat.nl/' + (taal === 'en' ? '?taal=en' : '');
    document.getElementById('taalknop').lang = taal === 'nl' ? 'en' : 'nl';
    for (const { el, attr, sleutel, nl } of delen) {
      const tekst = taal === 'nl' ? nl : t.pagina[sleutel];
      if (attr) el.setAttribute(attr, tekst); else el.textContent = tekst;
    }
    for (const a of document.querySelectorAll('a[href^="https://www.miloudekat.nl/game/"]')) a.href = `https://www.miloudekat.nl/game/?taal=${taal}`;
    try { localStorage.setItem('milou-taal', taal); } catch {}
  }
  zetTaal(taal);
  document.getElementById('taalknop').addEventListener('click', () => {
    zetTaal(taal === 'nl' ? 'en' : 'nl');
    // het adres gaat mee, zodat je de Engelse pagina ook kunt delen
    const adres = new URL(location.href);
    if (taal === 'en') adres.searchParams.set('taal', 'en'); else adres.searchParams.delete('taal');
    history.replaceState(null, '', adres);
    dispatchEvent(new Event('taalwissel'));
  });
}
