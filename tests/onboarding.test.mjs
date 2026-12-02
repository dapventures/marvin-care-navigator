import assert from 'node:assert/strict'
import test from 'node:test'
import {
  currentVisit, getAcknowledgment, getHandoff, getHandoffChoice, getProgress,
  getQuestion, getRecommendation, initialFlow, transition,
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
    assert.equal(stepOf(answer(preference, 'compare')), 'options')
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
  const options = answer(answer(context, 'decompress'), 'human')
  const preference = back(options)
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
  const options = answer(answer(context, 'schedule'), 'human')
  const preference = skip(back(back(options)))
  assert.deepEqual(currentVisit(preference), { step: 'preference' })
  assert.equal(currentVisit(back(preference)).answer, null)
  assert.match(getAcknowledgment(preference), /keep it broad/)
  assert.equal(stepOf(answer(preference, 'undecided')), 'options')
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

test('direct exploration stops at the safety gate before showing the sample suggestion', () => {
  const safety = start('explore', 'resident')
  assert.equal(stepOf(safety), 'safety')
  assert.deepEqual(getProgress(safety), { step: 2, total: 2, estimated: false })
  assert.equal(skip(safety), safety)
  const options = answer(safety, 'continue')
  assert.equal(stepOf(options), 'options')
  assert.deepEqual(options.history.map(({ step }) => step), ['welcome', 'scenario', 'safety', 'options'])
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
  const options = run(initialFlow())
  const intent = back(back(options))
  const scenario = back(back(intent))
  const urgent = answer(scenario, 'urgent')
  assert.deepEqual(urgent.history.map(({ step }) => step), ['welcome', 'scenario', 'urgent'])
  const explore = answer(back(scenario), 'explore')
  assert.deepEqual(explore.history, [{ step: 'welcome', answer: 'explore' }, { step: 'scenario' }])
  const reset = transition(options, { type: 'reset' })
  assert.deepEqual(reset, initialFlow())
  assert.deepEqual(run(reset), options)
})

function outcome(scenario, intent, context, preference) {
  const afterIntent = answer(answer(start('guided', scenario), 'continue'), intent)
  const afterContext = context ? answer(afterIntent, context) : skip(afterIntent)
  return answer(afterContext, preference)
}

test('CBT uses the selected context and offers a self-paced preview and alternatives', () => {
  const options = outcome('nurse', 'work', 'decompress', 'self-guided')
  const recommendation = getRecommendation(options)
  assert.equal(recommendation.primary, 'cbt')
  assert.match(recommendation.reason, /unwinding after a shift/)
  assert.deepEqual(recommendation.alternatives, ['therapy', 'benefits'])
  assert.equal(answer(options, 'review'), options)
  const handoff = answer(options, 'cbt')
  assert.equal(stepOf(handoff), 'handoff')
  assert.equal(getHandoff(handoff), 'cbt')
  assert.equal(stepOf(answer(handoff, 'finish')), 'complete')
  assert.equal(getHandoff(answer(options, 'benefits')), 'benefits')
})

test('choosing a clinician takes precedence over the ordinary work-stress branch', () => {
  const options = outcome('nurse', 'work', 'in-the-moment', 'human')
  const recommendation = getRecommendation(options)
  assert.equal(recommendation.primary, 'therapy')
  assert.match(recommendation.reason, /stressful moments on a shift/)
  assert.deepEqual(recommendation.alternatives, ['cbt', 'benefits'])
  const handoff = answer(options, 'therapy')
  assert.equal(getHandoff(handoff), 'therapy')
  assert.equal(answer(handoff, 'finish'), handoff)
  const complete = answer(handoff, 'saturday')
  assert.equal(stepOf(complete), 'complete')
  assert.equal(getHandoffChoice(complete).label, 'Saturday at 10:00 a.m.')
  assert.equal(currentVisit(back(complete)).answer, 'saturday')
  assert.equal(getHandoff(answer(back(back(complete)), 'cbt')), 'cbt')
})

test('self-guided preference can override a professional intent in a standard scenario', () => {
  assert.equal(getRecommendation(outcome('nurse', 'professional', 'experience', 'self-guided')).primary, 'cbt')
  assert.equal(getRecommendation(outcome('nurse', 'professional', 'experience', 'compare')).primary, 'therapy')
})

test('the fictional clinical-review result takes precedence over preferences', () => {
  for (const preference of ['self-guided', 'human', 'compare', 'undecided']) {
    const options = outcome('review', 'recovery', 'rotation', preference)
    const recommendation = getRecommendation(options)
    assert.equal(recommendation.primary, 'review')
    assert.match(recommendation.reason, /rotating shifts/)
    assert.match(recommendation.reason, /fictional approved screening/)
    assert.deepEqual(recommendation.alternatives, ['cbt', 'therapy'])
    if (preference === 'self-guided') assert.match(recommendation.acknowledgment, /own pace/)
    const handoff = answer(options, 'review')
    assert.equal(getHandoff(handoff), 'review')
    assert.equal(stepOf(answer(handoff, 'finish')), 'complete')
    assert.equal(getRecommendation(back(answer(options, 'cbt'))).primary, 'review')
  }
})

test('direct exploration uses preset context and keeps the required safety gate', () => {
  for (const [scenario, primary] of [['nurse', 'cbt'], ['resident', 'therapy'], ['review', 'review']]) {
    const safety = start('explore', scenario)
    assert.equal(getRecommendation(safety), undefined)
    assert.equal(answer(safety, primary), safety)
    const recommendation = getRecommendation(answer(safety, 'continue'))
    assert.equal(recommendation.primary, primary)
    assert.match(recommendation.reason, /^This story focuses on/)
    assert.match(recommendation.acknowledgment, /^This member/)
  }
})

test('relevance feedback is optional, sticks on return, and clears on an upstream edit', () => {
  const options = outcome('nurse', 'work', 'decompress', 'self-guided')
  assert.equal(currentVisit(options).feedback, undefined)
  assert.equal(stepOf(answer(options, 'cbt')), 'handoff')
  const feedback = transition(options, { type: 'feedback', choice: 'somewhat' })
  const handoff = answer(feedback, 'cbt')
  assert.equal(currentVisit(back(handoff)).feedback, 'somewhat')
  assert.equal(transition(handoff, { type: 'feedback', choice: 'yes' }), handoff)
  const changed = answer(back(back(handoff)), 'human')
  assert.equal(getRecommendation(changed).primary, 'therapy')
  assert.deepEqual(currentVisit(changed), { step: 'options' })
  assert.deepEqual(transition(handoff, { type: 'reset' }), initialFlow())
})

test('editing a finished journey to urgent drops the suggestion, feedback, and mock handoff', () => {
  for (const entry of ['guided', 'explore']) {
    const options = entry === 'guided'
      ? outcome('review', 'recovery', 'rotation', 'self-guided')
      : answer(start('explore', 'review'), 'continue')
    const withFeedback = transition(options, { type: 'feedback', choice: 'yes' })
    let edited = answer(answer(withFeedback, 'review'), 'finish')
    while (stepOf(edited) !== 'scenario') edited = back(edited)
    const urgent = answer(edited, 'urgent')
    assert.deepEqual(urgent.history.map(({ step }) => step), ['welcome', 'scenario', 'urgent'])
    assert.equal(getRecommendation(urgent), undefined)
    for (const choice of ['continue', 'cbt', 'therapy', 'review', 'finish']) {
      assert.equal(answer(urgent, choice), urgent)
    }
    assert.equal(transition(urgent, { type: 'feedback', choice: 'yes' }), urgent)
  }
})
