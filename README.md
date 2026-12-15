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

1. Repo-Settings → **Pages** → Source: **GitHub Actions** (nicht „Deploy from a branch“ — sonst startet ein Jekyll-Build und schlägt fehl)
2. Push auf `main` startet `.github/workflows/deploy.yml`
3. Seite: [https://rover.kuonolf.ch/](https://rover.kuonolf.ch/) (Fallback: `https://lenny5156.github.io/rover/` nur wenn `base` wieder `/rover` ist)

Custom Domain: `public/CNAME` enthält `rover.kuonolf.ch` und wird mit dem Astro-Build nach `dist/` kopiert.
