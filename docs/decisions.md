# Architecture decisions

Short architecture decision records (ADR). Each entry states the context, the decision and its consequences.
Newer decisions are appended at the end. A decision that is replaced keeps its entry and is marked as superseded.

| No. | Decision                                                 | Scope            | Date       |
| --- | -------------------------------------------------------- | ---------------- | ---------- |
| 001 | npm workspaces, one package per work sample              | Repository       | 2026-11-26 |
| 002 | Relative base path for Vite builds                       | Repository       | 2026-11-26 |
| 003 | Strict mode through ES modules instead of `'use strict'` | Repository       | 2026-11-26 |
| 004 | Module script in `<head>`                                | Repository       | 2026-11-26 |
| 005 | Self-hosted variable WOFF2 fonts                         | Dentist practice | 2026-11-26 |
| 006 | Teal palette in oklch, teal-700 for interactive elements | Dentist practice | 2026-11-26 |
| 007 | FTPS deployment with ftp-deploy and a shared script      | Repository       | 2026-11-26 |
| 008 | HTML excluded from Prettier                              | Repository       | 2026-11-26 |
| 009 | Public repository without collaborators                  | Repository       | 2026-11-28 |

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

## 007 – FTPS deployment with ftp-deploy and a shared script

**Status:** accepted

**Context:** Work samples are published to `devonwheels.net/work-samples/<sample>/` on shared hosting that offers
FTPS. The developer already uses `@samkirkland/ftp-deploy` for his own site. Credentials must not end up in Git, and
npm runs scripts through `cmd` on Windows, so `$VARIABLE` expansion inside `package.json` scripts is not portable.

**Decision:** `@samkirkland/ftp-deploy` is a root dev dependency, called from `scripts/deploy.js` through its
JavaScript API. Each sample defines `predeploy` (build) and `deploy` (run the shared script). The script uploads the
sample's `dist/` folder to `<FTP_SERVER_DIR>/<package name>/`. Settings come from a `.env` file in the repository root,
loaded by Node's `--env-file-if-exists`; `.env` is ignored by Git and `.env.example` documents the keys. Defaults are
FTPS with strict certificate checking.

**Consequences:**

- `npm run deploy -w web/<sample>` builds and uploads one sample; `npm run deploy` does it for all samples in turn.
- After the first upload only changed files are transferred. ftp-deploy stores its sync state as
  `.ftp-deploy-sync-state.json` in each sample folder on the server, which makes the file list publicly readable.
- `npm audit` reports two high-severity advisories in `basic-ftp`, a dependency of ftp-deploy, with no fix available
  (denial of service through malicious directory listings, crash on CR/LF in passwords). The tool only connects to
  the developer's own server with his own credentials, so the risk is accepted.
- The CI runs `npm audit --omit=dev --audit-level=high`. It checks only runtime dependencies, i.e. code that could end
  up on the website. There are none at the moment, since every sample ships only built HTML, CSS and JS. The
  `basic-ftp` advisories therefore do not fail the pipeline, but `npm ci` still prints them as a warning. A full
  `npm audit` would fail every run until `basic-ftp` publishes a fix; the advisories are re-checked when dependencies
  are updated.
- On the first deployment of a sample, ftp-deploy tries to download a state file that does not exist yet. The
  developer's FTPS server then resets the data connection (ECONNRESET) and the deployment aborts. The script therefore
  uploads an empty state file first (checked with the SIZE command on the control connection). This needs
  `basic-ftp` as a direct dev dependency; it is already installed as a dependency of ftp-deploy.
- The CI deploys from `main` with the same `npm run deploy` as a local run. The deploy job only starts after lint,
  test, audit and build have passed.
- Credentials (`FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`) and the variable `FTP_SERVER_DIR` are stored in the GitHub
  environment `production`, not at repository level, and the deploy job declares `environment: production`. The
  environment is limited to the `main` branch. Since a collaborator with write access was added, this keeps workflows
  on other branches from reading the credentials: repository-level secrets are available to every workflow on every
  branch.
- While the repository was private on a free plan, GitHub did not enforce rulesets, so a collaborator with write
  access could have pushed a modified workflow directly to `main` and reached the credentials. This gap is closed by
  making the repository public without collaborators (see ADR 009); the environment restriction stays in place as a
  second layer.

## 008 – HTML excluded from Prettier

**Status:** accepted

**Context:** Prettier formats the whole repository (`npm run format`, checked by `npm run lint`). For HTML it breaks
long attribute lists over several lines and moves closing tags, e.g. `>Termin vereinbaren</a` on its own line. The
developer found the result hard to read, especially with long Tailwind class lists.

**Decision:** `.prettierignore` excludes `*.html`. HTML keeps the developer's own formatting; JavaScript, CSS, JSON,
YAML and Markdown are still formatted by Prettier.

**Consequences:**

- HTML formatting is not checked automatically and relies on the developer's discipline and editor settings.
- W3C validation (an acceptance criterion) is unaffected, since it checks markup, not formatting.

## 009 – Public repository without collaborators

**Status:** accepted

**Context:** The repository is a portfolio and is meant to be read by customers and employers. A friend was invited
as a collaborator so he could look at the code. On a personal GitHub account, collaborators on a private repository
always get write access, and a free plan does not enforce rulesets on private repositories. With write access, a
collaborator could push a workflow to `main` that reads the deployment credentials (ADR 007).

**Decision:** The repository is made public and the collaborator invitation is withdrawn. Anyone can read the code
without an account or invitation. The deployment credentials stay in the `production` environment, limited to `main`,
and a ruleset protects `main` (pull request required; the owner is on the bypass list).

**Consequences:**

- The code, the commit history, the ADRs and this documentation are public. The work sample is still unfinished,
  which is visible to visitors until phase 3.
- No credentials were ever committed: `.env` is ignored by Git, and the history was checked for `FTP_PASSWORD`
  values before the switch.
- Rulesets are enforced on public repositories, so `main` only changes through pull requests (or by the owner).
- Workflows triggered by pull requests from forks get no secrets, so outside contributions cannot reach the
  credentials. Workflows must not use `pull_request_target`, which would run with secrets.
- Contributions from others happen through forks and pull requests, not through collaborator access.
