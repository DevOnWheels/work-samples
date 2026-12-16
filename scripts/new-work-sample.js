/**
 * Creates a new work sample from templates/work-sample.
 *
 * Usage: npm run new -- <name> ["<Title>"]
 *   name:  folder and npm package name in kebab case, e.g. sports-club.
 *          It also becomes the folder on the web server (see scripts/deploy.js).
 *   title: the visible name of the fictional business, e.g. "TSV Ettenheim".
 *          Defaults to the name.
 *
 * The script copies the template to web/<name> and fills in the placeholders
 * __WORK_SAMPLE_NAME__, __WORK_SAMPLE_TITLE__, __YEAR__, __MONTH_YEAR__ and __DATE__
 * wherever they occur. Content placeholders in square brackets are left for the
 * developer and listed at the end. The legal texts stay in templates/texts as
 * Markdown and are not copied: they are added to the pages by hand.
 */
import { cp, readdir, readFile, writeFile, access } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const TEMPLATE_DIR = path.join(ROOT, 'templates', 'work-sample');
const NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const TEXT_EXTENSIONS = new Set(['.html', '.js', '.json', '.css', '.md']);
const CONTENT_PLACEHOLDER = /\[[A-ZÄÖÜ][^\]]*\]/g;

/**
 * Reads and checks the command line arguments.
 * Stops early with a readable message, so a typo never creates a half-finished folder.
 */
function readArguments() {
    const [name, title = name] = process.argv.slice(2);

    if (!name || !NAME_PATTERN.test(name)) {
        throw new Error('Usage: npm run new -- <name> ["<Title>"], name in kebab case, e.g. sports-club');
    }

    return { name, title };
}

/**
 * Returns true if a file or folder exists. Used to never overwrite an existing work sample.
 */
async function exists(target) {
    try {
        await access(target);
        return true;
    } catch {
        return false;
    }
}

/**
 * Escapes characters with a meaning in HTML, because the title is inserted into HTML files.
 */
function escapeHtml(text) {
    return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

/**
 * Builds the values for all placeholders. Dates are German, like the content of the work samples.
 */
function buildReplacements(name, title) {
    const today = new Date();

    return {
        __WORK_SAMPLE_NAME__: name,
        __WORK_SAMPLE_TITLE__: escapeHtml(title),
        __YEAR__: String(today.getFullYear()),
        __MONTH_YEAR__: new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' }).format(today),
        __DATE__: new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }).format(today),
    };
}

/**
 * Lists all files below a folder, recursively, as absolute paths.
 */
async function listFiles(dir) {
    const entries = await readdir(dir, { recursive: true, withFileTypes: true });
    return entries.filter((entry) => entry.isFile()).map((entry) => path.join(entry.parentPath, entry.name));
}

/**
 * Replaces the placeholders in every text file of the new work sample.
 * Binary files such as fonts are skipped. Returns the content placeholders that are left, per file.
 */
async function fillPlaceholders(dir, replacements) {
    const remaining = [];

    for (const file of await listFiles(dir)) {
        if (!TEXT_EXTENSIONS.has(path.extname(file))) {
            continue;
        }

        let content = await readFile(file, 'utf8');
        for (const [placeholder, value] of Object.entries(replacements)) {
            content = content.replaceAll(placeholder, value);
        }
        await writeFile(file, content);

        const open = content.match(CONTENT_PLACEHOLDER);
        if (open) {
            remaining.push({ file: path.relative(dir, file), count: open.length });
        }
    }

    return remaining;
}

/**
 * Copies the template, fills it in and prints the next steps.
 */
async function main() {
    const { name, title } = readArguments();
    const target = path.join(ROOT, 'web', name);

    if (await exists(target)) {
        throw new Error(`web/${name} already exists. Choose another name.`);
    }

    await cp(TEMPLATE_DIR, target, { recursive: true });
    const remaining = await fillPlaceholders(target, buildReplacements(name, title));

    console.log(`Created web/${name} for "${title}".`);
    if (remaining.length > 0) {
        console.log('Content placeholders in square brackets left to fill in:');
        for (const { file, count } of remaining) {
            console.log(`  ${file}: ${count}`);
        }
    }
    console.log('\nNext steps:');
    console.log(`  git switch -c feature/${name}`);
    console.log('  npm install');
    console.log(`  npm run dev -w ${name}`);
    console.log('  Add the legal texts from templates/texts/*.md to the pages');
}

main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
