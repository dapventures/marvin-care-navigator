import assert from 'node:assert/strict'
import test from 'node:test'
import {
  currentVisit, getAcknowledgment, getProgress, getQuestion, initialFlow, transition,
} from '../.test-build/onboarding.js'

const answer = (state, choice) => transition(state, { type: 'answer', choice })
const back = (state) => transition(state, { type: 'back' })
const skip = (state) => transition(state, { type: 'skip' })
const stepOf = (state) => currentVisit(state).step

function start(entry = 'guided', scenario = 'nurse') {
  return answer(answer(initialFlow(), entry), scenario)
}

function reachIntent() {
  return answer(start(), 'continue')
}

for (const [intent, context, acknowledgment] of [
  ['work', 'decompress', /after-shift/],
  ['recovery', 'rotation', /changing hours/],
  ['benefits', 'included', /what’s available/],
  ['professional', 'experience', /healthcare work/],
]) {
  test(`${intent} asks its own optional question and acknowledges the answer`, () => {
    const contextStep = answer(reachIntent(), intent)
    assert.equal(stepOf(contextStep), intent)
    assert.equal(getQuestion(stepOf(contextStep)).optional, true)
    assert.deepEqual(getProgress(contextStep), { step: 4, total: 5, estimated: false })
    const preference = answer(contextStep, context)
    assert.equal(stepOf(preference), 'preference')
    assert.match(getAcknowledgment(preference), acknowledgment)
    assert.equal(stepOf(answer(preference, 'compare')), 'complete')
  })
}

test('unsure goes directly to preference and shortens the progress track', () => {
  const intent = reachIntent()
  assert.deepEqual(getProgress(intent), { step: 3, total: 5, estimated: true })
  const preference = answer(intent, 'unsure')
  assert.equal(stepOf(preference), 'preference')
  assert.deepEqual(getProgress(preference), { step: 4, total: 4, estimated: false })
  assert.match(getAcknowledgment(preference), /okay to be unsure/)
})

test('going back retains answers while changing intent clears context and preference', () => {
  const context = answer(reachIntent(), 'work')
  const complete = answer(answer(context, 'decompress'), 'human')
  const preference = back(complete)
  assert.equal(currentVisit(preference).answer, 'human')
  const previousContext = back(preference)
  assert.equal(currentVisit(previousContext).answer, 'decompress')
  assert.deepEqual(answer(previousContext, 'decompress'), preference)
  assert.equal(currentVisit(back(previousContext)).answer, 'work')

  const newContext = answer(back(previousContext), 'recovery')
  assert.deepEqual(newContext.history.slice(3), [
    { step: 'intent', answer: 'recovery' },
    { step: 'recovery' },
  ])
  assert.deepEqual(currentVisit(answer(newContext, 'rotation')), { step: 'preference' })

  const editedContext = answer(previousContext, 'work-boundaries')
  assert.deepEqual(currentVisit(editedContext), { step: 'preference' })
  assert.match(getAcknowledgment(editedContext), /between work and home/)
})

test('skipping context removes a prior answer and any dependent preference', () => {
  const context = answer(reachIntent(), 'professional')
  const complete = answer(answer(context, 'schedule'), 'human')
  const preference = skip(back(back(complete)))
  assert.deepEqual(currentVisit(preference), { step: 'preference' })
  assert.equal(currentVisit(back(preference)).answer, null)
  assert.match(getAcknowledgment(preference), /keep it broad/)
  assert.equal(stepOf(answer(preference, 'undecided')), 'complete')
})

test('required steps reject skip and invalid answers', () => {
  const welcome = initialFlow()
  const scenario = answer(welcome, 'guided')
  const safety = start()
  const intent = reachIntent()
  const preference = answer(intent, 'unsure')
  for (const state of [welcome, scenario, safety, intent, preference]) {
    assert.equal(skip(state), state)
    assert.equal(answer(state, 'invalid'), state)
  }
  assert.equal(back(welcome), welcome)
  assert.equal(answer(scenario, 'continue'), scenario)
})

test('direct exploration stops at the safety gate before reaching completion', () => {
  const safety = start('explore', 'resident')
  assert.equal(stepOf(safety), 'safety')
  assert.deepEqual(getProgress(safety), { step: 2, total: 2, estimated: false })
  assert.equal(skip(safety), safety)
  const complete = answer(safety, 'continue')
  assert.equal(stepOf(complete), 'complete')
  assert.deepEqual(complete.history.map(({ step }) => step), ['welcome', 'scenario', 'safety', 'complete'])
})

test('urgent fixture interrupts guided and direct exploration and can only be left by back or reset', () => {
  for (const entry of ['guided', 'explore']) {
    const urgent = start(entry, 'urgent')
    assert.equal(stepOf(urgent), 'urgent')
    assert.equal(skip(urgent), urgent)
    assert.equal(answer(urgent, 'continue'), urgent)
    assert.deepEqual(currentVisit(back(urgent)), { step: 'scenario', answer: 'urgent' })
    assert.equal(stepOf(answer(back(urgent), 'nurse')), 'safety')
    assert.deepEqual(transition(urgent, { type: 'reset' }), initialFlow())
  }
})

test('editing a scenario or entry drops the old path, and resetting is repeatable', () => {
  const run = (state) => answer(answer(answer(answer(answer(state, 'guided'), 'nurse'), 'continue'), 'unsure'), 'self-guided')
  const complete = run(initialFlow())
  const intent = back(back(complete))
  const scenario = back(back(intent))
  const urgent = answer(scenario, 'urgent')
  assert.deepEqual(urgent.history.map(({ step }) => step), ['welcome', 'scenario', 'urgent'])
  const explore = answer(back(scenario), 'explore')
  assert.deepEqual(explore.history, [{ step: 'welcome', answer: 'explore' }, { step: 'scenario' }])
  const reset = transition(complete, { type: 'reset' })
  assert.deepEqual(reset, initialFlow())
  assert.deepEqual(run(reset), complete)
})
