# Rover — Event-Seite (Astro + GitHub Pages)

Präsentationsseite für ein zweiwöchiges Orient-Express-Event. Lokal läuft alles im **Docker-Container** — Node/npm brauchst du auf dem Host nicht.

## Voraussetzungen

- Docker + Docker Compose

## Lokal entwickeln

```bash
./scripts/dev-up.sh
# oder:
docker compose up -d --build dev
```

Danach: [http://localhost:4321/](http://localhost:4321/)

Der Dev-Container lädt Source-Änderungen per Hot Reload nach. Bei Dependency-/Dockerfile-Änderungen neu bauen mit dem gleichen Befehl. Optional gibt es auch `.devcontainer/` für Cursor/VS Code.

`node_modules` liegt in einem Docker-Volume (`rover_node_modules`), nicht im Repo-Ordner.

## Statischen Build erzeugen

```bash
docker compose run --rm site
```

Ausgabe: `./dist`

## Inhalte anpassen

**Alles Wesentliche steht in einer Datei:**

[`config/event.yaml`](config/event.yaml)

| Bereich | Inhalt |
|---|---|
| `event` | Name, Tagline, Route, Klasse, Ticket-Zeile, `company` (= Text in der Zug-Leiste) |
| `organizer` | Organisator, E-Mail, Telefon, Website |
| `display` | Zeitzone für Event-Phase / „heute“ |
| `phases` | Hero-Texte für vor / während / nach dem Event |
| `stations` | Tage/Haltestellen inkl. Uhrzeiten und Programmpunkte |

Die Seite hat drei Zustände (im Browser anhand Datum + Zeitzone):

1. **Vor dem Event** — Hero mit Fakten, Zug auf der ersten Haltestelle  
2. **Während** — Hero zeigt den heutigen Tag, Zug bleibt dort; vergangene Tage stecken in einem Aufklappbereich  
3. **Nach dem Event** — Abschiedstext im Hero, alle Tage sichtbar

| Sonstiges | Datei |
|---|---|
| Zug-Navigation | `src/components/TrainRail.astro`, `src/scripts/train.ts` |
| Design | `src/styles/global.css` |
| Seiten-URL / Base-Pfad | `astro.config.mjs` |

## GitHub Pages

1. Repo-Settings → **Pages** → Source: **GitHub Actions**
2. Custom domain: `rover.kuonolf.ch` (DNS CNAME → `lenny5156.github.io`)
3. Push auf `main` startet `.github/workflows/deploy.yml`
4. Live: [https://rover.kuonolf.ch/](https://rover.kuonolf.ch/)

Hinweis: Solange die Custom Domain gesetzt ist, leitet GitHub `https://lenny5156.github.io/rover/` dorthin um. Die Seite liegt dann auf der Domain-Root (`/`), nicht unter `/rover/`.
