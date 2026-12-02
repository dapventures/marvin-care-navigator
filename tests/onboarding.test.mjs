import assert from 'node:assert/strict'
import test from 'node:test'
import { getHandoffChoices } from '../.test-build/care.js'
import {
  currentVisit, getActionKind, getAssessment, getDefaultAnswer, getDestination, getIntakeSummary,
  getLearningPathway, getQuestion, getSignals, initialFlow, transition,
} from '../.test-build/onboarding.js'

const answer = (state, choice) => Array.isArray(choice)
  ? transition(state, { type: 'multiple', choices: choice })
  : transition(state, { type: 'answer', choice })
const apply = (state, fixture) => transition(state, { type: 'fixture', fixture })
const skip = (state) => transition(state, { type: 'skip' })
const back = (state) => transition(state, { type: 'back' })
const profile = (state, field, choice) => transition(state, { type: 'profile', field, choice })
const step = (state) => currentVisit(state).step
const walk = (state, ...choices) => choices.reduce(answer, state)

function prefilledUntil(fixture, target) {
  let state = answer(initialFlow(fixture), 'guided')
  for (let i = 0; i < 20 && step(state) !== target; i++) {
    const selected = getDefaultAnswer(state)
    const next = selected === undefined && getQuestion(state)?.optional ? skip(state) : answer(state, selected ?? 'continue')
    assert.notEqual(next, state, `No fixture answer for ${step(state)}`)
    state = next
  }
  assert.equal(step(state), target)
  return state
}

test('CBT, benefits, and unsure paths ask intent only and require acknowledgment of assessment', () => {
  for (const [fixture, selected, destination] of [
    ['independent', 'independent', 'cbt'],
    ['independent', 'benefits', undefined],
    ['review', 'benefits', 'review'],
    ['unsure', 'unsure', undefined],
  ]) {
    const assessment = walk(initialFlow(fixture), 'guided', selected)
    assert.deepEqual(assessment.history.map(({ step }) => step), ['welcome', 'intent', 'assessment'])
    assert.equal(skip(assessment), assessment)
    assert.equal(answer(assessment, 'proceed'), assessment)
    assert.equal(getDestination(assessment), undefined)
    const care = answer(assessment, 'continue')
    assert.equal(step(care), destination ? 'options' : 'comparison')
    assert.equal(getDestination(care), destination)
    assert.equal(getSignals(care).preference, undefined)
  }
})

test('therapy asks only provider context before assessment and selects the right fulfillment', () => {
  for (const [provider, destination, action] of [
    ['none', 'therapy', 'saturday'],
    ['marvin', 'existing_therapy', 'contact_marvin_therapist'],
    ['outside', 'existing_therapy', 'contact_current_therapist'],
    ['current_unsure', 'existing_therapy', 'contact_current_therapist'],
    ['prefer_not', 'therapy', 'midweek'],
  ]) {
    const assessment = walk(initialFlow('therapy'), 'guided', 'therapy', provider)
    assert.deepEqual(assessment.history.map(({ step }) => step), ['welcome', 'intent', 'therapy_context', 'assessment'])
    const options = answer(assessment, 'continue')
    assert.equal(getDestination(options), destination)
    const done = walk(options, 'proceed', action)
    assert.equal(step(done), 'complete')
    assert.equal(getActionKind(done), 'access')
  }
})

test('short medication questions distinguish current medication and referral access', () => {
  const access = walk(initialFlow('medication'), 'guided', 'medication', 'access', 'none')
  assert.deepEqual(access.history.map(({ step }) => step), ['welcome', 'intent', 'medication', 'therapy_context', 'assessment'])
  assert.equal(getAssessment(access).status, 'unknown')
  const handoff = walk(access, 'continue', 'proceed')
  assert.equal(answer(handoff, 'saturday'), handoff)
  assert.equal(answer(handoff, 'ask_marvin_therapist'), handoff)
  assert.equal(step(answer(handoff, 'ask_health_plan')), 'complete')

  const current = walk(initialFlow('medication'), 'guided', 'medication', 'current')
  assert.deepEqual(current.history.map(({ step }) => step), ['welcome', 'intent', 'medication', 'assessment'])
  assert.equal(step(walk(current, 'continue', 'proceed', 'ask_current_prescriber')), 'complete')
})

test('comparison leads with pathway value and asks for operational context only on proceeding', () => {
  const comparison = walk(initialFlow('unsure'), 'explore', 'continue')
  assert.equal(getDestination(comparison), undefined)
  const therapy = answer(comparison, 'therapy')
  assert.equal(step(therapy), 'options')
  assert.equal(getSignals(therapy).preference, 'therapy')
  assert.equal(step(answer(therapy, 'learn')), 'learn')
  assert.equal(step(walk(therapy, 'proceed', 'marvin', 'contact_marvin_therapist')), 'complete')
  const medication = walk(comparison, 'medication_management', 'proceed')
  assert.equal(step(medication), 'medication')
  const done = walk(medication, 'access', 'marvin', 'ask_marvin_therapist')
  assert.equal(step(done), 'complete')
})

test('latest informed preference overrides intent while reported providers shape fulfillment', () => {
  const options = walk(initialFlow('therapy'), 'guided', 'therapy', 'marvin', 'continue')
  const cbt = walk(options, 'compare', 'cbt')
  assert.equal(step(cbt), 'options')
  assert.equal(getDestination(cbt), 'cbt')
  assert.equal(getSignals(cbt).preference, 'cbt')
  const medication = walk(cbt, 'compare', 'medication_management', 'proceed', 'access')
  assert.equal(step(medication), 'handoff')
  assert.ok(getHandoffChoices('medication_management', getSignals(medication))
    .some(({ id }) => id === 'ask_marvin_therapist'))
})

test('readiness actions and optional profile responses do not block the next action', () => {
  const options = prefilledUntil('independent', 'options')
  assert.equal(getSignals(options).readiness, undefined)
  assert.equal(profile(options, 'barrier', 'time'), options)
  const reason = profile(options, 'cbtReason', 'cost')
  assert.equal(step(reason), 'options')
  assert.equal(getSignals(reason).cbtReason, 'cost')
  const later = transition(reason, { type: 'defer' })
  assert.equal(getSignals(later).readiness, 'browsing')
  assert.equal(transition(later, { type: 'defer' }), later)
  const withBarrier = profile(later, 'barrier', 'time')
  assert.equal(getSignals(withBarrier).barrier, 'time')
  const learn = answer(withBarrier, 'learn')
  assert.equal(getSignals(learn).readiness, 'need_info')
  const handoff = answer(profile(learn, 'barrier', 'access_cost'), 'proceed')
  assert.equal(getSignals(handoff).readiness, 'ready')
  assert.equal(getSignals(handoff).barrier, 'access_cost')
  assert.equal(getSignals(handoff).cbtReason, 'cost')
  assert.equal(getActionKind(answer(handoff, 'open_resource')), 'education')
  assert.equal(step(walk(options, 'proceed', 'open_resource')), 'complete')
})

test('review scenarios retain detailed context and clinical precedence with distinct handoffs', () => {
  assert.equal(initialFlow().fixture, 'review')
  for (const [fixture, provider, action] of [
    ['review', undefined, 'request_review'],
    ['review_existing', 'marvin', 'request_marvin_review'],
  ]) {
    const assessment = prefilledUntil(fixture, 'assessment')
    assert.equal(getSignals(assessment).provider, provider)
    assert.equal(getSignals(assessment).frequency, 'most_days')
    assert.equal(getSignals(assessment).helpfulness, 'insufficient')
    assert.ok(getIntakeSummary(assessment).some(({ label }) => label === 'Daily-life impact'))
    assert.equal(getAssessment(assessment).status, 'psychiatric_review')
    const options = walk(assessment, 'continue', 'cbt')
    assert.equal(getDestination(options), 'review')
    assert.equal(getSignals(options).preference, 'cbt')
    const alternate = walk(options, 'compare', 'medication_management')
    assert.equal(getLearningPathway(alternate), 'medication_management')
    assert.equal(answer(alternate, 'proceed'), alternate)
    assert.equal(step(walk(alternate, 'return_priority', 'proceed', action)), 'complete')
  }
})

test('edited detailed context flags re-review and the original result remains as recorded', () => {
  const duration = prefilledUntil('review', 'duration')
  const edited = walk(duration, 'under_month', 'most_days', 'substantial', ['cbt'], 'insufficient', 'unsure')
  assert.equal(step(edited), 'assessment')
  const original = getAssessment(prefilledUntil('review', 'assessment'))
  assert.deepEqual(getAssessment(edited), { ...original, changed: true })
  assert.equal(getDestination(walk(edited, 'continue', 'therapy')), 'review')
  assert.equal(getAssessment(prefilledUntil('unsure', 'assessment')).status, 'unknown')
})

test('detailed intake selection and skip retain exclusive choices and the assessment gate', () => {
  const concerns = walk(initialFlow('review'), 'guided', 'independent')
  assert.equal(answer(concerns, ['work_stress', 'prefer_not']), concerns)
  assert.equal(answer(concerns, ['sleep', 'sleep']), concerns)
  const duration = answer(concerns, ['anxiety', 'work_stress'])
  const support = transition(duration, { type: 'skip_context' })
  assert.equal(step(support), 'support')
  assert.equal(getSignals(support).frequency, undefined)
  assert.equal(answer(support, ['cbt', 'none']), support)
  assert.equal(answer(support, ['medication', 'prefer_not']), support)
  const active = answer(support, ['medication', 'cbt', 'therapy'])
  assert.deepEqual(getSignals(active).support, ['cbt', 'therapy', 'medication'])
  assert.equal(step(walk(active, 'meeting', 'outside')), 'medication')
  assert.equal(step(walk(support, ['none'])), 'assessment')
})

test('urgent interrupts all ordinary entry and optional actions', () => {
  const urgent = apply(prefilledUntil('review', 'options'), 'urgent')
  for (const choice of ['guided', 'explore', 'continue', 'cbt', 'proceed']) assert.equal(answer(urgent, choice), urgent)
  assert.equal(back(urgent), urgent)
  assert.equal(skip(urgent), urgent)
  assert.equal(profile(urgent, 'barrier', 'time'), urgent)
  assert.equal(getAssessment(urgent), undefined)
})

test('back restores committed context and edits clear incompatible previews', () => {
  const done = walk(prefilledUntil('therapy', 'options'), 'proceed', 'saturday')
  assert.equal(currentVisit(back(done)).answer, 'saturday')
  const context = back(back(back(back(done))))
  assert.equal(step(context), 'therapy_context')
  const changed = walk(context, 'marvin', 'continue')
  assert.equal(getDestination(changed), 'existing_therapy')
  assert.equal(getSignals(changed).finalAction, undefined)
  assert.deepEqual(transition(done, { type: 'reset' }), initialFlow('therapy'))
})
