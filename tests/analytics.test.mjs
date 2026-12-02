import assert from 'node:assert/strict'
import test from 'node:test'
import { initialDemo, reduceDemo } from '../.test-build/analytics.js'
import { currentVisit } from '../.test-build/onboarding.js'

const at = (seconds) => new Date(Date.UTC(2026, 11, 2) + seconds * 1000).toISOString()
const dispatch = (state, command, seconds) => reduceDemo(state, {
  action: typeof command === 'string' ? { type: 'answer', choice: command } : command,
  at: at(seconds),
})
const choose = (fixture) => dispatch(initialDemo('test'), { type: 'fixture', fixture }, 0)
const decline = { type: 'multiple', choices: ['prefer_not'] }
const skip = { type: 'skip' }
const run = (state, commands) => commands.reduce((demo, command, index) => dispatch(demo, command, index + 1), state)
const names = (demo) => demo.events.map(({ name }) => name)

test('direct comparison logs immediate useful information with no clinical event', () => {
  const demo = dispatch(initialDemo('test'), 'explore', 1)
  assert.equal(demo.metrics.review.usefulCareInfoMs, 0)
  assert.equal(demo.metrics.review.assessmentCompletedMs, undefined)
  assert.equal(demo.metrics.review.pathwayActivationMs, undefined)
  assert.equal(names(demo).includes('screening_result_viewed'), false)
  assert.equal(demo.flow.assessment.status, 'not_started')
})

test('useful care information, first interaction, submission and activation have distinct times', () => {
  const demo = run(choose('independent'), [
    'guided', 'independent', 'time', 'learn', 'proceed', 'start_assessment', decline,
    'submit_assessment', 'check_assessment', 'continue', 'open_resource',
  ])
  assert.deepEqual(demo.metrics.independent, {
    questions: 2, usefulCareInfoMs: 2000, firstInteractionMs: 3000, assessmentCompletedMs: 7000, pathwayActivationMs: 10000,
  })
  assert.equal(demo.events.find(({ name }) => name === 'assessment_submitted').scope, 'demo')
  assert.equal(demo.events.find(({ name }) => name === 'screening_result_viewed').scope, 'demo')
  assert.equal(demo.events.find(({ phase }) => phase === 'completed').category, 'self_guided_activation')
})

test('a pending submission can be measured even when no result or activation is available', () => {
  const demo = run(choose('unsure'), ['explore', 'cbt', 'proceed', 'start_assessment', decline, 'submit_assessment', 'check_assessment'])
  assert.equal(demo.metrics.unsure.assessmentCompletedMs, 5000)
  assert.equal(demo.metrics.unsure.pathwayActivationMs, undefined)
  assert.equal(names(demo).includes('screening_result_viewed'), false)
  assert.equal(currentVisit(demo.flow).step, 'assessment_pending')
})

test('all fixtures follow the same questions for the same confirmed actions', () => {
  for (const fixture of ['review', 'review_existing', 'independent', 'therapy', 'medication', 'unsure']) {
    const waiting = run(choose(fixture), ['guided', 'therapy', 'proceed', 'start_assessment', decline, 'submit_assessment'])
    assert.deepEqual(waiting.flow.history.map(({ step }) => step), [
      'welcome', 'intent', 'options', 'assessment_intro', 'concerns', 'assessment_submit', 'assessment_pending',
    ])
    assert.equal(waiting.flow.assessment.status, 'pending')
    assert.equal(names(waiting).includes('screening_result_viewed'), false)
  }
})

test('education, deferral and profile actions never complete a handoff', () => {
  const demo = run(initialDemo('test'), [
    'explore', 'therapy', 'learn', { type: 'profile', choice: 'time' }, { type: 'defer' }, 'finish',
  ])
  assert.equal(demo.events.filter(({ name }) => name === 'first_interaction').length, 1)
  assert.equal(demo.events.filter(({ name }) => name === 'action_deferred').length, 1)
  assert.equal(demo.events.some(({ phase, category }) => phase === 'completed' || category === 'revenue'), false)
})

test('therapy scheduling, existing care, referral and clinical review retain action categories', () => {
  for (const { fixture, pathway, actions, category } of [
    { fixture: 'therapy', pathway: 'therapy', actions: ['none', 'midweek'], category: 'simulated_scheduling' },
    { fixture: 'therapy', pathway: 'therapy', actions: ['marvin', 'contact_marvin_therapist'], category: 'care_continuity' },
    { fixture: 'medication', pathway: 'medication_management', actions: [skip, 'none', 'ask_marvin_access'], category: 'referral_inquiry' },
    { fixture: 'review', pathway: 'cbt', actions: ['proceed', 'none', 'request_review'], category: 'clinical_review' },
  ]) {
    const demo = run(choose(fixture), [
      'explore', pathway, 'proceed', 'start_assessment', decline, 'submit_assessment', 'check_assessment', 'continue', ...actions,
    ])
    assert.equal(demo.events.find(({ phase }) => phase === 'completed')?.category, category)
  }
})

test('reset and urgent scenario switching clear events and prevent an early result check', () => {
  const result = run(choose('review'), ['explore', 'cbt', 'proceed', 'start_assessment', decline, 'submit_assessment', 'check_assessment'])
  const reset = dispatch(result, { type: 'reset' }, 10)
  assert.deepEqual(names(reset), ['reset'])
  assert.equal(dispatch(reset, 'check_assessment', 11), reset)
  const urgent = dispatch(reset, { type: 'fixture', fixture: 'urgent' }, 12)
  assert.deepEqual(names(urgent), ['demo_fixture_changed', 'safety_override'])
  assert.equal(dispatch(urgent, 'explore', 13), urgent)
  assert.equal(urgent.metrics.urgent.questions, 0)
})
