import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    // Relative asset paths, so the build also works in a subdirectory
    // of the remote server (each work sample gets its own folder there).
    base: './',
    plugins: [tailwindcss()],
});
