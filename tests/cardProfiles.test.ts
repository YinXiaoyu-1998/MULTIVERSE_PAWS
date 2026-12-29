import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cards, ranks } from '../src/editions.ts'
import { cardProfiles } from '../src/cardProfiles.ts'

test('each official card ID has five integer scores, including both forms of Luffy', () => {
  assert.deepEqual(new Set(Object.keys(cardProfiles)), new Set(cards.map(({ id }) => String(id))))
  for (const { id, name } of cards) {
    const { values } = cardProfiles[id]
    assert.equal(values.length, 5, name)
    for (const value of values) {
      assert.ok(Number.isInteger(value) && value >= 0 && value <= 100, name)
    }
  }
  assert.notDeepEqual(cardProfiles[25].values, cardProfiles[26].values)
  assert.notDeepEqual(cardProfiles[25].skills, cardProfiles[26].skills)
})

test('each printed card has two distinct short skills with their own rarity', () => {
  for (const { id, name } of cards) {
    const { skills } = cardProfiles[id]
    assert.equal(skills.length, 2, name)
    assert.notEqual(skills[0].name, skills[1].name, name)
    for (const skill of skills) {
      assert.match(skill.name, /^\p{Script=Han}{2,6}$/u, name)
      assert.ok(ranks.includes(skill.rank), name)
    }
  }
  const skillRanks = cards.flatMap(({ id }) => cardProfiles[id].skills.map((skill) => skill.rank))
  assert.deepEqual(new Set(skillRanks), new Set(ranks))
  assert.ok(cards.some(({ id, rank }) => {
    const [first, second] = cardProfiles[id].skills
    return first.rank !== second.rank && first.rank !== rank && second.rank !== rank
  }))
})
