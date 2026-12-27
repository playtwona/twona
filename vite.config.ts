import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { loadEnv, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))

/** GitHub Pages can't send headers, so the content rules travel in the page. Built site only. */
const contentRules = (scores = ''): Plugin => ({
  name: 'content-rules',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      injectTo: 'head-prepend',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        content:
          `default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self' ${scores}; base-uri 'none'; form-action 'none'`,
      },
    },
  ],
})

/** The score server, if this build has one. Without VITE_SCORES_URL the comparison is not shown. */
const scoreServer = (mode: string) => {
  const url = loadEnv(mode, here('.')).VITE_SCORES_URL
  return url && new URL(url).origin
}

export default defineConfig(({ mode }) => ({
  root: here('src'),
  envDir: here('.'),
  publicDir: here('public'),
  // Relative links, so the site works at playtwona.github.io/twona/ and at a domain of its own.
  base: './',
  plugins: [react(), contentRules(scoreServer(mode))],
  build: { outDir: here('dist'), emptyOutDir: true, assetsInlineLimit: 0 },
  test: { root: here('.'), include: ['tests/*.test.ts'] },
}))
