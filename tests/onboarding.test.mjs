import assert from 'node:assert/strict'
import test from 'node:test'
import {
  currentVisit, getConfirmedAnswer, getDestination, getIntakeSummary, getSignals, initialFlow, transition,
} from '../.test-build/onboarding.js'

const answer = (choice) => ({ type: 'answer', choice })
const multiple = (...choices) => ({ type: 'multiple', choices })
const skip = { type: 'skip' }
const back = { type: 'back' }
const review = (finding) => ({ type: 'assessment_review_response', finding })
const send = (state, ...actions) => actions.reduce((flow, action) => transition(flow, typeof action === 'string' ? answer(action) : action), state)
const start = (...actions) => send(initialFlow(), ...actions)
const step = (state) => currentVisit(state).step

function pending(pathway = 'cbt') {
  return start('explore', pathway, 'proceed', 'start_assessment', multiple('prefer_not'), 'submit_assessment')
}

function primary() {
  return start('guided', 'independent', 'independence', 'proceed', 'start_assessment',
    multiple('work_stress', 'anxiety'), 'substantial', multiple('cbt'), 'insufficient', 'submit_assessment')
}

test('new enrollment starts with unknown answers and no clinical result', () => {
  const initial = initialFlow()
  assert.deepEqual(initial.assessment, { status: 'not_started' })
  assert.equal(getSignals(initial).intent, undefined)
  assert.equal(getSignals(initial).readiness, undefined)
  assert.equal(getSignals(initial).preference, undefined)
  assert.deepEqual(getIntakeSummary(initial), [])
  assert.equal(send(initial, review('psychiatric_review')), initial)
})

test('direct comparison, each card and learning stay educational until proceeding', () => {
  const comparison = start('explore')
  assert.equal(step(comparison), 'comparison')
  assert.equal(getDestination(comparison), undefined)
  for (const pathway of ['cbt', 'therapy', 'medication_management']) {
    const overview = send(comparison, pathway)
    const learning = send(overview, 'learn')
    assert.equal(step(overview), 'options')
    assert.equal(getDestination(overview), pathway)
    assert.equal(getSignals(overview).preference, undefined)
    assert.equal(step(learning), 'learn')
    assert.equal(getSignals(learning).readiness, 'need_info')
    assert.deepEqual(learning.assessment, { status: 'not_started' })
    assert.equal(step(send(learning, 'proceed')), 'assessment_intro')
    assert.equal(send(learning, 'submit_assessment', review('psychiatric_review')), learning)
  }
  assert.equal(step(send(comparison, 'guided')), 'intent')
})

test('intent alone selects the educational branch across all five choices', () => {
  const expected = {
    independent: 'motivation', therapy: 'options', medication: 'options', unsure: 'concerns', benefits: 'comparison',
  }
  for (const [intent, question] of Object.entries(expected)) {
    const state = start('guided', intent)
    assert.equal(step(state), question)
    assert.equal(state.assessment.status, 'not_started')
    assert.equal(getSignals(state).intent, intent)
    assert.equal(getSignals(state).provider, undefined)
  }
  assert.equal(getDestination(start('guided', 'independent', skip)), 'cbt')
  assert.equal(getSignals(start('guided', 'independent', 'cost')).motivation, 'cost')
})

test('unsure discovery uses a stated goal and reuses confirmed concerns during assessment', () => {
  const discovery = start('explore', 'guided', 'unsure', multiple('sleep'))
  assert.equal(step(discovery), 'goal')
  assert.equal(step(send(discovery, 'orientation')), 'comparison')
  assert.equal(getDestination(send(discovery, 'talk')), 'therapy')
  const assessment = send(discovery, 'resource', 'proceed', 'start_assessment')
  assert.equal(step(assessment), 'impact')
  assert.deepEqual(getIntakeSummary(assessment), [{ label: 'Concerns', value: 'Trouble sleeping or resting' }])
  const withheld = start('guided', 'unsure', multiple('prefer_not'), 'orientation', 'cbt', 'proceed', 'start_assessment')
  assert.equal(step(withheld), 'assessment_submit')
  assert.deepEqual(getIntakeSummary(withheld), [])
})

test('assessment transitions require start, committed context, submission and reviewer response', () => {
  const intro = start('guided', 'independent', 'independence', 'proceed')
  assert.equal(step(intro), 'assessment_intro')
  assert.equal(intro.assessment.status, 'not_started')
  const progress = send(intro, 'start_assessment')
  assert.equal(progress.assessment.status, 'in_progress')
  assert.equal(send(progress, review('psychiatric_review')), progress)
  const submitted = primary()
  assert.equal(submitted.assessment.status, 'pending')
  assert.equal('finding' in submitted.assessment, false)
  assert.equal(send(submitted, 'continue', 'request_review'), submitted)
  const result = send(submitted, review('psychiatric_review'))
  assert.equal(step(result), 'assessment_result')
  assert.equal(result.assessment.finding, 'psychiatric_review')
  assert.equal(getDestination(send(result, 'continue')), 'review')
  assert.equal(result.assessment.submitted.helpfulness, 'insufficient')
})

test('pending without a reviewer response can keep browsing and cannot activate', () => {
  const waiting = send(pending(), review())
  assert.equal(waiting.assessment.status, 'pending')
  assert.equal(waiting.assessment.checked, true)
  assert.equal(step(send(waiting, 'browse', 'therapy', 'learn')), 'learn')
  const resume = send(waiting, 'browse', 'therapy', 'proceed')
  assert.equal(step(resume), 'assessment_pending')
  assert.equal(send(resume, 'continue', 'midweek'), resume)
  assert.equal(send(resume, review()), resume)
})

test('ordinary Back navigation keeps a released finding and revisits submission without submitting twice', () => {
  const result = send(primary(), review('psychiatric_review'))
  const summary = send(result, back)
  assert.equal(step(summary), 'assessment_submit')
  assert.equal(summary.assessment, result.assessment)
  assert.equal(send(summary, 'submit_assessment').assessment, result.assessment)
  const options = send(result, 'continue', 'compare', 'cbt')
  assert.equal(getDestination(options), 'cbt')
  assert.equal(step(send(options, 'proceed')), 'assessment_result')
})

test('material edits flag re-review without changing the original finding or snapshot', () => {
  const result = send(primary(), review('psychiatric_review'))
  const impact = send(result, back, back, back, back)
  assert.equal(step(impact), 'impact')
  assert.equal(getConfirmedAnswer(impact), 'substantial')
  const edited = send(impact, 'little')
  assert.equal(edited.assessment.status, 're_review_needed')
  assert.equal(edited.assessment.finding, 'psychiatric_review')
  assert.equal(edited.assessment.submitted.impact, 'substantial')
  assert.equal(getSignals(edited).helpfulness, undefined)
  const updated = send(edited, multiple('none'), 'submit_assessment', 'continue')
  assert.equal(getDestination(updated), 're_review')
  assert.equal(step(send(updated, 'proceed', 'none', 'request_updated_review')), 'complete')
})

test('editing a pending submission invalidates it and requires a fresh submission', () => {
  const impact = send(primary(), back, back, back, back)
  assert.equal(step(impact), 'impact')
  const revised = send(impact, skip, multiple('none'))
  assert.equal(step(revised), 'assessment_submit')
  assert.equal(revised.assessment.status, 'in_progress')
  assert.equal(send(revised, review('psychiatric_review')), revised)
  const resubmitted = send(revised, 'submit_assessment')
  assert.equal(resubmitted.assessment.status, 'pending')
  assert.equal(resubmitted.assessment.submitted.impact, undefined)
  assert.deepEqual(resubmitted.assessment.submitted.support, ['none'])
})

test('an intent edit clears downstream answers but does not create a clinical record', () => {
  const overview = start('guided', 'independent', 'cost')
  const edited = send(overview, back, back, 'therapy')
  assert.equal(getDestination(edited), 'therapy')
  assert.equal(getSignals(edited).motivation, undefined)
  assert.equal(edited.assessment.status, 'not_started')
})

test('providers are asked only at access and change fulfillment without blocking education', () => {
  const result = send(pending('therapy'), review('reviewed_no_followup'), 'continue')
  assert.equal(step(result), 'therapy_context')
  for (const relationship of ['marvin', 'outside', 'current_unsure']) {
    const handoff = send(result, relationship)
    assert.equal(getDestination(handoff), 'existing_therapy')
    assert.equal(step(send(handoff, 'ask_about_therapy_change')), 'complete')
  }
  const unknown = send(result, 'prefer_not')
  assert.equal(getSignals(unknown).provider, undefined)
  assert.equal(getDestination(unknown), 'therapy')
  assert.equal(step(send(unknown, 'midweek')), 'complete')
  const prior = send(primary(), review('psychiatric_review'), 'continue', 'proceed', 'marvin')
  assert.equal(step(send(prior, 'request_marvin_review')), 'complete')
  assert.equal(step(send(prior, 'request_review')), 'handoff')
})

test('medication uses just-in-time context and referral options rather than direct scheduling', () => {
  const access = send(pending('medication_management'), review('reviewed_no_followup'), 'continue')
  assert.equal(step(access), 'medication')
  const handoff = send(access, 'current', 'marvin')
  assert.equal(getDestination(handoff), 'medication_management')
  assert.equal(send(handoff, 'midweek'), handoff)
  assert.equal(step(send(handoff, 'ask_current_prescriber')), 'complete')
  assert.equal(step(send(handoff, 'ask_marvin_therapist')), 'complete')
})

test('defer provides resume, comparison and a session exit without activation', () => {
  const overview = start('explore', 'cbt')
  const deferred = send(overview, { type: 'defer' }, { type: 'profile', choice: 'time' })
  assert.equal(step(deferred), 'deferred')
  assert.equal(getSignals(deferred).barrier, 'time')
  assert.equal(getSignals(deferred).readiness, 'browsing')
  assert.equal(step(send(deferred, 'return')), 'options')
  assert.equal(step(send(deferred, 'compare')), 'comparison')
  assert.equal(step(send(deferred, 'finish')), 'finished')
  assert.equal(step(send(deferred, 'finish', back)), 'deferred')
  assert.equal(deferred.assessment.status, 'not_started')
})

test('urgent override rejects all member actions and reset clears clinical and access state', () => {
  const urgent = initialFlow(true)
  assert.equal(step(urgent), 'urgent')
  for (const action of ['explore', 'guided', back, skip, review('psychiatric_review'), { type: 'defer' }]) {
    assert.equal(send(urgent, action), urgent)
  }
  assert.equal(step(send(urgent, { type: 'reset' })), 'urgent')
  const complete = send(pending(), review('reviewed_no_followup'), 'continue', 'open_resource')
  assert.equal(getSignals(complete).finalAction, 'open_resource')
  assert.deepEqual(send(complete, { type: 'reset' }), initialFlow())
})

test('required choices, exclusive responses and option actions cannot be bypassed', () => {
  const concerns = start('guided', 'unsure')
  assert.equal(send(concerns, skip), concerns)
  assert.equal(send(concerns, multiple('sleep', 'prefer_not')), concerns)
  const support = start('explore', 'cbt', 'proceed', 'start_assessment', multiple('sleep'), skip)
  assert.equal(step(support), 'support')
  assert.equal(send(support, multiple('none', 'cbt')), support)
  assert.equal(step(send(support, multiple('cbt', 'therapy'))), 'helpfulness')
  const education = start('explore', 'cbt')
  assert.equal(send(education, 'open_resource', 'submit_assessment', 'continue'), education)
})

test('confirmed provider and assessment carry forward when exploring another pathway at handoff', () => {
  const therapy = send(pending('therapy'), review('reviewed_no_followup'), 'continue', 'marvin')
  const education = send(therapy, 'compare', 'medication_management')
  assert.equal(getDestination(education), 'medication_management')
  const referral = send(education, 'proceed', 'continue', 'access')
  assert.equal(step(referral), 'handoff')
  assert.equal(getSignals(referral).provider, 'marvin')
  assert.equal(step(send(referral, 'ask_marvin_therapist')), 'complete')
})
