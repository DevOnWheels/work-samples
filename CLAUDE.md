# CLAUDE.md – Work samples for Dev On Wheels

## Purpose of this document

This file guides Claude Code while implementing this project. Follow the guidelines below, work through the phases in
order, and consider a phase complete only when all of its acceptance criteria are met.

## Goal

The project exists to showcase multiple small work samples for customer websites. Customers can be in the health segment, clubs/associations, and small businesses.
Its code and README should demonstrate:

1. a clean, modern **Semantic HTML and Tailwind** frontend,
1. a reflective stance on **AI-assisted development** (where Claude Code helped and where it did not),
1. how to create modern and accessible websites.

Small, finished, and polished beats large and half-done. Target scope: a few working days.

## Developer profile (context for Claude)

- Strong skills: HTML, CSS/SCSS, JavaScript, Git.
- Basic skills: Tailwind.
- **Therefore, briefly explain Tailwind patterns** the first time you use them (special classes, especially layout
  classes). The developer must be able to explain every line in a job interview.
- Talk to the developer in **German**, using the informal "du". Everything that goes into the technical documentation (`docs/`) is
  written in **English**, the README and the content of the work samples are in **German** (see guidelines).

## Tech stack (mandatory)

| Area           | Choice                                     |
| -------------- | ------------------------------------------ |
| Build          | Vite                                       |
| Frontend       | Semantic HTML, Javascript in `strict` mode |
| Styling        | Tailwind, CSS Modules                      |
| Frontend tests | Vitest                                     |
| Code quality   | ESLint, Prettier                           |
| CI/CD          | GitHub Actions                             |

Only add new dependencies after asking and briefly justify each one.

## Hosting constraints (mandatory)

- Static HTML and JavaScript only
- Do not introduce any component that needs a running backend, a database server, or paid infrastructure. If a feature
  seems to require one, stop and ask first.

## Design resources

- As placeholders, use pictures fitting the work sample from Pexels and/or Unsplash. Note the usage of the respective provider in an imprint page (Impressum).

## Project structure

```
/
├── CLAUDE.md
├── LICENSE
├── README.md
├── web/                            # each work sample has its own directory here
├── docs/
│   ├── decisions.md                # short architecture decision records (ADR style)
│   └── ai-assisted-development.md  # explanations why CLAUDE has made a technical decision
└── .github/workflows/
```

## Guidelines

### General

- Each website project has its own directory in the `web/` folder.
- **Language:** – English for code, identifiers, comments, commit messages, and all documents under `docs/`. The README and the content of each work sample are written in German.
- Work in **small, traceable steps**. One commit = one logical change, using Conventional Commits (`feat:`, `fix:`,
  `test:`, `docs:`, `refactor:`, `style:`, `chore:`, `ci:`).
- Before larger changes, briefly outline the plan and wait for confirmation.

### Frontend

- JavaScript `strict`
- Methods and classes in JavaScript must be commented to outline the reason and functionality.
- **Accessibility**: full keyboard operability, visible focus, sufficient contrast (WCAG 2.1 AA), a color-blind-friendly
  color scale, a legend with text rather than color alone, and key figures also shown as a table/list next to the map. Each picture should have an alt text if necessary.
- Responsive: usable from 375 px width upwards.
- Colors should be written in oklch values.

### AI-assisted development (documentation requirement)

- Maintain `docs/ai-assisted-development.md` throughout the project: Where did Claude Code speed things up? Where did it
  need correcting? Which parts were deliberately written by hand or reviewed with extra care, and why?
- Actively tell the developer when you are **not sure** about an API, a data field or a license instead of guessing.

## Working mode

The goal is a project the developer understands line by line – not a codebase generated in one go. These rules take
precedence over working through the phases quickly.

- **One task per step.** Each step covers a single, clearly defined task and touches only a few files. Never implement a
  whole phase at once.
- **Plan first, then wait.** Before every step, present a short plan (what, which files, why) and wait for explicit
  approval before changing any code.
- For each work sample the developer
- **No commits by Claude.** Claude proposes a commit message; the developer reviews the diff and commits himself.
- Each work sample must be created in its own feature branch.

## Phases

### Phase 0 – Setup

Design sketch: find inspirations and resources for the design of the work sample.

### Phase 1 – Implementation

Work sample scaffold: assets like scripts, styles, fonts, and images are stored in an extra directory within the work sample. Use only Semantic HTML, if no fitting semantic tag can be used, use ARIA properties instead. Create the design with Tailwind.

### Phase 2 – Quality

ESLint/Prettier, CI workflow (lint, test, build) passing.

### Phase 3 – Polish & release

Accessibility review, responsive layout, README with a screenshot and a short introduction for the new work sample, and an "AI-assisted development" section.

## Acceptance criteria

### Functional

- [ ] Validation: each work sample must pass the W3C HTML and CSS validator.
- [ ] Performance: each work sample should score a minimum of 90 on https://www.yellowlab.tools

### Quality

- [ ] `npm run lint`, `npm test` and `npm run build` pass without errors.
- [ ] The GitHub Actions workflow is green and deploys automatically to a specified remote directory.
- [ ] Lighthouse (desktop): Performance ≥ 85, Accessibility ≥ 95.
- [ ] The entire work sample is keyboard-operable; contrast meets WCAG 2.1 AA.

### Documentation & privacy

- [ ] All repository technical content (`docs/`, code comments, commits) is in English. The content of the work sample and README file is in German.
- [ ] README with a screenshot, live link, and motivation for each work sample.
- [ ] `docs/ai-assisted-development.md` contains concrete examples of where AI helped and where it did not.
- [ ] `docs/decisions.md` contains at least three justified decisions (e.g., a choice of color scale, popup functionality, or usage of ARIA tags instead of semantic HTML).
- [ ] The developer can explain the structure and key code sections without assistance.

## Definition of Done (per task)

The code is written, tests present and passing, lint clean, docs updated where needed, a meaningful commit message
proposed (the developer reviews the diff and commits himself), and a short summary for the developer: what was done,
what is still open, and what he should take a closer look at.
