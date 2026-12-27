import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { basename, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const errors = []
const info = []

function read(rel) {
  return readFileSync(join(root, rel), 'utf8')
}

function fail(message) {
  errors.push(message)
}

function check(condition, message) {
  if (!condition) fail(message)
}

function cjkCount(text) {
  return (text.match(/[\u3400-\u9fff]/g) ?? []).length
}

function parseFrontmatter(raw, label) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  if (!match) {
    fail(`${label}: missing YAML frontmatter`)
    return null
  }
  const lines = match[1].split(/\r?\n/)
  const field = (key) => {
    const line = lines.find(candidate => candidate.startsWith(`${key}:`))
    if (line === undefined) return undefined
    const value = line.slice(key.length + 1).trim()
    if (value.startsWith('"') && value.endsWith('"')) return JSON.parse(value)
    return value
  }
  return { body: raw.slice(match[0].length).trim(), data: match[1], field }
}

// 1. SKILL.md and its references
const skillRaw = read('SKILL.md')
const skill = parseFrontmatter(skillRaw, 'SKILL.md')
if (skill) {
  const name = skill.field('name')
  const description = skill.field('description')
  check(name === 'android-tauri-workflow', `SKILL.md: name must be android-tauri-workflow (got ${name})`)
  check(typeof description === 'string' && description.length > 0, 'SKILL.md: description is required')
  check(typeof description === 'string' && description.length <= 500, `SKILL.md: description length ${description?.length ?? 0} exceeds the 500-char catalog cap`)
  check(typeof description === 'string' && !description.includes('\n'), 'SKILL.md: description must stay on one line')
  check(/\n  license: "MIT"\n/.test(`\n${skill.data}\n`) || /\n  license: MIT\n/.test(`\n${skill.data}\n`), 'SKILL.md: metadata.license MIT missing')

  const referenced = [...skillRaw.matchAll(/`references\/([a-z0-9-]+\.md)`/g)].map(m => m[1])
  const actual = readdirSync(join(root, 'references')).filter(f => f.endsWith('.md')).sort()
  for (const ref of new Set(referenced)) check(existsSync(join(root, 'references', ref)), `SKILL.md: referenced card missing: references/${ref}`)
  for (const file of actual) check(referenced.includes(file), `unrouted reference card: references/${file}`)

  info.push(`SKILL.md: ${skillRaw.length} chars, ${cjkCount(skillRaw)} CJK, description ${description?.length ?? 0} chars (cap 500)`)
}

for (const file of readdirSync(join(root, 'references')).filter(f => f.endsWith('.md')).sort()) {
  const text = read(`references/${file}`)
  check(text.includes('**何时读**：'), `references/${file}: missing a clear "何时读" opener`)
  info.push(`references/${file}: ${text.length} chars, ${cjkCount(text)} CJK`)
}

// 2. Bundle manifest and files
const pkg = JSON.parse(read('package.json'))
check(pkg.name === 'dsh-android-tauri-workflow', 'package.json: unexpected package name')
check(typeof pkg.version === 'string' && /^\d+\.\d+\.\d+$/.test(pkg.version), 'package.json: version must be plain SemVer')
check(pkg.license === 'MIT', 'package.json: license must be MIT')
check(pkg.dsh?.bundle?.patch === './cordis.patch.yml', 'package.json: dsh.bundle.patch must point at ./cordis.patch.yml')
check(typeof pkg.engines?.dsh === 'string' && pkg.engines.dsh.length > 0, 'package.json: engines.dsh missing')
check(existsSync(join(root, 'LICENSE')), 'LICENSE missing')
check(/^MIT License\r?\n/.test(read('LICENSE')), 'LICENSE is not the MIT text')
const patch = read('cordis.patch.yml')
check(patch.includes('id: android-tauri-workflow-skill'), 'cordis.patch.yml: plugin row id missing')
check(patch.includes(`name: ${pkg.name}`), 'cordis.patch.yml: package name does not match package.json')

const skillVersion = new RegExp(`\\n  version: "?${pkg.version.replaceAll('.', '\\.')}"?\\n`)
check(skill != null && skillVersion.test(`\n${skill.data}\n`), 'SKILL.md metadata.version must match package.json version')

const requiredFiles = ['SKILL.md', 'index.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'LICENSE', 'CHANGELOG.md', 'templates/light-preview-smoke.mjs', 'templates/WORKLOG.md', 'templates/PROJECT_STATE.md']
for (const file of requiredFiles) check(existsSync(join(root, file)), `required file missing: ${file}`)
for (const entry of ['SKILL.md', 'CHANGELOG.md', 'references', 'templates', 'scripts', 'tests', 'index.js', 'cordis.patch.yml', 'icon.svg']) {
  check(pkg.files?.includes(entry), `package.json files[] is missing ${entry}`)
}
check(pkg.exports?.['.'] === './index.js', 'package.json: exports["."] must point at ./index.js')
check(pkg.exports?.['./icon'] === './icon.svg', 'package.json: ./icon export missing')

for (const file of readdirSync(join(root, 'locale')).filter(f => f.endsWith('.json'))) {
  const parsed = JSON.parse(read(`locale/${file}`))
  check(typeof parsed.meta?.title === 'string' && parsed.meta.title.length > 0, `locale/${file}: meta.title missing`)
  check(typeof parsed.meta?.description === 'string' && parsed.meta.description.length > 0, `locale/${file}: meta.description missing`)
  check(parsed.meta?.detail === undefined, `locale/${file}: no detail document is declared`)
}

// 3. Icon: self-contained SVG, no script/text/foreignObject
const icon = read('icon.svg')
check(icon.includes('viewBox="0 0 36 36"'), 'icon.svg: expected 36x36 viewBox')
for (const forbidden of ['<script', '<style', '<text', '<image', '<foreignObject', 'onload=']) {
  check(!icon.includes(forbidden), `icon.svg: forbidden element/attribute ${forbidden}`)
}

// 4. Exercise the pure frontmatter parser used by the bundle wrapper.
const mod = await import(new URL('../index.js', import.meta.url).href)
let registered
mod.apply({ skills: { register(definition) { registered = definition; return () => {} } } })
check(registered?.name === 'android-tauri-workflow', 'index.js: did not register android-tauri-workflow')
check(registered?.description === skill?.field('description'), 'index.js: registered description differs from SKILL.md')
check(registered?.content === skill?.body, 'index.js: registered content differs from SKILL.md body')
check(registered?.resourceBase?.kind === 'directory', 'index.js: resourceBase should be a directory')
check(
  registered?.resourceBase?.path === root.replaceAll('\\', '/').replace(/\/$/, ''),
  'index.js: resourceBase path should be the package root',
)
check(registered?.source === 'bundled', 'index.js: source should be bundled')
info.push('index.js: registers the expected skill definition with a mock ctx')

// 5. No public provenance file and no obvious private data in shipped text.
check(!existsSync(join(root, 'provenance.md')), 'provenance must stay local (public provenance.md is not allowed)')
check(existsSync(join(root, 'tests', 'scenarios.md')), 'tests/scenarios.md missing')
const files = []
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue
    const path = join(dir, entry.name)
    if (statSync(path).isDirectory()) walk(path)
    else if (/\.(md|js|mjs|json|ya?ml|svg|txt)$/i.test(entry.name) || entry.name === 'LICENSE') files.push(relative(root, path))
  }
}
walk(root)
const banned = [
  /(?:^|[\s"'(])[A-Za-z]:[\\/]/,
  /(?:^|[\s"'(])(?:\/Users\/|\/home\/)/,
]
const publicContactEmails = new Set(['2817526596@qq.com'])
for (const file of files) {
  const text = read(file)
  for (const pattern of banned) check(!pattern.test(text), `public file ${file} matches a private-data pattern: ${pattern}`)
  for (const email of text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) ?? []) {
    check(publicContactEmails.has(email.toLowerCase()), `public file ${file} contains an unexpected email-like string: ${email}`)
  }
  check(!/-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(text), `public file ${file} contains a private-key marker`)
}
info.push(`scanned ${files.length} public text files for private-data patterns`)

for (const line of info) console.log(`INFO  ${line}`)
if (errors.length > 0) {
  for (const message of errors) console.error(`FAIL  ${message}`)
  process.exitCode = 1
} else {
  console.log('OK: all static checks passed')
}
