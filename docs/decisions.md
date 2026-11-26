# Architecture decisions

Short architecture decision records (ADR). Each entry states the context, the decision and its consequences.
Newer decisions are appended at the end. A decision that is replaced keeps its entry and is marked as superseded.

| No. | Decision                                                  | Scope            | Date       |
|-----|-----------------------------------------------------------|------------------|------------|
| 001 | npm workspaces, one package per work sample               | Repository       | 2026-11-26 |
| 002 | Relative base path for Vite builds                        | Repository       | 2026-11-26 |
| 003 | Strict mode through ES modules instead of `'use strict'`  | Repository       | 2026-11-26 |
| 004 | Module script in `<head>`                                 | Repository       | 2026-11-26 |
| 005 | Self-hosted variable WOFF2 fonts                          | Dentist practice | 2026-11-26 |
| 006 | Teal palette in oklch, teal-700 for interactive elements  | Dentist practice | 2026-11-26 |

---

## 001 – npm workspaces, one package per work sample

**Status:** accepted

**Context:** The repository will hold several independent work samples under `web/`. Each sample is built and
deployed on its own, but linting, formatting and testing should follow the same rules everywhere.

**Decision:** The root `package.json` declares `"workspaces": ["web/*"]`. Every work sample is its own npm package
with its own `dev`, `build` and `preview` scripts. Shared tooling (ESLint, Prettier, Vitest) will be installed at the
root in phase 2.

**Consequences:**

- A single sample is started with `npm run dev -w web/<sample>`. Only that sample runs.
- `npm run build` at the root builds all samples one after another. CI can restrict this to changed samples with a
  path filter.
- There is one `node_modules` folder and one lockfile for the whole repository.

## 002 – Relative base path for Vite builds

**Status:** accepted

**Context:** Each work sample is deployed to its own sub-directory on the remote server, not to a domain root.
Vite writes absolute paths (`/assets/...`) by default, which would break in a sub-directory.

**Decision:** `vite.config.js` sets `base: './'`, so the built `index.html` references its assets relatively.

**Consequences:** The `dist/` folder works in any directory without further configuration. This fits a one-page site;
a multi-page sample with nested routes would need to revisit this.

## 003 – Strict mode through ES modules instead of `'use strict'`

**Status:** accepted

**Context:** The project guidelines require JavaScript in strict mode.

**Decision:** All scripts are ES modules (`<script type="module">`, `"type": "module"` in `package.json`). ES modules
always run in strict mode, so no `'use strict'` directive is added. A comment in each entry file points this out.

**Consequences:** The guideline is met without redundant directives. A classic (non-module) script added later would
need its own `'use strict'`.

## 004 – Module script in `<head>`

**Status:** accepted

**Context:** The common rule "scripts go at the end of `<body>`" exists because classic scripts block HTML parsing.

**Decision:** `main.js` is loaded with `<script type="module">` in `<head>`. Module scripts are deferred by default:
they download in parallel with parsing and execute after the document has been parsed.

**Consequences:** The browser discovers the script earlier than at the end of `<body>`, without blocking rendering.
Placing it at the end of `<body>` would work the same way and is a matter of preference.

## 005 – Self-hosted variable WOFF2 fonts

**Status:** accepted

**Context:** The design uses Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono. Loading them from Google Fonts
sends visitor IP addresses to a third party, which is a GDPR issue in Germany. The design needs Next in four weights
(400, 600, 700, 800) and Mono in two (400, 500).

**Decision:** Both families are served from `assets/fonts/` as one variable WOFF2 file each (weights 200–800), taken
converted from the variable TTF builds in the Google Fonts repository (version 2.001) with fontTools.
`@font-face` rules live in `assets/styles/fonts.css` with `font-display: swap`. The SIL Open Font License texts from
the same repository are stored next to the fonts.

The first version used the variable WOFF2 files from the Braille Institute download. Firefox rejected their `avar`
table ("Axis value map out of order"): the weight axis maps -1.0 to 0.018, above the value for 0.0. Firefox then
interpolates weights linearly, so e.g. 700 renders differently from the designer's intent and possibly from other
browsers. The Google Fonts builds have a correctly ordered `avar` table.

**Consequences:**

- No request to a third-party font host.
- Next is 48 KB and Mono 26 KB as variable files (Braille Institute files: 78 KB and 39 KB; four static Next weights:
  98 KB). Any weight can be used without extra requests.
- License text and font files come from the same source.
- Italic styles are not included; browsers would synthesize them if ever used.
- Whether the OFL text must accompany self-hosted web fonts is not stated clearly by the OFL documentation, so it is
  included to be safe.
- The OFL has no Reserved Font Names for these fonts, so converting TTF to WOFF2 is allowed.

## 006 – Teal palette in oklch, teal-700 for interactive elements

**Status:** accepted

**Context:** The brief asks for a clean look with teal as primary color. The guidelines require oklch values and
WCAG 2.1 AA contrast. Color names are English.

**Decision:** A teal scale with hue 190–205 (`teal-50` to `teal-900`), slightly teal-tinted neutrals (`ink`, `muted`,
`surface`) and `coral` for the emergency notice. Buttons and links use `teal-700`
(`oklch(0.48 0.085 196)`, 6.2:1 on white). Lighter steps are limited to large text (`teal-600`, 4.4:1) or decoration
(`teal-500`, 3.0:1). The style direction is "A – clear and calm" plus the emergency band from direction B (see
`web/dentist-practice/resources/moodboard.html`).

**Consequences:** Body text and interactive elements meet AA. Contrast ratios were calculated from oklch values and
must be re-checked with an external checker before release.
