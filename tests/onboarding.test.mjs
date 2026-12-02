import assert from 'node:assert/strict'
import test from 'node:test'
import { getHandoffChoices } from '../.test-build/care.js'
import {
  currentVisit, getActionKind, getAssessment, getDefaultAnswer, getDestination, getIntakeSummary,
  getLearningPathway, getQuestion, getSignals, initialFlow, transition,
} from '../.test-build/onboarding.js'

const answer = (state, choice) => transition(state, { type: 'answer', choice })
const concerns = (state, ...choices) => transition(state, { type: 'concerns', choices })
const apply = (state, fixture) => transition(state, { type: 'fixture', fixture })
const skip = (state) => transition(state, { type: 'skip' })
const back = (state) => transition(state, { type: 'back' })
const step = (state) => currentVisit(state).step
const walk = (state, ...choices) => choices.reduce(answer, state)

function prefilledUntil(fixture, target, starting = initialFlow(fixture)) {
  let state = starting
  for (let index = 0; index < 20 && step(state) !== target; index++) {
    const selected = getDefaultAnswer(state)
    const next = Array.isArray(selected) ? concerns(state, ...selected)
      : answer(state, selected ?? (step(state) === 'welcome' ? 'guided' : 'continue'))
    assert.notEqual(next, state, `No fixture answer for ${step(state)}`)
    state = next
  }
  assert.equal(step(state), target)
  return state
}

function supportQuestion(fixture = 'therapy', intent = 'therapy') {
  return concerns(walk(initialFlow(fixture), 'guided', intent), 'other')
}

test('concerns are multi-select and prefer not is exclusive', () => {
  const question = walk(initialFlow('unsure'), 'guided', 'unsure')
  assert.equal(getQuestion(question).multiple, true)
  assert.equal(concerns(question, 'work_stress', 'prefer_not'), question)
  assert.equal(concerns(question, 'sleep', 'sleep'), question)
  assert.equal(concerns(question, 'fictional_invalid'), question)
  assert.equal(answer(question, 'sleep'), question)
  assert.equal(skip(question), question)
  const duration = concerns(question, 'sleep', 'anxiety')
  assert.equal(step(duration), 'duration')
  assert.deepEqual(getSignals(duration).concerns, ['anxiety', 'sleep'])
  const impact = skip(duration)
  assert.equal(step(impact), 'impact')
  assert.equal(getSignals(impact).duration, null)
  assert.equal(step(skip(impact)), 'support')
  assert.equal(step(concerns(question, 'prefer_not')), 'support')
})

test('benefits without a named concern bypasses clinical context questions', () => {
  const question = walk(initialFlow('unsure'), 'guided', 'benefits')
  const assessment = concerns(question, 'other')
  assert.equal(step(assessment), 'assessment')
  assert.equal(getSignals(assessment).support, undefined)
  const comparison = walk(assessment, 'continue', 'compare')
  assert.equal(step(comparison), 'comparison')
  assert.equal(getDestination(comparison), undefined)
})

test('primary fixture shows unchanged clinician review alongside member-reported information', () => {
  assert.equal(initialFlow().fixture, 'review')
  const state = prefilledUntil('review', 'assessment')
  assert.equal(getSignals(state).intent, 'independent')
  assert.deepEqual(getSignals(state).concerns, ['work_stress', 'anxiety'])
  assert.equal(getSignals(state).duration, 'six_months_plus')
  assert.equal(getSignals(state).impact, 'substantial')
  assert.equal(getSignals(state).helpfulness, 'insufficient')
  assert.equal(getSignals(state).provider, 'marvin')
  assert.equal(getSignals(state).medication, 'unsure')
  assert.match(getAssessment(state).note, /psychiatric assessment/)
  assert.equal(getIntakeSummary(state).length, 8)
  assert.equal(skip(state), state)
  assert.equal(answer(state, 'load'), state)
  const result = getAssessment(state)
  const edited = answer(back(state), 'none')
  assert.deepEqual(getAssessment(edited), result)
  assert.equal(getSignals(edited).medication, 'none')
})

test('clinician review takes precedence and goes through the existing Marvin therapist', () => {
  const assessment = prefilledUntil('review', 'assessment')
  const options = walk(assessment, 'continue', 'cbt', 'ready')
  assert.equal(getDestination(options), 'review')
  assert.equal(getSignals(options).preference, 'cbt')
  const education = walk(options, 'compare', 'medication_management')
  assert.equal(getLearningPathway(education), 'medication_management')
  assert.equal(getSignals(education).preference, 'cbt')
  assert.equal(answer(education, 'proceed'), education)
  const done = walk(education, 'return_priority', 'proceed', 'request_marvin_review')
  assert.equal(step(done), 'complete')
  assert.equal(getActionKind(done), 'access')
})

test('independent and new therapy reach distinct educational and access actions', () => {
  for (const [fixture, pathway, action, kind] of [
    ['independent', 'cbt', 'open_resource', 'education'],
    ['therapy', 'therapy', 'saturday', 'access'],
  ]) {
    const options = prefilledUntil(fixture, 'options')
    assert.equal(getDestination(options), pathway)
    assert.equal(getSignals(options).screening, 'reviewed_no_followup')
    const done = walk(options, 'proceed', action)
    assert.equal(step(done), 'complete')
    assert.equal(getSignals(done).finalAction, action)
    assert.equal(getActionKind(done), kind)
    assert.equal(currentVisit(back(done)).answer, action)
  }
})

test('unresolved interest stays neutral and the latest explicit choice takes effect', () => {
  const comparison = prefilledUntil('unsure', 'comparison')
  assert.equal(getDestination(comparison), undefined)
  assert.equal(getSignals(comparison).screening, 'unknown')
  const therapy = walk(comparison, 'therapy', 'ready')
  assert.equal(getSignals(therapy).intent, 'unsure')
  assert.equal(getSignals(therapy).preference, 'therapy')
  const switched = walk(therapy, 'compare', 'cbt')
  assert.equal(getSignals(switched).readiness, undefined)
  assert.equal(getDestination(switched), 'cbt')
})

test('existing therapist wins over informed preference when support is insufficient or changed', () => {
  for (const [provider, helpfulness, action] of [
    ['marvin', 'insufficient', 'contact_marvin_therapist'],
    ['outside', 'changed', 'contact_current_therapist'],
    ['unsure', 'not_helpful', 'contact_current_therapist'],
  ]) {
    const options = walk(supportQuestion(), 'therapy', helpfulness, provider, 'access', 'continue', 'medication_management', 'ready')
    assert.equal(getDestination(options), 'existing_therapy')
    const choices = getHandoffChoices('existing_therapy', getSignals(options))
    assert.ok(choices.some(({ id }) => id === 'ask_therapist_about_access'))
    assert.equal(step(walk(options, 'proceed', action)), 'complete')
    if (helpfulness !== 'insufficient') assert.ok(choices.some(({ id }) => id === 'ask_about_therapy_change'))
  }
})

test('ongoing helpful therapy uses existing access when therapy is chosen and skips medication context', () => {
  const assessment = walk(supportQuestion(), 'therapy', 'meeting', 'marvin')
  assert.equal(step(assessment), 'assessment')
  assert.equal(getSignals(assessment).medication, undefined)
  const options = walk(assessment, 'continue', 'therapy', 'ready')
  assert.equal(getDestination(options), 'existing_therapy')
  assert.equal(step(walk(options, 'proceed', 'contact_marvin_therapist')), 'complete')
})

test('explicit medication interest with unknown status goes to referral rather than psychiatric scheduling', () => {
  const options = prefilledUntil('medication', 'options')
  assert.equal(getSignals(options).screening, 'unknown')
  assert.equal(getDestination(options), 'medication_management')
  const handoff = answer(options, 'proceed')
  assert.equal(answer(handoff, 'ask_marvin_therapist'), handoff)
  assert.equal(answer(handoff, 'saturday'), handoff)
  assert.equal(step(answer(handoff, 'ask_health_plan')), 'complete')
})

test('current medication questions can use the current prescriber and a Marvin referral where reported', () => {
  const currentMedication = walk(supportQuestion('medication', 'medication'), 'medication', 'meeting', 'current',
    'continue', 'medication_management', 'ready')
  assert.equal(getSignals(currentMedication).screening, 'unknown')
  assert.equal(step(walk(currentMedication, 'proceed', 'ask_current_prescriber')), 'complete')
  const marvin = walk(supportQuestion('medication', 'medication'), 'both', 'meeting', 'marvin', 'current',
    'continue', 'medication_management', 'ready')
  assert.equal(step(walk(marvin, 'proceed', 'ask_marvin_therapist')), 'complete')
})

test('readiness and barriers adapt without blocking action', () => {
  const readiness = prefilledUntil('review', 'readiness')
  assert.match(getQuestion(readiness).title, /clinician review/)
  const barrier = answer(readiness, 'browsing')
  assert.match(getQuestion(barrier).choices[0].label, /daily responsibilities/)
  const learn = walk(barrier, 'time', 'learn')
  assert.equal(step(learn), 'learn')
  assert.equal(getSignals(learn).barrier, 'time')
  assert.equal(step(walk(learn, 'proceed', 'request_marvin_review')), 'complete')
  const cbt = prefilledUntil('independent', 'readiness')
  assert.match(getQuestion(cbt).title, /self-guided resource/)
  const cbtBarrier = answer(cbt, 'need_info')
  assert.equal(getQuestion(cbtBarrier).choices.some(({ id }) => id === 'privacy'), false)
  assert.equal(getSignals(skip(cbtBarrier)).barrier, null)
})

test('direct entry must acknowledge assessment and urgent blocks both entries', () => {
  const assessment = answer(initialFlow('unsure'), 'explore')
  assert.equal(step(assessment), 'assessment')
  assert.equal(answer(assessment, 'cbt'), assessment)
  assert.equal(skip(assessment), assessment)
  assert.equal(step(answer(assessment, 'continue')), 'comparison')
  const review = walk(initialFlow('review'), 'explore', 'continue')
  assert.equal(step(review), 'readiness')
  assert.equal(getDestination(review), 'review')
  const urgent = apply(review, 'urgent')
  for (const choice of ['guided', 'explore', 'continue', 'cbt', 'proceed']) {
    assert.equal(answer(urgent, choice), urgent)
  }
  assert.equal(back(urgent), urgent)
  assert.equal(skip(urgent), urgent)
  assert.equal(getAssessment(urgent), undefined)
})

test('Back restores committed choices and editing clears later actions and feedback', () => {
  const options = prefilledUntil('therapy', 'options')
  const feedback = transition(options, { type: 'feedback', choice: 'yes' })
  const done = walk(feedback, 'proceed', 'saturday')
  const prior = back(back(done))
  assert.equal(currentVisit(prior).feedback, 'yes')
  const edited = answer(back(prior), 'browsing')
  assert.equal(step(edited), 'barrier')
  const revised = skip(edited)
  assert.equal(currentVisit(revised).feedback, undefined)
  assert.equal(getSignals(revised).finalAction, undefined)
  assert.deepEqual(transition(done, { type: 'reset' }), initialFlow('therapy'))
  assert.deepEqual(apply(done, 'unsure'), initialFlow('unsure'))
})
