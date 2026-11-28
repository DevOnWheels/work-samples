# AI-assisted development

This project is built with Claude Code as an assistant. The goal is a codebase the developer understands line by
line, so Claude plans and explains while the developer reviews every change and commits it himself. This document
records where the assistant helped, where it had to be corrected, and which parts were deliberately done or checked
by hand.

Entries are grouped per work sample and phase, newest at the end.

---

## Dentist practice – Phase 0 and Phase 1 setup (2026-11-26)

### Where Claude Code sped things up

| Task                  | What Claude did                                                                                                        | Effect                                                                                    |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Design exploration    | Built a moodboard with three style directions, a teal palette in oklch and a type specimen as one HTML page.           | Three directions to compare side by side within one session instead of separate sketches. |
| Contrast check        | Converted the oklch palette to sRGB and calculated WCAG contrast ratios for every planned text/background pair.        | Showed early that `teal-600` (4.4:1) fails for normal text, so `teal-700` became primary. |
| Font license research | Compared sources on the Atkinson Hyperlegible Next license and fetched the OFL texts from the Google Fonts repository. | License question answered with primary sources and documented in ADR 005.                 |
| Font file selection   | Compared the sizes of static and variable WOFF2 files and wrote the `@font-face` rules.                                | 2 files instead of 6 static weights; Next is 48 KB instead of 98 KB.                      |
| Setup guide           | Wrote a step-by-step guide for npm workspaces, Vite and Tailwind v4 instead of generating the boilerplate.             | The developer set up the project himself and can explain each file.                       |
| Decision records      | Drafted `docs/decisions.md` from the decisions made in conversation.                                                   | Six ADRs written while the reasoning was still fresh.                                     |

### Where Claude Code needed correcting

- **Wrong license detail.** Claude stated that "Atkinson" and "Hyperlegible" are Reserved Font Names, based on a
  third-party page. The OFL text in the official Google Fonts repository lists none. Lesson: license facts only from
  the primary source.
- **Assumed license file.** Claude expected an `OFL.txt` in the Braille Institute download. The ZIP files contain
  none; the texts had to be taken from the Google Fonts repository.
- **Broken HTML after a shell edit.** The developer had reformatted `moodboard.html`. Claude's line-based `sed`
  replacement then removed half of a multi-line `<link>` tag. It was fixed by hand. Lesson: use exact,
  structure-aware edits on files a person has formatted.
- **Naming convention.** Claude used German color names ("koralle") in the moodboard. The developer asked for English
  names everywhere, which now also applies to CSS variables and Tailwind tokens.
- **Commit type.** The setup guide first proposed `build:` as a commit type, which is not in the project's list of
  Conventional Commit types. It was changed to `chore:`.

### Decided or written by hand, and why

- **Project setup.** The developer set up npm workspaces, Vite, `index.html` and `main.js` himself from the guide
  instead of letting Claude generate them. Reason: he must be able to explain every line in an interview.
- **Font files.** Claude suggested replacing the Braille Institute files with builds from the Google Fonts repository
  so that license and files share one source. The developer first kept the Braille Institute files because they are
  the newest release from the original publisher. He later found Firefox console warnings about a malformed `avar`
  table while testing the setup by hand. Claude confirmed the defect in the Braille Institute files, showed that the
  Google Fonts builds are correct, and converted those to WOFF2 (see ADR 005). The defect was found by manual browser
  testing, not by the assistant.
- **Design direction.** The developer chose direction A plus the emergency band from direction B, and confirmed the
  teal hue and the one-page layout.
- **Content.** The page title was changed to the plural "Zahnärzte" so the practice can have several dentists. The
  services are modelled on a real practice's offering (including treatment under general anaesthesia for people with
  disabilities), but all texts are written from scratch and the practice stays fictional.

### Reviewed with extra care

- **License for self-hosted web fonts.** The OFL documentation calls `@font-face` hosting "distribution" but does
  not say clearly whether the license text must be shipped with web fonts. The OFL texts are included to be safe.
- **Contrast ratios.** Calculated by Claude from oklch values. They must be re-checked with an external tool before
  release.
- **Tool versions.** The setup guide targets Vite 8.4 and Tailwind 4.3.5, as reported by npm. Claude had not run this
  exact combination and said so in the guide.

## Repository – Deployment script (2026-11-26)

### Where Claude Code sped things up

- Read the ftp-deploy README and type definitions, checked that the package's CommonJS build can be imported with
  named ES module imports, and wrote `scripts/deploy.js` with a clear error for missing settings.
- Tested the failure paths without real credentials: missing variables and an unreachable server both end with a
  readable message and a failing exit code, and the password never appears in the log.
- Ran `npm audit` after installing and reported the open `basic-ftp` advisories instead of hiding them.

### Where Claude Code needed correcting or clarification

- **SFTP vs. FTPS.** The developer first described the host as offering SFTP. Claude pointed out that ftp-deploy
  only supports FTP and FTPS, and asked for the protocol shown in the FTP client before installing anything. The
  server address starts with `ftps://`, so FTPS works.
- **Uncertainty kept open:** whether the host uses explicit FTPS (port 21) or implicit FTPS (port 990) was not
  verified. Both are configurable in `.env`, and the first run uses `FTP_DRY_RUN=true`.

- **First deployment failed.** Claude stated that ftp-deploy handles a missing state file on the first run, based on
  its source code. On the developer's server the attempt to download the missing file reset the FTPS data
  connection (ECONNRESET) and aborted the deployment. The developer remembered that his private site only worked with
  an existing state file; Claude then traced the error through the stack trace and added a step that creates an
  empty state file first.

### Decided by the developer

- Server folder `work-samples/` with one sub-folder per sample, and the requirement that `npm run deploy` handles all
  samples while `-w` targets a single one.

## Repository – Securing deployment secrets (2026-11-28)

### Where Claude Code helped

- Explained who can access GitHub Actions secrets in public and private repositories, including the difference
  between repository and environment secrets and why pull requests from forks get no secrets.
- Searched the Git history for committed credentials before the repository was made public.
- Pointed out that environment secrets alone do not protect against a collaborator with write access, because that
  person could change the workflow on `main`.

### Where the developer corrected or completed the picture

- **Rulesets on private repositories.** Claude recommended a ruleset for `main` without knowing that GitHub does not
  enforce rulesets on private repositories on a free plan. The developer found this message while setting it up.
- **Not verified by Claude:** that personal-account repositories offer no read-only role for collaborators. Claude
  stated this as its understanding and asked the developer to check it in the settings.

### Decided by the developer

- Make the repository public and withdraw the collaborator invitation, although the work sample is not finished yet,
  and keep the environment restriction as a second layer (ADR 009).
