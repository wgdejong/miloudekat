// Dag, nacht en kerst volgen de klok van de browser. Staat in <head>, zodat de pagina meteen goed verschijnt.
// Uitproberen kan met bijvoorbeeld ?uur=22&maand=12 achter het adres (uur mag ook 8.5 zijn).
(() => {
  const proef = new URLSearchParams(location.search);
  const getal = (naam, min, max) => { const v = parseFloat(proef.get(naam)); return v >= min && v <= max ? v : null; };
  // zonsopkomst en -ondergang per maand in Nederland, ongeveer, in klokuren
  const op = [8.7, 8, 6.9, 6.7, 5.8, 5.3, 5.6, 6.4, 7.2, 8, 7.9, 8.6];
  const onder = [16.9, 17.8, 18.7, 20.6, 21.4, 22, 21.8, 21, 19.9, 18.7, 16.9, 16.5];
  const kleur = { ochtend: '#8fb4de', dag: '#6db6ea', avond: '#5b5a9c', nacht: '#141a3a' };
  const html = document.documentElement;
  function zetTijd() {
    const nu = new Date();
    const uur = getal('uur', 0, 24) ?? nu.getHours() + nu.getMinutes() / 60;
    const maand = Math.floor(getal('maand', 1, 12) ?? nu.getMonth() + 1) - 1;
    const tijd = uur < op[maand] - .75 || uur >= onder[maand] + .75 ? 'nacht'
      : uur < op[maand] + 1 ? 'ochtend' : uur < onder[maand] - .75 ? 'dag' : 'avond';
    html.dataset.tijd = tijd;
    html.classList.toggle('kerst', maand === 11);
    document.querySelector('meta[name="theme-color"]').content = kleur[tijd];
  }
  zetTijd();
  setInterval(zetTijd, 60000);
  document.addEventListener('visibilitychange', zetTijd);
})();
