/**
 * Uploads the build of one work sample to the web server via FTPS.
 *
 * npm runs workspace scripts inside the workspace folder, so the current working
 * directory is the work sample (e.g. web/dentist-practice). Its `dist/` folder is
 * synced to `<FTP_SERVER_DIR>/<package name>/`. After the first run, ftp-deploy
 * only transfers changed files; it keeps track of them in a state file on the server.
 *
 * Credentials are read from environment variables (see .env.example), never from
 * files tracked by Git. ES modules always run in strict mode, so no 'use strict' is needed.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { deploy } from '@samkirkland/ftp-deploy';
import { Client } from 'basic-ftp';

const REQUIRED_VARIABLES = ['FTP_SERVER', 'FTP_USERNAME', 'FTP_PASSWORD', 'FTP_SERVER_DIR'];
const STATE_FILE = '.ftp-deploy-sync-state.json';

/**
 * Collects the deployment settings from the environment.
 * Stops early with a readable message if a required variable is missing,
 * instead of failing later with an unclear connection error.
 */
function readConfig() {
    const missing = REQUIRED_VARIABLES.filter((name) => !process.env[name]);

    if (missing.length > 0) {
        throw new Error(`Missing environment variables: ${missing.join(', ')}. See .env.example.`);
    }

    return {
        server: process.env.FTP_SERVER,
        username: process.env.FTP_USERNAME,
        password: process.env.FTP_PASSWORD,
        serverDir: process.env.FTP_SERVER_DIR,
        port: Number(process.env.FTP_PORT ?? 21),
        protocol: process.env.FTP_PROTOCOL ?? 'ftps',
        security: process.env.FTP_SECURITY ?? 'strict',
        dryRun: process.env.FTP_DRY_RUN === 'true',
    };
}

/**
 * Appends a slash to a directory path if it is missing,
 * because ftp-deploy requires `local-dir` and `server-dir` to end with one.
 */
function withTrailingSlash(directory) {
    return directory.endsWith('/') ? directory : `${directory}/`;
}

/**
 * Reads the package name of the work sample in the current working directory.
 * The name becomes the sample's folder on the server.
 */
async function readPackageName() {
    const packageJson = await readFile(path.join(process.cwd(), 'package.json'), 'utf8');
    return JSON.parse(packageJson).name;
}

/**
 * Creates an empty sync state file on the server if none exists yet.
 *
 * ftp-deploy starts by downloading this file. When it is missing, some FTPS servers
 * reset the data connection (ECONNRESET), which closes the FTP client and aborts the
 * whole deployment. An empty state tells ftp-deploy that nothing has been uploaded
 * yet, so it uploads every file and then replaces the state with the real one.
 *
 * The check uses the SIZE command on the control connection, so a missing file
 * cannot break a data connection. If SIZE fails for another reason, the file is
 * recreated; the only cost is that the next deployment uploads all files again.
 */
async function ensureSyncState(config, serverDir) {
    const client = new Client();

    try {
        await client.access({
            host: config.server,
            user: config.username,
            password: config.password,
            port: config.port,
            secure: config.protocol === 'ftps-legacy' ? 'implicit' : config.protocol === 'ftps',
            secureOptions: { rejectUnauthorized: config.security === 'strict' },
        });

        // ensureDir creates missing folders and changes into the target folder.
        await client.ensureDir(serverDir);

        try {
            await client.size(STATE_FILE);
            return;
        } catch {
            // No state file yet: this is the first deployment of this work sample.
        }

        const emptyState = {
            description: 'Sync state of ftp-deploy. Do not delete, or the next deployment uploads all files again.',
            version: '1.0.0',
            generatedTime: Date.now(),
            data: [],
        };

        await client.uploadFrom(Readable.from([JSON.stringify(emptyState, null, 4)]), STATE_FILE);
        console.info(`Created an empty ${STATE_FILE} in ${serverDir}`);
    } finally {
        client.close();
    }
}

/**
 * Runs the deployment and sets a failing exit code on errors,
 * so `npm run deploy --workspaces` reports which sample failed.
 */
async function main() {
    const config = readConfig();
    const packageName = await readPackageName();
    const serverDir = `${withTrailingSlash(config.serverDir)}${packageName}/`;

    console.info(`Deploying ${packageName} to ${config.server}:${serverDir}${config.dryRun ? ' (dry run)' : ''}`);

    // A dry run must not change the server, so the state file is only created for real deployments.
    if (!config.dryRun) {
        await ensureSyncState(config, serverDir);
    }

    await deploy({
        server: config.server,
        username: config.username,
        password: config.password,
        port: config.port,
        protocol: config.protocol,
        security: config.security,
        'local-dir': './dist/',
        'server-dir': serverDir,
        'dry-run': config.dryRun,
        'log-level': 'standard',
    });
}

main().catch((error) => {
    console.error(`Deployment failed: ${error.message}`);
    process.exitCode = 1;
});
