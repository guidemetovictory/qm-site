// inline.js — bundles dist output into a single portable HTML file
// run after: npm run build

import fs from 'fs'
import path from 'path'

const dist = './dist'
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')

// Find hashed asset filenames from dist
const assets = fs.readdirSync(path.join(dist, 'assets'))
const cssFile = assets.find(f => f.endsWith('.css'))
const jsFile  = assets.find(f => f.endsWith('.js'))

const css = fs.readFileSync(path.join(dist, 'assets', cssFile), 'utf8')
const js  = fs.readFileSync(path.join(dist, 'assets', jsFile),  'utf8')

// Replace <link rel="stylesheet"> and <script> tags with inlined content
let html = template
  .replace(/<link rel="stylesheet"[^>]*>/, `<style>${css}</style>`)
  .replace(/<script type="module"[^>]*><\/script>/, `<script>${js}</script>`)

fs.writeFileSync('qm-entry.html', html)
console.log(`built: qm-entry.html (${(html.length / 1024).toFixed(1)} kB)`)
