import { planSkillFiles } from '../scripts/skills-plan.mjs'

const skill = { name: 'baseline-ui', repo: 'ibelick/ui-skills', ref: 'main', path: 'skills/baseline-ui' }

const tree = [
  { path: 'skills/baseline-ui', type: 'tree' },
  { path: 'skills/baseline-ui/SKILL.md', type: 'blob' },
  { path: 'skills/baseline-ui/rules', type: 'tree' },
  { path: 'skills/baseline-ui/rules/spacing rules.md', type: 'blob' },
  { path: 'skills/baseline-ui-extra/SKILL.md', type: 'blob' },
  { path: 'README.md', type: 'blob' },
]

describe('planSkillFiles', () => {
  it('copies every file of the skill folder into each agent root, keeping sub-folders', () => {
    const plan = planSkillFiles(tree, skill, ['.agents/skills', '.claude/skills'])

    expect(plan).toEqual([
      {
        url: 'https://raw.githubusercontent.com/ibelick/ui-skills/main/skills/baseline-ui/SKILL.md',
        dest: '.agents/skills/baseline-ui/SKILL.md',
      },
      {
        url: 'https://raw.githubusercontent.com/ibelick/ui-skills/main/skills/baseline-ui/rules/spacing%20rules.md',
        dest: '.agents/skills/baseline-ui/rules/spacing rules.md',
      },
      {
        url: 'https://raw.githubusercontent.com/ibelick/ui-skills/main/skills/baseline-ui/SKILL.md',
        dest: '.claude/skills/baseline-ui/SKILL.md',
      },
      {
        url: 'https://raw.githubusercontent.com/ibelick/ui-skills/main/skills/baseline-ui/rules/spacing%20rules.md',
        dest: '.claude/skills/baseline-ui/rules/spacing rules.md',
      },
    ])
  })

  it('refuses a skill whose folder has no SKILL.md, so a typo in the manifest fails loudly', () => {
    const typo = { ...skill, path: 'skills/baseline-uii' }
    expect(() => planSkillFiles(tree, typo, ['.claude/skills'])).toThrow(/baseline-uii/)
  })
})
