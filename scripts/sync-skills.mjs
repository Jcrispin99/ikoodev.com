#!/usr/bin/env node
// Installs the UI skills listed in skills.manifest.json (picked from
// https://www.ui-skills.com) for both agents used on this project:
//   - Codex       -> .agents/skills/<name>/
//   - Claude Code -> .claude/skills/<name>/
// Idempotent: each skill folder is wiped and rewritten on every run.
//
// Usage: npm run skills:sync

import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { planSkillFiles } from './skills-plan.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const AGENT_ROOTS = ['.agents/skills', '.claude/skills']

const manifest = JSON.parse(await readFile(join(ROOT, 'skills.manifest.json'), 'utf8'))
const trees = new Map()

for (const skill of manifest.skills) {
  const tree = await repoTree(skill.repo, skill.ref)
  const plan = planSkillFiles(tree, skill, AGENT_ROOTS)

  for (const root of AGENT_ROOTS) {
    await rm(join(ROOT, root, skill.name), { recursive: true, force: true })
  }
  for (const file of plan) {
    await download(file.url, join(ROOT, file.dest))
  }
  console.log(`✓ ${skill.name.padEnd(28)} ${plan.length / AGENT_ROOTS.length} file(s)  ← ${skill.repo}`)
}

/** @param {string} repo @param {string} ref @returns {Promise<import('./skills-plan.mjs').TreeEntry[]>} */
async function repoTree(repo, ref) {
  const key = `${repo}@${ref}`
  if (!trees.has(key)) {
    const res = await fetch(`https://api.github.com/repos/${repo}/git/trees/${ref}?recursive=1`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'skills-sync' },
    })
    if (!res.ok) throw new Error(`GitHub tree ${key}: HTTP ${res.status}`)
    trees.set(key, (await res.json()).tree)
  }
  return trees.get(key)
}

/** @param {string} url @param {string} dest */
async function download(url, dest) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
  await mkdir(dirname(dest), { recursive: true })
  await writeFile(dest, Buffer.from(await res.arrayBuffer()))
}
