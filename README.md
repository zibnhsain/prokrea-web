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
Skriv ikke hemmelige apps ind på forhånd: alt i filen vises på siden.

Kontaktoplysninger står i `content/company.json`, øvrige tekster i `content/text.json`.

## Byg lokalt

`node build.mjs` (Node 22 eller nyere) skriver siden til `dist/`.

## Udgivelse

Siden ligger på Cloudflare Workers (statiske filer). Cloudflare er koblet til repositoryet og kører
`npx wrangler deploy`, hver gang `main` ændres. Opsætningen står i `wrangler.jsonc`, og siden bygges automatisk.

`prokrea.dk` og `www.prokrea.dk` tilføjes som Custom Domains på Workeren `prokrea-web`.
Det kræver, at domænet bruger Cloudflares navneservere.
