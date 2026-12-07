# Dev On Wheels - Work Samples

Dieses Repository sammelt kleine, fertige Websites, die zeigen, wie Dev On Wheels Webseiten für Kunden aus dem
Gesundheitswesen, für Vereine und für kleine Unternehmen umsetzt. Jedes Work Sample ist eine statische Seite mit
semantischem HTML, Tailwind CSS und so wenig JavaScript wie möglich. Es ist barrierearm (WCAG 2.1 AA), funktioniert ab
375 px Breite und braucht kein Backend. Außerdem dokumentiert das Repository, wie KI-gestützte Entwicklung eingesetzt
wurde: wo sie geholfen hat und wo sie korrigiert werden musste (siehe
[docs/ai-assisted-development.md](docs/ai-assisted-development.md), auf Englisch).

## Erste Schritte

Benötigt werden [Git](https://git-scm.com/) und [Node.js](https://nodejs.org/) 24 mit npm (der CI-Workflow nutzt
Node.js 24).

```bash
git clone https://github.com/DevOnWheels/work-samples.git
cd work-samples
npm install
```

Das Repository ist ein npm-Workspace (siehe [ADR 001](docs/decisions.md)): Jedes Work Sample in `web/` ist ein eigenes
npm-Paket, und `npm install` im Hauptordner installiert die Abhängigkeiten aller Work Samples auf einmal. Ein
`npm install` im Ordner eines Work Samples ist nicht nötig.

Für das Deployment werden FTP-Zugangsdaten gebraucht. Dazu `.env.example` nach `.env` kopieren und die Werte eintragen;
`.env` wird von Git ignoriert. Alles andere funktioniert ohne diese Datei.

## npm-Befehle

### Aufruf

- Befehle im Hauptordner laufen für **alle** Work Samples (`--workspaces --if-present`: jedes Paket, das den Befehl
  kennt).
- Für **ein einzelnes** Work Sample wird `-w` (kurz für `--workspace`) mit dem Paketnamen oder dem Ordner angehängt,
  z. B. `npm run dev -w dentist-practice` oder `npm run dev -w web/dentist-practice`.
- Argumente nach `--` werden an das Werkzeug dahinter weitergegeben, z. B. `npm run dev -w dentist-practice -- --host`.

### Befehle im Hauptordner

| Befehl           | Was er macht                                                                                        |
| ---------------- | --------------------------------------------------------------------------------------------------- |
| `npm run lint`   | Prüft das JavaScript mit ESLint und die Formatierung mit Prettier. Ändert nichts.                   |
| `npm run format` | Formatiert alle Dateien mit Prettier und speichert die Änderungen. HTML ist ausgenommen (ADR 008).  |
| `npm test`       | Führt die Vitest-Tests aller Work Samples einmal aus.                                               |
| `npm run build`  | Baut jedes Work Sample in seinen eigenen `dist/`-Ordner.                                            |
| `npm run deploy` | Baut alle Work Samples und lädt sie per FTPS hoch. Braucht `.env`, siehe [Deployment](#deployment). |

### Befehle pro Work Sample

Aufruf mit `-w <Work Sample>`.

| Befehl            | Was er macht                                                                                       | Nützliche Argumente (nach `--`)                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `npm run dev`     | Startet den Vite-Entwicklungsserver mit Hot Reload, standardmäßig unter `http://localhost:5173`.   | `--host` macht ihn im lokalen Netz erreichbar (Test auf dem Smartphone), `--port 3000`, `--open` |
| `npm run build`   | Erstellt den Produktions-Build in `dist/` (minifiziertes CSS und JavaScript, Dateinamen mit Hash). | `--mode <mode>` lädt eine andere `.env.[mode]`-Datei                                             |
| `npm run preview` | Stellt den fertigen `dist/`-Ordner lokal bereit, um den Build vor dem Deployment zu prüfen.        | `--host`, `--port 4173`                                                                          |
| `npm test`        | Führt die Vitest-Tests einmal aus (`vitest run`).                                                  | ein Dateifilter, z. B. `navigation`; `-t "<Name>"` führt nur Tests aus, deren Name passt         |
| `npm run deploy`  | Führt zuerst `build` aus (`predeploy`) und lädt dann `dist/` mit `scripts/deploy.js` hoch.         | keine; die Einstellungen kommen aus `.env`                                                       |

### Deployment

`scripts/deploy.js` gleicht den `dist/`-Ordner eines Work Samples per FTPS mit `<FTP_SERVER_DIR>/<Paketname>/` ab und
überträgt nur geänderte Dateien. Mit `FTP_DRY_RUN=true` (Standard in `.env.example`) wird nur aufgelistet, was sich
ändern würde. Pushes auf `main` veröffentlicht der GitHub-Actions-Workflow automatisch, sobald Lint, Tests und Build
erfolgreich waren.

## Work Samples

### Zahnärzte am Lindenplatz (Zahnarztpraxis)

Ein Onepager für eine fiktive Zahnarztpraxis in Offenburg. Er dient auch als Ausgangspunkt für echte Kunden aus dem
Gesundheitswesen.

- **Ordner:** [`web/dentist-practice`](web/dentist-practice) · **Paketname:** `dentist-practice`
- **Live:** [devonwheels.net/work-samples/dentist-practice](https://devonwheels.net/work-samples/dentist-practice/)

**Motivation:** Viele Besucher einer Zahnarzt-Website sind älter oder sehen schlecht, manche haben Angst vor der
Behandlung oder leben mit einer Behinderung. Deshalb stehen Lesbarkeit, eine ruhige Gestaltung und der schnelle Zugang
zu den wichtigsten Informationen im Vordergrund: Telefonnummer, Öffnungszeiten, Notdienst und Anfahrt.

**Besonderheiten:**

- Semantischer Onepager, mobile first, gebaut mit Tailwind CSS; wiederkehrende Muster sind Komponenten in
  `@layer components`, Schatten, Radius und Schriftgrößen sind Theme-Tokens
- Teal-Farbpalette in oklch mit geprüften Kontrasten und die selbst gehostete Schrift Atkinson Hyperlegible
- Mobile Navigation mit der nativen Popover-API: Schließen per Escape oder Klick außerhalb braucht kein JavaScript
- Die Öffnungszeiten des heutigen Tages werden in der Tabelle über `aria-current="date"` hervorgehoben
- Statische Karte als SVG aus OpenStreetMap-Daten statt einer eingebetteten Karte, also keine Cookies und keine
  Anfragen an Dritte
- Platzhalterfotos von [Pexels](https://www.pexels.com/), zugeschnitten und nach WebP konvertiert

## Commit-Konventionen

Commits folgen [Conventional Commits](https://www.conventionalcommits.org/) und werden auf Englisch geschrieben. Ein
Commit enthält eine logische Änderung.

| Typ            | Verwendung                                                     |
|----------------| -------------------------------------------------------------- |
| 🚀 `feat:`     | neue Funktion                                                  |
| 🚧 `fix:`      | Fehlerbehebung                                                 |
| 🔎 `test:`     | Tests hinzufügen oder ändern                                   |
| 📓 `docs:`     | nur Dokumentation                                              |
| 🔧 `refactor:` | Code-Umbau, der weder einen Fehler behebt noch etwas hinzufügt |
| 🖌️ `style:`   | Formatierung, ohne Änderung des Verhaltens                     |
| 🧹 `chore:`    | Wartung, Abhängigkeiten, Konfiguration                         |
| 📦 `ci:`       | der GitHub-Actions-Workflow                                    |

Beispiel für einen Commit: `feat: close mobile menu on link click`  
Jedes Work Sample wird in einem eigenen Feature-Branch entwickelt, z. B. `feature/dentist-practice`.

## Dokumentation

Die technische Dokumentation ist auf Englisch:

- [docs/decisions.md](docs/decisions.md): Architekturentscheidungen (ADR)
- [docs/ai-assisted-development.md](docs/ai-assisted-development.md): wo KI-gestützte Entwicklung geholfen hat und wo
  nicht

## Lizenz

Gemeinfrei unter [The Unlicense](LICENSE).
