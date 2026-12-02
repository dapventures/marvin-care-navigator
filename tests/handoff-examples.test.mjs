import assert from 'node:assert/strict'
import test from 'node:test'
import { getHandoffChoices, getHandoffExample, getCompletionExample } from '../.test-build/care.js'

test('sample therapy confirmations retain the selected match and time', () => {
  for (const match of getHandoffChoices('therapy', {})) {
    const confirmation = getCompletionExample('therapy', {}, match.id)
    assert.ok(confirmation.body.includes(match.label))
    assert.ok(match.detail.endsWith(confirmation.body.split(' · ')[1]))
    assert.match(confirmation.next, /No appointment was booked/)
  }
})

test('each handoff has an example and a route-specific finish for every displayed choice', () => {
  for (const [route, context] of [
    ['cbt', {}], ['therapy', {}], ['existing_therapy', { relationships: ['marvin', 'outside'] }],
    ['review', {}], ['review', { relationships: ['marvin'] }], ['re_review', {}],
    ['medication_management', { relationships: ['prescriber', 'marvin', 'outside'] }],
    ['medication_management', { medication: 'current', relationships: ['prescriber'] }],
  ]) {
    assert.ok(getHandoffExample(route, context).body)
    for (const choice of getHandoffChoices(route, context)) {
      assert.ok(getCompletionExample(route, context, choice.id)?.next)
    }
  }
  assert.equal(getCompletionExample('medication_management', { relationships: ['outside'] }, 'ask_marvin_therapist'), undefined)
})
