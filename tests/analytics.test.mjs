import assert from 'node:assert/strict'
import test from 'node:test'
import { initialDemo, reduceDemo } from '../.test-build/analytics.js'
import { currentVisit, getDefaultAnswer, getQuestion } from '../.test-build/onboarding.js'

const at = '2026-12-02T06:00:00.000Z'
const run = (state, action, nextSessionId) => reduceDemo(state, { action, at, nextSessionId })
const answer = (state, choice) => Array.isArray(choice)
  ? run(state, { type: 'multiple', choices: choice })
  : run(state, { type: 'answer', choice })
const walk = (state, ...choices) => choices.reduce(answer, state)
const chooseFixture = (fixture) => run(initialDemo('initial'), { type: 'fixture', fixture }, fixture)

function guidedUntil(fixture, target) {
  let state = answer(chooseFixture(fixture), 'guided')
  for (let i = 0; i < 20 && currentVisit(state.flow).step !== target; i++) {
    const selected = getDefaultAnswer(state.flow)
    const next = selected === undefined && getQuestion(state.flow)?.optional
      ? run(state, { type: 'skip' })
      : answer(state, selected ?? 'continue')
    assert.notEqual(next, state)
    state = next
  }
  assert.equal(currentVisit(state.flow).step, target)
  return state
}

function categories(state) {
  return state.events.flatMap(({ category }) => category ? [category] : [])
}

test('education, activation, and scheduling are distinct from access and revenue', () => {
  const compare = walk(chooseFixture('unsure'), 'explore', 'continue')
  const cbt = walk(compare, 'cbt', 'independence', 'ready', 'learn', 'proceed', 'open_resource')
  assert.deepEqual(categories(cbt), ['education', 'education', 'education', 'self_guided_activation'])
  assert.ok(cbt.events.some(({ step, option }) => step === 'cbt_reason' && option === 'independence'))

  const therapy = walk(guidedUntil('therapy', 'options'), 'proceed', 'midweek')
  assert.deepEqual(categories(therapy), ['therapy_access', 'simulated_scheduling'])
  assert.deepEqual(therapy.events.filter(({ name }) => name === 'mock_handoff').map(({ phase }) => phase),
    ['opened', 'completed'])
  assert.ok([...therapy.events, ...cbt.events].every(({ name }) => !name.includes('revenue')))
})

test('review, continuity, and referral actions retain separate categories', () => {
  for (const [fixture, action] of [['review', 'request_review'], ['review_existing', 'request_marvin_review']]) {
    const review = walk(guidedUntil(fixture, 'options'), 'proceed', action)
    assert.deepEqual(categories(review), ['clinical_review'])
  }
  const continuity = walk(chooseFixture('unsure'), 'guided', 'therapy', ['other'], ['therapy'],
    'meeting', 'marvin', 'continue', 'therapy', 'ready', 'proceed', 'contact_marvin_therapist')
  assert.deepEqual(categories(continuity), ['care_continuity'])
  const referral = walk(guidedUntil('medication', 'options'), 'proceed', 'ask_health_plan')
  assert.deepEqual(categories(referral), ['referral_inquiry'])
})

test('recorded events use committed structured selections and fictional QA status', () => {
  const state = guidedUntil('review', 'assessment')
  const assessment = state.events.find(({ name }) => name === 'screening_result_viewed')
  assert.deepEqual(assessment, {
    name: 'screening_result_viewed', at, step: 'assessment', scope: 'demo',
    direction: 'forward', assessment: 'psychiatric_review', reReview: false,
  })
  assert.deepEqual(state.events.find(({ name, step }) => name === 'response_selected' && step === 'concerns')?.option,
    ['work_stress', 'anxiety'])
  assert.ok(!JSON.stringify(state.events).includes('sample clinician reviewed'))
  const back = run(state, { type: 'back' })
  const edited = answer(back, 'none')
  assert.deepEqual(edited.events.find(({ name }) => name === 'answer_changed'), {
    name: 'answer_changed', at, scope: 'member', step: 'medication', previous: 'unsure', option: 'none',
  })
  const invalid = answer(edited, 'made_up')
  assert.equal(invalid, edited)
})

test('reset and fixture switch clear prior events and urgent has a demo-only stop', () => {
  const state = walk(initialDemo('old'), 'guided', 'independent')
  const urgent = run(state, { type: 'fixture', fixture: 'urgent' }, 'new')
  assert.equal(urgent.sessionId, 'new')
  assert.deepEqual(urgent.events.map(({ name }) => name), ['demo_fixture_changed', 'safety_override'])
  assert.ok(urgent.events.every(({ scope }) => scope === 'demo'))
  assert.equal(answer(urgent, 'guided'), urgent)
  const reset = run(state, { type: 'reset' }, 'reset')
  assert.equal(reset.sessionId, 'reset')
  assert.deepEqual(reset.events.map(({ name }) => name), ['reset'])
})

test('shortening a previously edited path logs the optional context shortcut', () => {
  const duration = guidedUntil('independent', 'duration')
  const individuallySkipped = run(duration, { type: 'skip' })
  const back = run(individuallySkipped, { type: 'back' })
  const shortcut = run(back, { type: 'skip_context' })
  assert.equal(currentVisit(shortcut.flow).step, 'support')
  assert.ok(shortcut.events.some(({ name, option }) => name === 'optional_skipped' && option === 'optional_context'))
})
