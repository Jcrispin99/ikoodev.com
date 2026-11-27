// Pure planning step of the skills installer: decides which files to download
// and where each one lands. No I/O here, so it can be tested on its own.

/**
 * @typedef {{ name: string, repo: string, ref: string, path: string }} Skill
 * @typedef {{ path: string, type: string }} TreeEntry
 * @typedef {{ url: string, dest: string }} PlannedFile
 */

/**
 * @param {TreeEntry[]} tree   GitHub recursive tree of the skill's repository
 * @param {Skill} skill        one entry of skills.manifest.json
 * @param {string[]} roots     agent skill folders, e.g. ['.agents/skills', '.claude/skills']
 * @returns {PlannedFile[]}
 */
export function planSkillFiles(tree, skill, roots) {
  const prefix = `${skill.path}/`
  const files = tree
    .filter((entry) => entry.type === 'blob' && entry.path.startsWith(prefix))
    .map((entry) => entry.path.slice(prefix.length))

  if (!files.includes('SKILL.md')) {
    throw new Error(`No SKILL.md in ${skill.repo}/${skill.path} (manifest entry "${skill.name}")`)
  }

  return roots.flatMap((root) =>
    files.map((relative) => ({
      url: rawUrl(skill, `${prefix}${relative}`),
      dest: `${root}/${skill.name}/${relative}`,
    })),
  )
}

/** @param {Skill} skill @param {string} path */
function rawUrl(skill, path) {
  const encoded = path.split('/').map(encodeURIComponent).join('/')
  return `https://raw.githubusercontent.com/${skill.repo}/${skill.ref}/${encoded}`
}
