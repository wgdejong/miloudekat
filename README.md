# Website van Milou

De hoofdpagina van [www.miloudekat.nl](https://www.miloudekat.nl), over Milou, een Siberische kat. Haar spel staat in een eigen repo: [GameFM](https://github.com/wgdejong/GameFM).

| Waar | Adres | Wanneer bijgewerkt |
|---|---|---|
| Testsite | https://wgdejong.github.io/miloudekat/ | bij elke push naar `main` |
| Live | https://www.miloudekat.nl | bij een gepubliceerde release |

## Bestanden

- `index.html`: de pagina
- `assets/`: stijl, script, de tekening van Milou en de iconen
- `tools/`: hiermee wordt de tekening gemaakt (gaat niet naar de live site)
- `.github/`: het uploaden naar de hosting

## Lokaal bekijken

```powershell
powershell -ExecutionPolicy Bypass -File .claude/serve.ps1
```

Open daarna http://localhost:8124.

## Dag, nacht en kerst

De pagina volgt de klok van de browser: ochtend, dag, avond en nacht. In december is het vanzelf kerst. Uitproberen kan door iets achter het adres te zetten:

- `?uur=21`: avond of nacht
- `?maand=12`: kerst
- `?uur=12&maand=7`: een zomerse middag

## Nederlands en Engels

De site opent in het Nederlands. Met het vlaggetje linksboven wissel je van taal; de keuze wordt onthouden. Met `?taal=en` achter het adres open je meteen de Engelse versie. De links naar het spel geven de taal mee.

Nederlandse teksten staan in `index.html`, Engelse in `assets/taal.js`.

## Eenmalig instellen

Vul in deze repo onder **Settings → Secrets and variables → Actions** drie secrets in, met dezelfde waarden als in GameFM:

- `MILOU_SFTP_HOST`
- `MILOU_SFTP_USER`
- `MILOU_SFTP_PASSWORD`

GitHub laat bestaande secrets niet meer zien. Weet je ze niet meer, zoek ze dan op bij OVHcloud.

## Live zetten

1. **Eerst kijken (voor de eerste keer):** ga naar **Actions → Website live zetten → Run workflow** en laat de tag leeg. Je ziet dan welke bestanden er op de hosting staan; er verandert niets.
2. **Publiceren:** maak een release met een tag, bijvoorbeeld `v1.0.0`. De website wordt dan automatisch geüpload en gecontroleerd.
3. **Oudere versie terugzetten:** start dezelfde workflow met de tag van die versie.

Het spel staat op de hosting in `www/game`, binnen de map van de website. De upload schrijft alleen `index.html`, `version.txt` en `assets/`, en ruimt nooit iets op.

## De tekening aanpassen

Pas `tools/milou-tekenen.html` aan en maak de tekening opnieuw (met Microsoft Edge):

```powershell
powershell -ExecutionPolicy Bypass -File tools/teken.ps1
```

Dit maakt `assets/milou.svg` en `assets/milou-staart.svg`. De ogen en de kerstmuts staan los in `index.html`, zodat ze kunnen bewegen of verdwijnen. `assets/icoon.png` en `assets/delen.png` zijn losse afbeeldingen en veranderen niet vanzelf mee.
