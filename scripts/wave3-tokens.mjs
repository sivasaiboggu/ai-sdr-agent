// Wave 3 token generator: builds the kraft palette into tokens.json and
// tokens.css from one hex source of truth. Run from the repo root:
//   node scripts/wave3-tokens.mjs
// Verifies every WCAG pair meets its minimum before writing.
import { readFileSync, writeFileSync } from 'node:fs'

const ROOT = new URL('..', import.meta.url).pathname

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function hexToOklch(hex) {
  const [r8, g8, b8] = hexToRgb(hex).map((v) => v / 255)
  const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const [r, g, b] = [r8, g8, b8].map(toLinear)
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
  const lc = Math.cbrt(l)
  const mc = Math.cbrt(m)
  const sc = Math.cbrt(s)
  const L = 0.2104542553 * lc + 0.7936177850 * mc - 0.0040720468 * sc
  const a = 1.9779984951 * lc - 2.4285922050 * mc + 0.4505937099 * sc
  const bb = 0.0259040371 * lc + 0.7827717662 * mc - 0.8086757660 * sc
  const C = Math.sqrt(a * a + bb * bb)
  let h = (Math.atan2(bb, a) * 180) / Math.PI
  if (h < 0) h += 360
  return `oklch(${L.toFixed(5)} ${C.toFixed(5)} ${h.toFixed(3)})`
}

function luminance(hex) {
  const channels = hexToRgb(hex).map((v) => v / 255)
  const linear = channels.map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722
}

function ratio(fg, bg) {
  const a = luminance(fg)
  const b = luminance(bg)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

const entry = (hex) => ({ hex, oklch: hexToOklch(hex) })

// Warm kraft neutral ramp, hue near 45.
const neutral = {
  0: '#fbf6e9', 50: '#f5edd9', 100: '#ede3cb', 200: '#ddcfab',
  300: '#c3b28a', 400: '#a08c62', 500: '#857052', 600: '#6b5d49',
  700: '#4f4433', 800: '#33291b', 900: '#231c12', 950: '#171208',
}

const light = {
  canvas: '#efe7d3', paper: '#f8f2e4', inset: '#e9dfc6', ink: '#231c12',
  muted: '#6b5d49', rule: '#d3c5a3', edge: '#8a7a5e', inverse: '#f8f2e4',
  inversePaper: '#231c12', accent: '#a63a22', accentOnRail: '#a63a22',
  accentHover: '#8c2f1b', onAccent: '#fbf6e9', success: '#2f6b4f',
  warning: '#8a5a12', danger: '#9c2f24', info: '#a63a22', disabled: '#6b5d49',
}

const dark = {
  canvas: '#1b150e', paper: '#241c12', inset: '#2f2618', ink: '#f1e8d2',
  muted: '#c3b294', rule: '#4a3d28', edge: '#8a7a5e', inverse: '#1b150e',
  inversePaper: '#f1e8d2', accent: '#e08a6d', accentOnRail: '#e08a6d',
  accentHover: '#efa98e', onAccent: '#2a1409', success: '#8fd3ae',
  warning: '#efc27e', danger: '#f0a297', info: '#e08a6d', disabled: '#c3b294',
}

const pairSpecs = [
  ['ink', 'paper', 4.5], ['ink', 'canvas', 4.5],
  ['muted', 'paper', 4.5], ['muted', 'canvas', 4.5], ['muted', 'inset', 4.5],
  ['onAccent', 'accent', 4.5], ['onAccent', 'accentHover', 4.5],
  ['accent', 'paper', 4.5], ['accent', 'canvas', 4.5], ['accent', 'inset', 4.5],
  ['inverse', 'inversePaper', 4.5],
  ['success', 'paper', 4.5], ['warning', 'paper', 4.5], ['danger', 'paper', 4.5],
  ['info', 'paper', 4.5],
  ['success', 'canvas', 4.5], ['warning', 'canvas', 4.5], ['danger', 'canvas', 4.5],
  ['info', 'canvas', 4.5],
  ['edge', 'paper', 3], ['edge', 'canvas', 3], ['edge', 'inset', 3],
  ['disabled', 'inset', 4.5],
]

const pairs = pairSpecs.map(([foreground, background, minimum]) => {
  const lightRatio = Number(ratio(light[foreground], light[background]).toFixed(2))
  const darkRatio = Number(ratio(dark[foreground], dark[background]).toFixed(2))
  if (lightRatio < minimum || darkRatio < minimum) {
    throw new Error(`${foreground} on ${background}: light ${lightRatio}, dark ${darkRatio}, minimum ${minimum}`)
  }
  return { foreground, background, minimum, light: lightRatio, dark: darkRatio }
})

const tokensPath = `${ROOT}frontend/src/lib/tokens.json`
const tokens = JSON.parse(readFileSync(tokensPath, 'utf8'))
tokens.color.neutral = Object.fromEntries(Object.entries(neutral).map(([k, hex]) => [k, entry(hex)]))
tokens.color.modes.light = Object.fromEntries(Object.entries(light).map(([k, hex]) => [k, entry(hex)]))
tokens.color.modes.dark = Object.fromEntries(Object.entries(dark).map(([k, hex]) => [k, entry(hex)]))
tokens.contrast.pairs = pairs
tokens.type.display.family = 'Fraunces'
tokens.type.display.tracking = '-0.02em'
tokens.type.text.family = 'Fraunces'
tokens.type.record.family = 'Fraunces'
tokens.shadow['1'] = '0 1px 2px rgb(35 28 18 / 8%), 0 1px 4px rgb(35 28 18 / 4%)'
tokens.shadow['2'] = '0 4px 8px rgb(35 28 18 / 10%), 0 12px 24px rgb(35 28 18 / 10%)'
tokens.shadow['3'] = '0 12px 28px rgb(35 28 18 / 16%), 0 28px 52px rgb(35 28 18 / 14%)'
writeFileSync(tokensPath, `${JSON.stringify(tokens, null, 2)}\n`)
console.log('tokens.json written')

// tokens.css: hex block, dark hex block, oklch blocks. Keep the rest of the file.
const cssPath = `${ROOT}frontend/src/tokens.css`
let css = readFileSync(cssPath, 'utf8')

function block(selector, values) {
  const lines = Object.entries(values).map(([k, v]) => `  --${k}: ${v};`)
  return `${selector} {\n${lines.join('\n')}\n}`
}

const toKebab = (key) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
const neutralHex = Object.fromEntries(Object.entries(neutral).map(([k, hex]) => [`neutral-${k}`, hex]))
const lightHex = Object.fromEntries(Object.entries(light).map(([k, hex]) => [toKebab(k), hex]))
const darkHex = Object.fromEntries(Object.entries(dark).map(([k, hex]) => [toKebab(k), hex]))
const neutralOk = Object.fromEntries(Object.entries(neutral).map(([k, hex]) => [`neutral-${k}`, hexToOklch(hex)]))
const lightOk = Object.fromEntries(Object.entries(light).map(([k, hex]) => [toKebab(k), hexToOklch(hex)]))
const darkOk = Object.fromEntries(Object.entries(dark).map(([k, hex]) => [toKebab(k), hexToOklch(hex)]))

// The hex :root block runs from ':root {' to the first ':root[data-theme="dark"] {'
// Rebuild the two hex blocks and two oklch blocks directly.
const staticVars = `  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --transparent: transparent;
  --scrim: rgb(35 28 18 / 60%);
  --target: 44px;
  --radius-sheet: 16px;
  --radius-control: 4px;
  --radius-overlay: 8px;
  --shadow-1: 0 1px 2px rgb(35 28 18 / 8%), 0 1px 4px rgb(35 28 18 / 4%);
  --shadow-2: 0 4px 8px rgb(35 28 18 / 10%), 0 12px 24px rgb(35 28 18 / 10%);
  --shadow-3: 0 12px 28px rgb(35 28 18 / 16%), 0 28px 52px rgb(35 28 18 / 14%);
  --motion-press: 140ms;
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --font-sans: "Fraunces Variable", Georgia, serif;
  --font-mono: var(--font-sans);
  --type-display: clamp(2rem, 3.5vw, 3.25rem);
  --type-feature: clamp(1.5rem, 2.6vw, 2.5rem);
  --type-section: clamp(1.125rem, 2vw, 1.375rem);
  --type-small: .8125rem;
  --body-leading: 1.6;
  --measure: 68ch;`

const hexLight = `:root {\n  color-scheme: light;\n${Object.entries({ ...neutralHex, ...lightHex }).map(([k, v]) => `  --${k}: ${v};`).join('\n')}\n${staticVars}\n}`
const hexDark = `:root[data-theme="dark"] {\n  color-scheme: dark;\n${Object.entries(darkHex).map(([k, v]) => `  --${k}: ${v};`).join('\n')}\n}`
const okLight = `:root {\n${Object.entries({ ...neutralOk, ...lightOk }).map(([k, v]) => `  --${k}: ${v};`).join('\n')}\n}`
const okDark = `:root[data-theme="dark"] {\n${Object.entries(darkOk).map(([k, v]) => `  --${k}: ${v};`).join('\n')}\n}`

const firstRoot = css.indexOf(':root {')
const supportsStart = css.indexOf('@supports (color: oklch(1 0 0)) {')
const supportsEnd = css.indexOf('@media (pointer: fine)')
if (firstRoot < 0 || supportsStart < 0 || supportsEnd < 0) throw new Error('css anchors not found')
const head = css.slice(0, firstRoot)
const tail = css.slice(supportsEnd)
css = `${head}${hexLight}\n${hexDark}\n@supports (color: oklch(1 0 0)) {\n${okLight}\n${okDark}\n}\n\n${tail}`
css = css.replace('--font-sans: "Archivo", system-ui, sans-serif;', '--font-sans: "Fraunces Variable", Georgia, serif;')
css = css.replaceAll('rgb(8 19 41', 'rgb(35 28 18')
css = css.replace('--scrim: rgb(6 15 32 / 65%);', '--scrim: rgb(35 28 18 / 60%);')
writeFileSync(cssPath, css)
console.log('tokens.css written')
for (const pair of pairs) {
  console.log(`${pair.foreground} on ${pair.background}: light ${pair.light}, dark ${pair.dark} (min ${pair.minimum})`)
}
