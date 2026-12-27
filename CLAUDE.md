# Website van Milou

Statische site voor de hoofdpagina van https://www.miloudekat.nl. Antwoord in het Nederlands; teksten op de site zijn ook in het Nederlands.

## Website en spel zijn gescheiden
- Het spel heeft een eigen repo (`wgdejong/GameFM`, lokaal `C:\Users\wgdej\GameFM`) en staat live op https://www.miloudekat.nl/game/. Wijzig daar niets vanuit dit project.
- Op de hosting (OVHcloud) staat het spel in `www/game`, dus binnen de map van de website (`www`). De deploy van de website mag `game` nooit overschrijven, verwijderen of leegmaken:
  - geen `mirror --delete` en geen opschonen van `www`;
  - geen eigen bestand of map `game` in deze repo;
  - alleen de eigen bestanden uploaden: `index.html`, `robots.txt`, `sitemap.xml`, `version.txt`, `assets/` en `.htaccess` (in de repo: `hosting/htaccess`);
  - stoppen als de doelmap niet geopend kan worden;
  - na afloop controleren dat de website én `/game/` werken.
- `www/.htaccess` stuurt alleen http door naar https. Zet er geen Content-Security-Policy in (die kan ook voor het spel gelden) en blijf af van de `.htaccess` in `www/game` en `www/test`: die horen bij GameFM. Een fout in dit bestand legt ook het spel plat.
- Blijf ook af van `www/test` en van de map `milou-scores` naast `www` (daar staan de scores van het spel).
- De ranglijst op de hoofdpagina leest de scores van het spel via `GET /game/api/scores.php` (relatief pad, zelfde domein). Die API hoort bij GameFM; deze site leest alleen. Namen kiezen spelers zelf: toon ze alleen met `textContent`. Op de testsite en lokaal is er geen API, dan blijft het blok verborgen.
- Komt er een nieuw bestand of een nieuwe map buiten `assets/` bij, pas dan ook `.github/upload.sh` en de stap "Maak het pakket klaar" in `.github/workflows/deploy.yml` aan.

## Publiceren
- Push naar `main` → testsite: https://wgdejong.github.io/miloudekat/ (GitHub Pages).
- Gepubliceerde release → live, via `.github/workflows/deploy.yml`.
- Maak nooit een release of tag, en start nooit een deploy, zonder uitdrukkelijk akkoord van de gebruiker.
- Vóór de allereerste deploy: draai de workflow zonder tag (alleen kijken), bekijk wat er in `www` staat (OVH zet er een standaardpagina neer) en bespreek met de gebruiker wat er vervangen wordt.
- Secrets `MILOU_SFTP_HOST`, `MILOU_SFTP_USER` en `MILOU_SFTP_PASSWORD` vult de gebruiker zelf in. Vraag nooit om wachtwoorden en typ ze nooit in.

## Bouwen
- Geen buildstap en geen externe bestanden of fonts. Eigen bestanden met relatieve paden, zodat de site ook op de testsite werkt. Link naar het spel met het volledige adres `https://www.miloudekat.nl/game/`.
- Moet goed werken op iPhone en desktop. Op een rechtop gehouden telefoon vult het dak bewust niet het hele scherm: de muur moet onderaan zichtbaar blijven, zodat je ziet dat je kunt scrollen. Test ook met de balken van Safari (bijvoorbeeld 390x664 en 375x553).
- Lokaal bekijken: `.claude/launch.json` (naam `website`, poort 8124; het spel gebruikt 8123). Python en Node zijn niet geïnstalleerd.
- `assets/milou.svg` (lijf) en `assets/milou-staart.svg` worden gemaakt door `tools/milou-tekenen.html`; pas ze niet met de hand aan. De ogen, dichte ogen, boze blik en kerstmuts staan los in `index.html` en gebruiken dezelfde `viewBox`.
- Het muisje op de dakgoot (`.gids`) wijst bezoekers naar beneden: het duikt na 2,5 seconde en daarna elke 12 seconden, en stopt voorgoed zodra iemand scrolt.
- Dag, nacht en kerst volgen de klok van de browser (`assets/tijd.js`): `data-tijd` op `<html>` is `ochtend`, `dag`, `avond` of `nacht`, en de class `kerst` staat er de hele maand december op. Uitproberen kan met `?uur=21&maand=12` achter het adres.
- Verandert er iets aan CSS, JavaScript of de tekening, hoog dan het nummer `?v=` in `index.html` op, anders zien bezoekers nog de oude versie uit hun cache.
- De site is tweetalig: Nederlands (standaard) en Engels, op één pagina. De Nederlandse vaste teksten staan in `index.html` met `data-t`, de Engelse en alle teksten uit het script in `assets/taal.js`. Voeg nieuwe tekst altijd in beide talen toe.
- Taalafspraak met het spel: `?taal=nl` of `?taal=en` in het adres is leidend, daarna `localStorage` `milou-taal`, anders `nl`. De links naar het spel krijgen `?taal=` vanzelf mee.
- Zoekmachines: het vaste adres is `https://www.miloudekat.nl/` (Engels: `?taal=en`), via `hreflang` in `index.html`, canonical in `assets/taal.js` en `sitemap.xml`. Blokkeer `test` niet in `robots.txt`: die pagina staat al op `noindex`, en dat moet een zoekmachine kunnen lezen.

## Inhoud
- Verzin geen feiten over Milou. Bekend: Siberische kat, geboren op 29 juni 2024, lange donkergrijze vacht.
- Foto's van Milou komen niet op de site en niet in de repo: de gebruiker wil een cartoon.
- Het e-mailadres van de gebruiker is privé: niet op de site, niet in de code en niet in commits (deze repo gebruikt het noreply-adres van GitHub).
