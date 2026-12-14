import { defineConfig } from 'vite'

// On GitHub Pages the app is served from /FlagSmith/ (case-sensitive repo name).
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/FlagSmith/' : '/',
})