/**
 * GitHub Pages serves the root folder of the main branch, so the finished site
 * has to sit there. Copies dist/ over it and clears out the previous build's files.
 */
import { cpSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
rmSync(`${root}assets`, { recursive: true, force: true })
cpSync(`${root}dist`, root, { recursive: true })
console.log('Site copied to the root folder. Commit it and push main to publish.')
