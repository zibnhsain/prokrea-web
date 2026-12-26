# prokrea.dk

Hjemmesiden for ProKrea ApS på dansk (`/`) og engelsk (`/en/`).

## Tilføj en app

Tilføj appen i `content/apps.json`, og læg ikonet (kvadratisk, mindst 256 px) i `public/icons/`.
Siden opdateres selv, når ændringen er på `main`. Apps vises i samme rækkefølge som i filen.
Er filen tom (`[]`), er app-sektionen og menupunktet "Apps" skjult.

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

## Udvikl lokalt

`npx wrangler dev` (Node 22 eller nyere) viser siden på http://localhost:8787 og bygger den igen, når du gemmer
en fil i `content/` eller `public/` eller ændrer `build.mjs` eller `scene.svg` (tegningen i toppen). Genindlæs siden for at se ændringen. Intet udgives.

## Byg uden server

`node build.mjs` (Node 22 eller nyere) skriver siden til `dist/`.

## Udgivelse

Siden ligger på Cloudflare Workers (statiske filer). Cloudflare er koblet til repositoryet og kører
`npx wrangler deploy`, hver gang `main` ændres. Opsætningen står i `wrangler.jsonc`, og siden bygges automatisk.

`prokrea.dk` og `www.prokrea.dk` er knyttet til Workeren `prokrea-web` med `routes` i `wrangler.jsonc`.
Det kræver, at domænet bruger Cloudflares navneservere.
