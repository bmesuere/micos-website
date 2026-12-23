# Website MiCoS

De broncode en de blogposts van [micos.ugent.be](https://micos.ugent.be). Elke wijziging op `main` staat na enkele minuten automatisch online.

## Een blogpost toevoegen

1. Maak in [`posts/`](posts) een nieuwe map. De naam van de map wordt het adres van de post, dus gebruik geen spaties: `posts/blog15_veldwerk` komt op `micos.ugent.be/nl/blog/blog15_veldwerk/`.
2. Zet er per taal een bestand in: `nl.md`, `en.md` en `fr.md`. Is een vertaling nog niet klaar, laat het bestand dan weg. De post verschijnt dan niet in die taal.
3. Voeg een foto toe met de naam `banner.jpg` (of `banner.png`). Die staat bovenaan de post en in het overzicht.
4. Zet de andere foto's in dezelfde map. Imgur is niet meer nodig.

Elk tekstbestand begint met deze gegevens:

```markdown
---
title: "Titel van de post"
description: "Korte samenvatting voor het overzicht."
date: "2026-12-23"
type: blog
---

Hier begint de tekst.
```

- Zet titel en beschrijving op één regel, tussen aanhalingstekens. Gebruik binnenin enkele aanhalingstekens (`'`).
- Schrijf de datum als `jaar-maand-dag`.
- `type` is `blog`, `newsletter`, `poster`, `movie`, `publication`, `presentation`, `documentation` of `press`.

### Tekst opmaken

| Wat | Hoe |
| --- | --- |
| Titel | `## Titel` |
| Vet, cursief | `**vet**`, `*cursief*` |
| Link | `[tekst](https://voorbeeld.be)` |
| Foto | `![Beschrijving van de foto](./foto.jpg)` |
| Foto met een vaste breedte, links van de tekst | `<img src="./foto.jpg" alt="Beschrijving" width="300" align="left">` |
| YouTube-video | De link van de video op een aparte regel |
| Pdf tonen in de post | `[Naam](https://voorbeeld.be/bestand.pdf)` |

De website verkleint foto's zelf. Houd ze wel onder 5 MB.

### Mijn wijziging staat niet online

Kijk op de pagina **Actions** van deze repository. Staat er een rood kruis bij je wijziging, klik er dan op: de foutmelding noemt het bestand en het probleem. Zolang de fout er is, blijft de vorige versie van de website gewoon online.

## Andere teksten aanpassen

De teksten van de startpagina, Project en Team staan per taal in [`src/i18n/`](src/i18n). De teamfoto's staan in [`src/assets/team/`](src/assets/team). Een nieuw teamlid voeg je toe in de drie taalbestanden en in de lijst `team` in `src/pages/[lang]/index.astro` en `src/pages/[lang]/about-us.astro`.

## Voor ontwikkelaars

De site is gemaakt met [Astro](https://astro.build) en [Tailwind CSS](https://tailwindcss.com). Het resultaat is een map met gewone bestanden, zonder server of databank. Je hebt [Node.js](https://nodejs.org) nodig, in de versie uit [`.nvmrc`](.nvmrc).

```bash
npm ci
npm run dev
```

De site draait dan op <http://localhost:4321>.

| Commando | Wat het doet |
| --- | --- |
| `npm run dev` | Lokale versie die meteen meeverandert |
| `npm run build` | Bouwt de site in `dist/` |
| `npm run preview` | Toont de gebouwde site |
| `npm test` | Alle controles: types, build en links |
| `npm run deploy -- <doel>` | Kopieert de site naar een webserver (zie [Andere hosting](#andere-hosting)) |

### Structuur

| Map of bestand | Inhoud |
| --- | --- |
| `posts/` | Blogposts met hun foto's |
| `src/i18n/` | Teksten van de site, per taal |
| `src/pages/` | De pagina's |
| `src/pages/[...path].astro` | Stuurt adressen zonder taal, zoals `/blog/first-steps`, door naar de juiste taal |
| `src/components/`, `src/layouts/` | Onderdelen van de pagina's |
| `src/lib/` | Posts inlezen en omzetten, vertalingen, adressen |
| `src/config.ts` | Contactgegevens en het adres van de nieuwsbrief |
| `scripts/` | Linkcontrole en deploy naar een webserver |

### Automatisering

- **[Build and deploy](.github/workflows/deploy.yml)** controleert elke pull request. Bij een wijziging op `main` publiceert de workflow de site ook op GitHub Pages. Er zijn geen tokens of wachtwoorden nodig.
- **[Dependabot](.github/dependabot.yml)** maakt elke maand een pull request met updates. Is de controle groen, dan kun je die mergen. Grote versies komen apart, want die kunnen aanpassingen vragen.

### Eerste keer online zetten

1. Zet in de repository **Settings > Pages > Source** op **GitHub Actions**.
2. Start de workflow **Build and deploy** via **Actions > Run workflow**. De site staat daarna op `https://<eigenaar>.github.io/<repository>/`.
3. Voeg `micos.ugent.be` toe bij de Pages-instellingen van de eigenaar (de organisatie of gebruiker, niet de repository) via **Pages > Add a domain**. GitHub toont dan een TXT-record. Zo kan niemand anders het domein op GitHub gebruiken.
4. Vraag aan DICT om dat TXT-record toe te voegen, en spreek af wanneer `micos.ugent.be` met een CNAME-record naar `<eigenaar>.github.io` gaat wijzen.
5. Vul net voor die wissel `micos.ugent.be` in bij **Settings > Pages > Custom domain** van de repository en start de workflow opnieuw.
6. Zet na de wissel **Enforce HTTPS** aan en start de workflow nog één keer. De links in de site hangen namelijk af van het adres.

### Nieuwsbrief

Vul het adres van het Mailchimp-formulier in in [`src/config.ts`](src/config.ts). Zolang dat leeg is, toont de footer een mailknop.

### Andere hosting

`npm run deploy` bouwt de site en kopieert ze met `rsync` naar een webserver met SSH:

```bash
npm run deploy -- gebruiker@server:/pad/naar/www/
```

Je ziet eerst wat er verandert en moet dat bevestigen. **Bestanden op de server die niet bij de site horen, worden verwijderd**, behalve `.htaccess` en `.well-known/`. Met `--yes` slaat het script de vraag over.

Komt de site niet op `https://micos.ugent.be/` te staan, geef dan het adres mee: `SITE_URL=https://voorbeeld.be BASE_PATH=/micos npm run deploy -- ...`. Stel op de server `404.html` in als foutpagina.

### Geen geheimen

Alles in deze repository kan op de website of op GitHub openbaar worden. Zet er nooit wachtwoorden, tokens of API-sleutels in.
