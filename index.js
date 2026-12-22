/**
 * Thin bundle wrapper: register the skill that ships next to this file.
 * Cloning the same repository into a DSH skills directory works without this file.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageDir = dirname(fileURLToPath(import.meta.url))
const skillFile = join(packageDir, 'SKILL.md')

export const name = 'android-tauri-workflow'
export const inject = ['skills']

function unquote(value) {
  if (value.startsWith('"') && value.endsWith('"')) return JSON.parse(value)
  if (value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1).replaceAll("''", "'")
  return value
}

function readSkill() {
  const raw = readFileSync(skillFile, 'utf8')
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  if (!match) throw new Error('SKILL.md: missing YAML frontmatter')

  const field = (key) => {
    const line = match[1].split(/\r?\n/).find(candidate => candidate.startsWith(`${key}:`))
    if (line === undefined) return undefined
    return unquote(line.slice(key.length + 1).trim())
  }

  const skillName = field('name')
  const description = field('description')
  if (typeof skillName !== 'string' || skillName.length === 0) {
    throw new Error('SKILL.md: frontmatter requires a name')
  }
  if (typeof description !== 'string' || description.length === 0) {
    throw new Error('SKILL.md: frontmatter requires a description')
  }
  return {
    name: skillName,
    description,
    content: raw.slice(match[0].length).trim(),
  }
}

export function apply(ctx) {
  const skill = readSkill()
  ctx.skills.register({
    ...skill,
    path: skillFile,
    source: 'bundled',
    resourceBase: { kind: 'directory', path: packageDir.replaceAll('\\', '/') },
  })
}
