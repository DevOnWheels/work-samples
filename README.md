# Dev On Wheels - Work Samples

Dieses Repository sammelt kleine, fertige Websites, die zeigen, wie Dev On Wheels Webseiten für Kunden aus dem
Gesundheitswesen, für Vereine und für kleine Unternehmen umsetzt. Jedes Work Sample ist eine statische Seite mit
semantischem HTML, Tailwind CSS und so wenig JavaScript wie möglich. Es ist barrierearm (WCAG 2.1 AA), funktioniert ab
375 px Breite und braucht kein Backend.

## Erste Schritte

Benötigt werden [Git](https://git-scm.com/) und [Node.js](https://nodejs.org/) 24 mit npm (der CI-Workflow nutzt
Node.js 24).

```bash
git clone https://github.com/DevOnWheels/work-samples.git
cd work-samples
npm install
```

Das Repository ist ein npm-Workspace: Jedes Work Sample in `web/` ist ein eigenes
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

| Befehl           | Was er macht                                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------------------------- |
| `npm run lint`   | Prüft das JavaScript mit ESLint und die Formatierung mit Prettier. Ändert nichts.                              |
| `npm run format` | Formatiert alle Dateien mit Prettier und speichert die Änderungen. HTML-Dateien bleiben unverändert.           |
| `npm test`       | Führt die Vitest-Tests aller Work Samples einmal aus.                                                          |
| `npm run build`  | Baut jedes Work Sample in seinen eigenen `dist/`-Ordner.                                                       |
| `npm run deploy` | Baut alle Work Samples und lädt sie per FTPS hoch. Braucht `.env`, siehe [Deployment](#deployment).            |
| `npm run new`    | Legt ein neues Work Sample aus dem Template an, siehe [Neues Work Sample anlegen](#neues-work-sample-anlegen). |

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

## Neues Work Sample anlegen

Neue Work Samples entstehen aus dem Template in `templates/work-sample/`. Es gibt nur den Rahmen vor, nicht die
Gestaltung:

- vier leere HTML-Seiten nach dem Vorbild von [HTML5 Boilerplate](https://html5boilerplate.com/): Startseite,
  `impressum.html`, `datenschutz.html` und `barrierefreiheit.html`
- eine Tailwind-Grundlage in `assets/styles/main.css` mit Farb-Tokens, Grundstilen für `<body>`, Fokusrahmen und
  einigen Komponenten (`page-width`, `btn`, `link`, `card` …)
- die Schrift Atkinson Hyperlegible, die Vite-Konfiguration mit allen vier Seiten und ein leeres `main.js`

Die Rechtstexte liegen getrennt davon als Markdown in `templates/texts/`: `impressum.md`, `datenschutz.md` und
`barrierefreiheit.md`. So lassen sie sich in jede Seitenstruktur übernehmen. Inhalte, die sich pro Work Sample ändern,
stehen in eckigen Klammern, z. B. `[Name des Work Samples]` oder `[Datum]`.

```bash
npm run new -- <name> "<Titel>"
# Beispiel:
npm run new -- sports-club "TSV Ettenheim"
```

- `<name>` ist Ordner- und Paketname in Kleinbuchstaben mit Bindestrichen (kebab-case). Er bestimmt auch den Ordner auf
  dem Server: `web/<name>` wird nach `<FTP_SERVER_DIR>/<name>/` veröffentlicht.
- `<Titel>` ist der sichtbare Name des fiktiven Unternehmens und landet in den `<title>`-Elementen. Ohne Titel wird der
  Name verwendet.

Das Skript `scripts/new-work-sample.js` kopiert das Template nach `web/<name>` und setzt Name und Titel ein. Ein
bestehender Ordner wird nie überschrieben.

Danach:

1. Einen Feature-Branch anlegen: `git switch -c feature/<name>`
2. `npm install` im Hauptordner ausführen, damit npm das neue Work Sample als Workspace kennt
3. Den Entwicklungsserver starten: `npm run dev -w <name>`
4. Anpassen:
    - Farben in `assets/styles/main.css` (`--color-brand-*`) ersetzen und die Kontraste prüfen
    - Inhalte der Startseite aufbauen, inklusive Skip-Link, Header, `<main>` und Footer mit Links zu den Rechtsseiten;
      Bilder kommen nach `public/images/`
    - die Texte aus `templates/texts/` in die drei Rechtsseiten übernehmen und die Platzhalter in eckigen Klammern
      füllen, auch die Bildnachweise
    - `description` und die `og:`-Angaben im `<head>` jeder Seite ausfüllen; für Favicons die Dateien nach `public/`
      legen und die auskommentierten Zeilen aktivieren
5. Das Work Sample unten in dieser README vorstellen (Live-Link, Motivation, Besonderheiten)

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
| -------------- | -------------------------------------------------------------- |
| 🚀 `feat:`     | neue Funktion                                                  |
| 🚧 `fix:`      | Fehlerbehebung                                                 |
| 🔎 `test:`     | Tests hinzufügen oder ändern                                   |
| 📓 `docs:`     | nur Dokumentation                                              |
| 🔧 `refactor:` | Code-Umbau, der weder einen Fehler behebt noch etwas hinzufügt |
| 🖌️ `style:`    | Formatierung, ohne Änderung des Verhaltens                     |
| 🧹 `chore:`    | Wartung, Abhängigkeiten, Konfiguration                         |
| 📦 `ci:`       | der GitHub-Actions-Workflow                                    |

Beispiel für einen Commit: `feat: close mobile menu on link click`  
Jedes Work Sample wird in einem eigenen Feature-Branch entwickelt, z. B. `feature/dentist-practice`.

## Lizenz

Gemeinfrei unter [The Unlicense](LICENSE).
