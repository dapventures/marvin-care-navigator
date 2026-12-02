import assert from 'node:assert/strict'
import test from 'node:test'
import {
  currentVisit, getAcknowledgment, getDestination, getLearningPathway, getQuestion,
  getScreeningResult, getSignals, initialFlow, transition,
} from '../.test-build/onboarding.js'

const answer = (state, choice) => transition(state, { type: 'answer', choice })
const back = (state) => transition(state, { type: 'back' })
const skip = (state) => transition(state, { type: 'skip' })
const step = (state) => currentVisit(state).step
const apply = (state, fixture) => transition(state, { type: 'fixture', fixture })
const walk = (state, ...choices) => choices.reduce(answer, state)

function guided(fixture = 'standard', intent = 'find_support', context = 'work') {
  const question = walk(initialFlow(fixture), 'guided', intent)
  return context ? answer(question, context) : skip(question)
}

function withPreference(state, preference, readiness = 'ready') {
  return walk(state, 'load', 'continue', preference, readiness)
}

test('guided entry collects distinct intent and context before screening', () => {
  const context = walk(initialFlow(), 'guided', 'find_support')
  assert.equal(step(context), 'context')
  assert.match(getAcknowledgment(context), /what’s on your mind/)
  assert.equal(getQuestion(context).optional, true)
  const screening = answer(context, 'work')
  assert.equal(step(screening), 'screening')
  assert.match(getAcknowledgment(screening), /stress at work/)
  assert.equal(getSignals(screening).intent, 'find_support')
  assert.equal(getSignals(screening).context, 'work')
  assert.equal(getSignals(screening).preference, undefined)
  assert.equal(getSignals(skip(context)).context, null)
})

test('screening is visible, fixed by the fixture, and required for both entries', () => {
  for (const state of [guided(), answer(initialFlow(), 'explore')]) {
    assert.equal(getScreeningResult(state), null)
    assert.equal(skip(state), state)
    assert.equal(answer(state, 'continue'), state)
    assert.equal(answer(state, 'cbt'), state)
    const result = answer(state, 'load')
    assert.equal(step(result), 'screening_result')
    assert.equal(getScreeningResult(result), 'no_review_flag')
    assert.match(getQuestion(result).prompt, /no recommendation for additional/)
    assert.equal(skip(result), result)
    assert.equal(answer(result, 'proceed'), result)
  }
})

test('initially unsure can later pick an informed preference', () => {
  const state = withPreference(guided('standard', 'unsure'), 'therapy')
  assert.equal(step(state), 'options')
  assert.equal(getDestination(state), 'therapy')
  assert.equal(getSignals(state).intent, 'unsure')
  assert.equal(getSignals(state).preference, 'therapy')
})

test('unresolved interest opens comparison with no default pathway and explicit choices', () => {
  const comparison = withPreference(guided('standard', 'find_support'), 'compare')
  assert.equal(step(comparison), 'comparison')
  assert.equal(getDestination(comparison), undefined)
  assert.equal(answer(comparison, 'proceed'), comparison)
  const selected = answer(comparison, 'cbt')
  assert.equal(step(selected), 'options')
  assert.equal(getSignals(selected).preference, 'cbt')
  const changed = walk(selected, 'compare', 'medication_management')
  assert.equal(getSignals(changed).preference, 'medication_management')
  assert.equal(getDestination(changed), 'medication_management')
})

test('all three pathways have a simulated handoff with a distinct final action', () => {
  for (const [path, final] of [
    ['cbt', 'open_resource'], ['therapy', 'saturday'], ['medication_management', 'ask_therapist'],
  ]) {
    const options = withPreference(guided(), path)
    assert.equal(getDestination(options), path)
    const handoff = answer(options, 'proceed')
    assert.equal(step(handoff), 'handoff')
    assert.equal(getSignals(handoff).finalAction, undefined)
    const done = answer(handoff, final)
    assert.equal(step(done), 'complete')
    assert.equal(getSignals(done).finalAction, final)
    assert.equal(currentVisit(back(done)).answer, final)
  }
})

test('browsing and need-info can learn and then act without restarting', () => {
  for (const readiness of ['browsing', 'need_info']) {
    const barrier = withPreference(guided(), 'therapy', readiness)
    assert.equal(step(barrier), 'barrier')
    assert.equal(getQuestion(barrier).optional, true)
    const options = answer(barrier, 'access_cost')
    assert.equal(getSignals(options).barrier, 'access_cost')
    assert.equal(getSignals(options).readiness, readiness)
    const learn = answer(options, 'learn')
    assert.equal(step(learn), 'learn')
    assert.equal(getLearningPathway(learn), 'therapy')
    assert.equal(step(walk(learn, 'proceed', 'midweek')), 'complete')
    assert.equal(step(answer(options, 'proceed')), 'handoff')
    assert.equal(getSignals(skip(barrier)).barrier, null)
    assert.equal(getSignals(answer(barrier, 'none')).barrier, 'none')
  }
})

test('clinical result takes precedence over every informed choice and preserves CBT interest', () => {
  const screening = guided('review', 'learn_options', 'recovery')
  assert.match(getAcknowledgment(screening), /interested in self-guided CBT/)
  const result = answer(screening, 'load')
  assert.equal(getScreeningResult(result), 'psychiatric_review')
  assert.match(getQuestion(result).prompt, /clinician’s note/)
  for (const preference of ['cbt', 'therapy', 'medication_management', 'compare']) {
    const options = withPreference(screening, preference)
    assert.equal(getDestination(options), 'review')
    assert.equal(getSignals(options).preference, preference)
    const alternative = walk(options, 'compare', 'cbt')
    assert.equal(getLearningPathway(alternative), 'cbt')
    assert.equal(getSignals(alternative).preference, preference)
    assert.equal(answer(alternative, 'proceed'), alternative)
    const review = answer(alternative, 'return_review')
    assert.equal(getDestination(review), 'review')
    assert.equal(step(walk(review, 'proceed', 'request_review')), 'complete')
  }
})

test('direct comparison still screens and can continue from education to a referral inquiry', () => {
  const comparison = walk(initialFlow(), 'explore', 'load', 'continue')
  assert.equal(step(comparison), 'comparison')
  assert.equal(getSignals(comparison).intent, undefined)
  assert.equal(getSignals(comparison).readiness, undefined)
  const done = walk(comparison, 'medication_management', 'learn', 'proceed', 'ask_health_plan')
  assert.equal(step(done), 'complete')
  assert.equal(getSignals(done).finalAction, 'ask_health_plan')
  const review = walk(initialFlow('review'), 'explore', 'load', 'continue')
  assert.equal(getDestination(review), 'review')
  assert.equal(getSignals(review).initialInterest, 'cbt')
})

test('urgent fixture interrupts immediately and rejects member transitions', () => {
  for (const state of [initialFlow(), guided(), withPreference(guided('review'), 'cbt')]) {
    const urgent = apply(state, 'urgent')
    assert.equal(step(urgent), 'urgent')
    assert.deepEqual(urgent.history, [{ step: 'urgent' }])
    assert.equal(getDestination(urgent), undefined)
    for (const choice of ['guided', 'explore', 'load', 'continue', 'cbt', 'proceed', 'request_review']) {
      assert.equal(answer(urgent, choice), urgent)
    }
    assert.equal(back(urgent), urgent)
    assert.equal(skip(urgent), urgent)
    assert.equal(transition(urgent, { type: 'feedback', choice: 'yes' }), urgent)
    assert.deepEqual(transition(urgent, { type: 'reset' }), initialFlow('urgent'))
    assert.deepEqual(apply(urgent, 'standard'), initialFlow())
  }
})

test('Back preserves choices and changed upstream answers clear incompatible state', () => {
  const barrier = withPreference(guided(), 'cbt', 'browsing')
  const options = answer(barrier, 'privacy')
  const withFeedback = transition(options, { type: 'feedback', choice: 'somewhat' })
  const done = walk(withFeedback, 'proceed', 'open_resource')
  assert.equal(currentVisit(back(back(done))).feedback, 'somewhat')
  const previousBarrier = back(back(back(done)))
  assert.equal(currentVisit(previousBarrier).answer, 'privacy')
  assert.deepEqual(answer(previousBarrier, 'privacy'), back(back(done)))
  const edited = answer(back(previousBarrier), 'ready')
  assert.equal(step(edited), 'options')
  assert.equal(getSignals(edited).barrier, undefined)
  assert.equal(getSignals(edited).finalAction, undefined)
  assert.equal(currentVisit(edited).feedback, undefined)
  const changed = answer(back(back(edited)), 'therapy')
  assert.equal(step(changed), 'readiness')
  assert.equal(getDestination(changed), 'therapy')
  assert.equal(getSignals(changed).readiness, undefined)
  assert.deepEqual(transition(done, { type: 'reset' }), initialFlow())
})

test('editing a fixture clears all previous signals and the screening result', () => {
  const done = walk(withPreference(guided(), 'therapy'), 'proceed', 'saturday')
  const replacement = apply(done, 'review')
  assert.equal(step(replacement), 'welcome')
  assert.equal(getScreeningResult(replacement), null)
  assert.equal(getSignals(replacement).finalAction, undefined)
  assert.equal(getSignals(replacement).preference, undefined)
})
