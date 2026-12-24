# prokrea.dk

Hjemmesiden for ProKrea ApS på dansk (`/`) og engelsk (`/en/`).

## Tilføj en app

Tilføj appen i `content/apps.json`, og læg ikonet (kvadratisk, mindst 256 px) i `public/icons/`.
Siden opdateres selv, når ændringen er på `main`. Apps vises i samme rækkefølge som i filen.

```json
[
  {
    "name": "App-navn",
    "status": "live",
    "icon": "app-navn.png",
    "description": { "da": "Hvad appen gør.", "en": "What the app does." },
    "links": { "appstore": "https://…", "googleplay": "https://…", "web": "https://…" }
  }
]
```

`status` er `live`, `beta` eller `coming`. `icon` og `links` kan udelades.
Skriv ikke hemmelige apps ind på forhånd: er repositoryet offentligt, kan alle læse filen.

Kontaktoplysninger står i `content/company.json`, øvrige tekster i `content/text.json`.

## Byg lokalt

`node build.mjs` (Node 22 eller nyere) skriver siden til `dist/`.

## Domæne

1. GitHub: Settings → Pages → Source: "GitHub Actions". Custom domain: `prokrea.dk`.
2. DNS hos one.com. Rør ikke MX-records, de styrer mail.

| Type | Navn | Værdi |
|---|---|---|
| A | (tomt / prokrea.dk) | 185.199.108.153 |
| A | (tomt / prokrea.dk) | 185.199.109.153 |
| A | (tomt / prokrea.dk) | 185.199.110.153 |
| A | (tomt / prokrea.dk) | 185.199.111.153 |
| CNAME | www | zibnhsain.github.io |

3. Slå "Enforce HTTPS" til i GitHub Pages, når certifikatet er udstedt.
