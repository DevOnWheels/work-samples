import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    // Relative asset paths, so the build also works in a subdirectory
    // of the remote server (each work sample gets its own folder there).
    base: './',
    plugins: [tailwindcss()],
    build: {
        // Vite only builds index.html by default; every other page must be listed as an entry point.
        rollupOptions: {
            input: {
                main: resolve(import.meta.dirname, 'index.html'),
                impressum: resolve(import.meta.dirname, 'impressum.html'),
                datenschutz: resolve(import.meta.dirname, 'datenschutz.html'),
                barrierefreiheit: resolve(import.meta.dirname, 'barrierefreiheit.html'),
            },
        },
    },
});
