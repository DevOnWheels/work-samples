import { defineConfig } from "vite";

export default defineConfig({
    // Relative asset paths, so the build also works in a sub-directory
    // of the remote server (each work sample gets its own folder there).
    base: './'
})