import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { BUILDER_TABS, DETAIL_SLOTS, SLOT_OPTIONS } from '@/features/avatar-builder/model/avatarOptions'

const DIR = join(process.cwd(), 'messages')
const TEXTS = ['edit', 'title', 'description', 'random', 'cancel', 'save', 'saved', 'save-error', 'rate-limited']
const GROUPS: Record<string, readonly string[]> = { tabs: BUILDER_TABS, sections: DETAIL_SLOTS, ...SLOT_OPTIONS }

describe('avatar builder messages', () => {
  it.each(readdirSync(DIR).filter((file) => file.endsWith('.json')))('%s has a label for every option', (file) => {
    const builder = JSON.parse(readFileSync(join(DIR, file), 'utf8')).Index.AvatarBuilder
    for (const key of TEXTS) expect(builder[key], key).toMatch(/\S/)
    for (const [group, options] of Object.entries(GROUPS))
      for (const option of options) expect(builder[group][option], `${group}.${option}`).toMatch(/\S/)
  })
})
