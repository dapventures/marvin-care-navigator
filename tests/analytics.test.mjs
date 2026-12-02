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
const multiple = (...choices) => ({ type: 'multiple', choices })
const account = (visit) => ({ type: 'account', visit })
const enter = (demo) => demo.surface === 'home' ? dispatch(demo, account('enter_discovery'), 0) : demo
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
  const demo = run(initialDemo('test'), [
    'guided', 'independent', 'time', 'learn', 'more_support', 'additional', 'start_assessment', decline,
    'submit_assessment', 'check_assessment', 'continue', 'proceed', multiple('none'), 'request_review',
  ])
  assert.deepEqual(demo.metrics.review, {
    questions: 2, usefulCareInfoMs: 2000, firstInteractionMs: 3000, assessmentCompletedMs: 8000, pathwayActivationMs: 13000,
  })
  assert.equal(demo.events.find(({ name }) => name === 'assessment_submitted').scope, 'demo')
  assert.equal(demo.events.find(({ name }) => name === 'screening_result_viewed').scope, 'demo')
  assert.equal(demo.events.find(({ phase }) => phase === 'completed').category, 'clinical_review')
})

test('ordinary CBT activation does not log an assessment event', () => {
  const demo = run(choose('independent'), ['guided', 'independent', 'time', 'proceed', 'open_resource'])
  assert.equal(demo.metrics.independent.assessmentCompletedMs, undefined)
  assert.equal(demo.metrics.independent.pathwayActivationMs, 4000)
  assert.equal(demo.events.find(({ phase }) => phase === 'completed').category, 'self_guided_activation')
  assert.equal(demo.events.some(({ name }) => name.startsWith('assessment_')), false)
})

test('a pending submission can be measured even when no result or activation is available', () => {
  const demo = run(choose('unsure'), ['explore', 'therapy', 'proceed', 'start_assessment', decline, 'submit_assessment', 'check_assessment'])
  assert.equal(demo.metrics.unsure.assessmentCompletedMs, 5000)
  assert.equal(demo.metrics.unsure.pathwayActivationMs, undefined)
  assert.equal(names(demo).includes('screening_result_viewed'), false)
  assert.equal(currentVisit(demo.flow).step, 'assessment_pending')
})

test('all fixtures follow the same questions for the same confirmed actions', () => {
  for (const fixture of ['review', 'review_existing', 'independent', 'therapy', 'medication', 'unsure']) {
    const waiting = run(enter(choose(fixture)), ['guided', 'therapy', 'proceed', 'start_assessment', decline, 'submit_assessment'])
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
    { fixture: 'therapy', pathway: 'therapy', actions: [multiple('none'), 'midweek'], category: 'simulated_scheduling' },
    { fixture: 'therapy', pathway: 'therapy', actions: [multiple('marvin'), 'contact_marvin_therapist'], category: 'care_continuity' },
    { fixture: 'medication', pathway: 'medication_management', actions: [multiple('none'), 'ask_marvin_access'], category: 'referral_inquiry' },
    { fixture: 'review', pathway: 'cbt', actions: ['proceed', multiple('none'), 'request_review'], category: 'clinical_review' },
  ]) {
    const demo = run(enter(choose(fixture)), [
      'explore', pathway, ...(pathway === 'cbt' ? ['more_support', 'additional'] : ['proceed']), ...(pathway === 'medication_management' ? ['access'] : []), 'start_assessment', decline, 'submit_assessment', 'check_assessment', 'continue', ...actions,
    ])
    assert.equal(demo.events.find(({ phase }) => phase === 'completed')?.category, category)
  }
})

test('initial account states are distinct and returning members resume confirmed progress', () => {
  assert.equal(initialDemo('test').surface, 'discovery')
  const existing = choose('medication')
  assert.equal(existing.kind, 'existing')
  assert.equal(existing.surface, 'home')
  assert.equal(dispatch(existing, 'guided', 1), existing)
  const care = choose('medication_outside')
  assert.equal(care.kind, 'in_care')
  assert.deepEqual(care.flow.recordedRelationships, ['outside', 'prescriber'])
  const returning = choose('returning')
  assert.equal(returning.kind, 'returning')
  assert.equal(returning.saved, true)
  const resumed = dispatch(returning, account('resume'), 1)
  assert.equal(currentVisit(resumed.flow).step, 'motivation')
  assert.equal(resumed.flow.history[1].answer, 'independent')
  assert.equal(resumed.flow.assessment.status, 'not_started')
})

test('save and exit and resume keep confirmed selections separate from assessment status', () => {
  const draft = run(initialDemo('test'), ['guided', 'independent', account('save_exit')])
  assert.equal(draft.surface, 'home')
  assert.equal(draft.saved, true)
  assert.equal(currentVisit(draft.flow).answer, undefined)
  assert.equal(dispatch(draft, 'time', 8), draft)
  const resumed = dispatch(draft, account('resume'), 9)
  assert.equal(currentVisit(resumed.flow).step, 'motivation')
  assert.equal(resumed.flow.history[1].answer, 'independent')
  assert.equal(resumed.flow.assessment.status, 'not_started')
  assert.equal(resumed.events.filter(({ name }) => name === 'journey_exited').length, 1)
  assert.equal(resumed.events.filter(({ name }) => name === 'journey_resumed').length, 1)
  assert.equal(resumed.events.filter(({ name }) => name === 'action_deferred').length, 0)
})

test('start fresh preserves pending and released clinical snapshots and drops unsubmitted drafts', () => {
  const actions = ['explore', 'cbt', 'more_support', 'additional', 'start_assessment', decline, 'submit_assessment']
  for (const selection of [actions, [...actions, 'check_assessment']]) {
    const original = run(initialDemo('test'), selection)
    const saved = dispatch(original, account('save_exit'), 9)
    const resumed = dispatch(saved, account('resume'), 10)
    assert.equal(resumed.flow, original.flow)
    const fresh = dispatch(saved, account('restart'), 10)
    assert.equal(fresh.flow.assessment, original.flow.assessment)
    assert.equal(currentVisit(fresh.flow).step, 'welcome')
    assert.equal(dispatch(fresh, 'check_assessment', 11), fresh)
    const accessed = run(fresh, ['explore', 'cbt', 'more_support', 'additional'])
    assert.equal(currentVisit(accessed.flow).step, original.flow.assessment.status === 'pending' ? 'assessment_pending' : 'assessment_result')
    assert.equal(names(fresh).at(-1), 'journey_restarted')
  }
  const draft = run(initialDemo('test'), ['explore', 'cbt', 'more_support', 'additional', 'start_assessment', account('save_exit'), account('restart')])
  assert.equal(draft.flow.assessment.status, 'not_started')
})

test('scenario switching keeps each fictional submission isolated and preserves urgent precedence', () => {
  const pending = run(initialDemo('test'), ['explore', 'cbt', 'more_support', 'additional', 'start_assessment', decline, 'submit_assessment'])
  const urgent = dispatch(pending, { type: 'fixture', fixture: 'urgent' }, 10)
  assert.deepEqual(names(urgent), ['demo_fixture_changed', 'safety_override'])
  assert.equal(dispatch(urgent, 'explore', 11), urgent)
  assert.equal(dispatch(urgent, account('save_exit'), 11), urgent)
  const restored = dispatch(urgent, { type: 'fixture', fixture: 'review' }, 12)
  assert.equal(restored.saved, true)
  assert.equal(restored.flow.assessment, pending.flow.assessment)
  assert.equal(urgent.metrics.urgent.questions, 0)
})

test('analytics separates deferral, exit, resume, restart and completed activation', () => {
  const demo = run(choose('independent'), [
    'explore', 'cbt', { type: 'defer' }, account('save_exit'), account('resume'),
    account('save_exit'), account('restart'), 'explore', 'cbt', 'proceed', 'open_resource',
  ])
  for (const [name, count] of [
    ['journey_exited', 2], ['action_deferred', 1], ['journey_resumed', 1],
    ['journey_restarted', 1], ['pathway_activated', 1],
  ]) assert.equal(names(demo).filter((event) => event === name).length, count)
  assert.equal(demo.metrics.independent.pathwayActivationMs, 3000)
  assert.equal(names(demo).some((event) => event.includes('revenue')), false)
})


test('selecting the primary psychiatric-review fixture does not gate ordinary CBT', () => {
  const demo = run(initialDemo('test'), ['guided', 'independent', 'independence', 'proceed', 'open_resource'])
  assert.equal(currentVisit(demo.flow).step, 'complete')
  assert.equal(demo.flow.assessment.status, 'not_started')
  assert.equal(names(demo).includes('assessment_submitted'), false)
})
