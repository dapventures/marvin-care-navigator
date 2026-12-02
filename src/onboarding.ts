import {
  feedbackChoices, getBarriers, getHandoffChoices, isPathway, isReview,
  type Destination, type Feedback, type PathwayId,
} from './care.js'
import {
  entryChoices, hasActiveSupport, hasTherapist, questions,
  type Answer, type AssessmentFinding, type CareRelationship, type IntakeStep, type Question,
} from './guide.js'

const clinicalSteps = ['concerns', 'impact', 'support', 'helpfulness'] as const
type ClinicalStep = typeof clinicalSteps[number]
type ClinicalContext = Partial<Record<ClinicalStep, Answer>>
export type Assessment =
  | { status: 'not_started' | 'in_progress' }
  | { status: 'pending'; submitted: ClinicalContext; checked: boolean; contextChanged?: boolean }
  | { status: 'result_available' | 're_review_needed'; submitted: ClinicalContext; finding: AssessmentFinding }

type Step = 'welcome' | IntakeStep | 'comparison' | 'options' | 'learn' | 'assessment_intro' |
  'assessment_submit' | 'assessment_pending' | 'assessment_result' |
  'deferred' | 'finished' | 'handoff' | 'complete' | 'urgent'
type Visit = {
  step: Step
  pathway?: PathwayId
  reviewing?: boolean
  answer?: Answer
  feedback?: Feedback
  barrier?: string
}
export type FlowState = { history: Visit[]; cursor: number; assessment: Assessment; recordedRelationships: readonly CareRelationship[] }
export type FlowAction =
  | { type: 'answer'; choice: string }
  | { type: 'multiple'; choices: readonly string[] }
  | { type: 'feedback'; choice: Feedback }
  | { type: 'profile'; choice: string }
  | { type: 'defer' }
  | { type: 'assessment_review_response'; finding?: AssessmentFinding }
  | { type: 'skip' }
  | { type: 'back' }
  | { type: 'reset' }

export function initialFlow(urgent = false, recordedRelationships: readonly CareRelationship[] = []): FlowState {
  const step = urgent ? 'urgent' : 'welcome'
  return { history: [{ step }], cursor: 0, assessment: { status: 'not_started' }, recordedRelationships }
}

export function currentVisit(state: FlowState) {
  return state.history[state.cursor]
}

function priorVisit(state: FlowState, predicate: (visit: Visit) => boolean) {
  for (let index = state.cursor - 1; index >= 0; index--) {
    const visit = state.history[index]
    if (predicate(visit)) return visit
  }
}

function priorAnswer(state: FlowState, step: Step) {
  return priorVisit(state, (visit) => visit.step === step)?.answer
}

function answerId(state: FlowState, step: Step) {
  const answer = priorAnswer(state, step)
  return typeof answer === 'string' ? answer : undefined
}

function answerIds(state: FlowState, step: Step) {
  const answer = priorAnswer(state, step)
  return Array.isArray(answer) ? answer as readonly string[] : undefined
}

export function getConfirmedAnswer(state: FlowState) {
  const { step, answer } = currentVisit(state)
  return answer !== undefined ? answer : priorAnswer(state, step)
}

const unknown = new Set(['unsure', 'prefer_not'])
function reported(answer: Answer | undefined): Answer | undefined {
  const ids = typeof answer === 'string' ? [answer] : answer ?? []
  return ids.some((id) => !unknown.has(id)) ? answer : undefined
}

function clinicalContext(state: FlowState): ClinicalContext {
  return Object.fromEntries(clinicalSteps.map((step) => [step, reported(priorAnswer(state, step))]))
}

export function getIntakeSummary(state: FlowState, steps: readonly IntakeStep[] = clinicalSteps) {
  const labels: Record<IntakeStep, string> = {
    intent: 'Starting point', motivation: 'Self-guided support', goal: 'What you hope to get', support_need: 'Additional support',
    concerns: 'Concerns', impact: 'Daily-life impact', support: 'Current support', helpfulness: 'How support is working',
    therapy_context: 'Current therapists', medication_context: 'Current care team', medication: 'Medication questions',
  }
  return steps.flatMap((step) => {
    const answer = reported(priorAnswer(state, step))
    const ids = typeof answer === 'string' ? [answer] : answer ?? []
    const values = questions[step].choices.filter(({ id }) => ids.includes(id)).map(({ label }) => label)
    return values.length ? [{ label: labels[step], value: values.join(', ') }] : []
  })
}

function reviewDestination(state: FlowState): Destination | undefined {
  const assessment = state.assessment
  if (assessment.status === 're_review_needed') return 're_review'
  if (assessment.status === 'result_available' && assessment.finding === 'psychiatric_review') return 'review'
}

export function getRelationships(state: FlowState): readonly CareRelationship[] {
  const latest = priorVisit(state, ({ step }) => step === 'therapy_context' || step === 'medication_context')
  const reportedTherapists = Array.isArray(latest?.answer) ? latest.answer : []
  const reportedPrescriber = answerIds(state, 'medication_context')?.includes('prescriber')
  return (['marvin', 'outside', 'prescriber', 'current_unsure'] as const).filter((id) =>
    state.recordedRelationships.includes(id) || (id === 'prescriber' ? reportedPrescriber : reportedTherapists.includes(id)))
}

export function getSignals(state: FlowState) {
  const visit = currentVisit(state)
  const support = answerIds(state, 'support')
  const relationships = getRelationships(state)
  const latest = priorVisit(state, ({ step }) => step === 'therapy_context' || step === 'medication_context')
  const currentTherapist = relationships.some((id) => id !== 'prescriber') ||
    (!(Array.isArray(latest?.answer) && latest.answer.includes('none')) && hasTherapist(support))
  const readiness = visit.step === 'deferred' || visit.step === 'finished' ? 'browsing'
    : visit.step === 'learn' ? 'need_info'
      : ['assessment_intro', 'assessment_submit', 'assessment_pending', 'assessment_result', 'handoff', 'complete'].includes(visit.step)
        ? 'ready' : undefined
  const preference = priorVisit(state, ({ step, answer }) =>
    (step === 'options' || step === 'learn') && answer === 'proceed')?.pathway
  return {
    intent: answerId(state, 'intent'), motivation: answerId(state, 'motivation'), goal: answerId(state, 'goal'),
    concerns: reported(priorAnswer(state, 'concerns')), impact: answerId(state, 'impact'), support,
    helpfulness: answerId(state, 'helpfulness'), relationships, currentTherapist,
    medication: answerId(state, 'medication'), preference, readiness, barrier: visit.barrier,
    finalAction: visit.step === 'complete' ? answerId(state, 'handoff') : undefined,
  } as const
}

export function getDestination(state: FlowState): Destination | undefined {
  const { step, pathway, reviewing } = currentVisit(state)
  if (reviewing) return reviewDestination(state)
  if (step === 'handoff' || step === 'complete') {
    if (pathway === 'therapy' && getSignals(state).currentTherapist) return 'existing_therapy'
  }
  return pathway
}

export function getQuestion(state: FlowState): Question | undefined {
  const { step } = currentVisit(state)
  return Object.hasOwn(questions, step) ? questions[step as IntakeStep] : undefined
}

function matches(before: Answer | undefined, after: Answer | undefined) {
  return before === after || (Array.isArray(before) && Array.isArray(after) &&
    before.length === after.length && before.every((id, index) => id === after[index]))
}

function move(state: FlowState, answer: Answer, next: Visit): FlowState {
  const visit = currentVisit(state)
  const cursor = state.cursor + 1
  const existing = state.history[cursor]
  if (matches(visit.answer, answer) && existing?.step === next.step &&
      existing.pathway === next.pathway && existing.reviewing === next.reviewing) {
    return { ...state, cursor }
  }
  return { ...state, cursor, history: [...state.history.slice(0, state.cursor), { ...visit, answer }, next] }
}

function nextAssessmentQuestion(state: FlowState, pathway: PathwayId): Visit {
  const concerns = priorAnswer(state, 'concerns')
  if (concerns === undefined) return { step: 'concerns', pathway }
  if (reported(concerns) !== undefined) {
    if (priorAnswer(state, 'impact') === undefined) return { step: 'impact', pathway }
    if (priorAnswer(state, 'support') === undefined) return { step: 'support', pathway }
    if (hasActiveSupport(answerIds(state, 'support')) && priorAnswer(state, 'helpfulness') === undefined) {
      return { step: 'helpfulness', pathway }
    }
  }
  return { step: 'assessment_submit', pathway }
}

function accessStep(state: FlowState, pathway: PathwayId, reviewing: boolean): Visit {
  const relationships = getRelationships(state)
  let step: Step = 'handoff'
  if (!reviewing && pathway === 'medication_management') {
    const currentMedication = answerId(state, 'medication') === 'current'
    const confirmed = currentMedication ? relationships.includes('prescriber')
      : relationships.some((id) => id !== 'prescriber') || priorAnswer(state, 'therapy_context') !== undefined
    if (!confirmed && priorAnswer(state, 'medication_context') === undefined) step = 'medication_context'
  } else if ((reviewing || pathway === 'therapy') && !relationships.some((id) => id !== 'prescriber') &&
      priorAnswer(state, 'therapy_context') === undefined && priorAnswer(state, 'medication_context') === undefined) {
    step = 'therapy_context'
  }
  return { step, pathway, reviewing }
}

function requiresAssessment(state: FlowState, pathway: PathwayId) {
  return pathway !== 'cbt' || Boolean(reviewDestination(state))
}

function proceed(state: FlowState, pathway: PathwayId, reviewing = false): Visit {
  if (reviewing && reviewDestination(state)) return accessStep(state, pathway, true)
  if (!requiresAssessment(state, pathway)) return accessStep(state, pathway, false)
  if (pathway === 'medication_management' && !['current', 'access'].includes(answerId(state, 'medication') ?? '')) {
    return { step: 'medication', pathway }
  }
  return assessmentStep(state, pathway)
}

function assessmentStep(state: FlowState, pathway: PathwayId): Visit {
  switch (state.assessment.status) {
    case 'pending': return { step: 'assessment_pending', pathway }
    case 'result_available':
    case 're_review_needed': return { step: 'assessment_result', pathway }
    default: return { step: 'assessment_intro', pathway }
  }
}

function answerQuestion(state: FlowState, answer: Answer) {
  const { step, pathway, reviewing } = currentVisit(state)
  const id = typeof answer === 'string' ? answer : undefined
  if (step === 'intent') {
    if (id === 'independent') return move(state, answer, { step: 'motivation' })
    if (id === 'unsure') return move(state, answer, {
      step: priorAnswer(state, 'concerns') === undefined ? 'concerns' : 'goal',
    })
    if (id === 'therapy') return move(state, answer, { step: 'options', pathway: 'therapy' })
    if (id === 'medication') return move(state, answer, { step: 'options', pathway: 'medication_management' })
    return move(state, answer, { step: 'comparison' })
  }
  if (step === 'motivation') return move(state, answer, { step: 'options', pathway: 'cbt' })
  if (step === 'goal') {
    if (id === 'resource' || id === 'talk') return move(state, answer, { step: 'options', pathway: id === 'resource' ? 'cbt' : 'therapy' })
    return move(state, answer, { step: 'comparison' })
  }
  if (step === 'support_need') {
    const next = id === 'additional' ? assessmentStep(state, 'cbt')
      : id === 'resource' ? proceed(state, 'cbt') : { step: 'comparison' } as const
    return move(state, answer, next)
  }
  // Commit first so routing can reuse answers from the active history, including the current response.
  const answered = move(state, answer, { step })
  let nextState = state
  const assessment = state.assessment
  if ((step === 'concerns' || step === 'impact' || step === 'support' || step === 'helpfulness') &&
      (assessment.status === 'pending' || assessment.status === 'result_available') &&
      !matches(assessment.submitted[step], reported(answer))) {
    nextState = {
      ...state,
      assessment: assessment.status === 'pending'
        ? { ...assessment, contextChanged: true }
        : { ...assessment, status: 're_review_needed' },
    }
  }
  if (!pathway) return move(nextState, answer, { step: 'goal' })
  if (step === 'medication') {
    return move(state, answer, id === 'information' ? { step: 'learn', pathway } : proceed(answered, pathway))
  }
  const next = step === 'therapy_context' || step === 'medication_context'
    ? accessStep(answered, pathway, Boolean(reviewing))
    : nextAssessmentQuestion(answered, pathway)
  return move(nextState, answer, next)
}

function assessmentAction(state: FlowState, choice: string, pathway: PathwayId) {
  const { step } = currentVisit(state)
  const assessment = state.assessment
  if (choice === 'browse' && (step === 'assessment_intro' || step === 'assessment_pending')) {
    return move(state, choice, { step: 'comparison' })
  }
  if (step === 'assessment_intro' && choice === 'start_assessment') {
    if (assessment.status !== 'not_started' && assessment.status !== 'in_progress') {
      return move(state, choice, assessmentStep(state, pathway))
    }
    return move({ ...state, assessment: { status: 'in_progress' } }, choice, nextAssessmentQuestion(state, pathway))
  }
  if (step === 'assessment_submit' && choice === 'submit_assessment') {
    if (assessment.status !== 'in_progress') return move(state, choice, assessmentStep(state, pathway))
    return move({ ...state, assessment: { status: 'pending', submitted: clinicalContext(state), checked: false } },
      choice, { step: 'assessment_pending', pathway })
  }
  if (step === 'assessment_result' && choice === 'continue') {
    if (assessment.status !== 'result_available' && assessment.status !== 're_review_needed') return state
    const next = reviewDestination(state) ? { step: 'options', pathway, reviewing: true } as const
      : pathway === 'cbt' ? { step: 'comparison' } as const : accessStep(state, pathway, false)
    return move(state, choice, next)
  }
  return state
}

export function transition(state: FlowState, action: FlowAction): FlowState {
  const visit = currentVisit(state)
  const { step, pathway, reviewing } = visit
  if (action.type === 'reset') {
    const fresh = initialFlow(step === 'urgent', state.recordedRelationships)
    return 'submitted' in state.assessment ? { ...fresh, assessment: state.assessment } : fresh
  }
  if (step === 'urgent') return state
  if (action.type === 'assessment_review_response') {
    const assessment = state.assessment
    if (step !== 'assessment_pending' || !pathway || assessment.status !== 'pending') return state
    return action.finding
      ? move({ ...state, assessment: { status: assessment.contextChanged ? 're_review_needed' : 'result_available', submitted: assessment.submitted, finding: action.finding } },
          'check_assessment', { step: 'assessment_result', pathway })
      : assessment.checked ? state : { ...state, assessment: { ...assessment, checked: true } }
  }
  if (action.type === 'back') {
    if (state.cursor === 0) return state
    // The assessment lifecycle is independent of history. Skip stale review stages when going back.
    let cursor = state.cursor - 1
    while (cursor > 0 && state.history[cursor].step === 'assessment_pending' && state.assessment.status !== 'pending') cursor--
    return { ...state, cursor }
  }

  if (action.type === 'feedback' || action.type === 'profile') {
    const destination = getDestination(state)
    if (!destination) return state
    const update = action.type === 'feedback'
      ? step === 'options' && visit.feedback !== action.choice && feedbackChoices.some(({ id }) => id === action.choice) ? { feedback: action.choice } : undefined
      : (step === 'learn' || step === 'deferred') && visit.barrier !== action.choice &&
        getBarriers(destination, getSignals(state).impact).choices.some(({ id }) => id === action.choice) ? { barrier: action.choice } : undefined
    if (!update) return state
    const history = state.history.slice()
    history[state.cursor] = { ...visit, ...update }
    return { ...state, history }
  }
  if (action.type === 'defer') {
    return (step === 'options' || step === 'learn') && pathway
      ? move(state, 'defer', { step: 'deferred', pathway, reviewing }) : state
  }

  const question = getQuestion(state)
  if (question) {
    if (action.type === 'skip') return question.optional ? answerQuestion(state, null) : state
    if (action.type === 'multiple') {
      if (!question.multiple || (action.choices.length > 1 && action.choices.some((id) => question.exclusive?.includes(id)))) return state
      const answer = question.choices.filter(({ id }) => action.choices.includes(id)).map(({ id }) => id)
      return answer.length > 0 && answer.length === action.choices.length ? answerQuestion(state, answer) : state
    }
    return !question.multiple && question.choices.some(({ id }) => id === action.choice)
      ? answerQuestion(state, action.choice) : state
  }
  if (action.type !== 'answer') return state
  const { choice } = action
  if (step === 'welcome' && entryChoices.some(({ id }) => id === choice)) {
    return move(state, choice, { step: choice === 'guided' ? 'intent' : 'comparison' })
  }
  if (step === 'comparison') {
    if (choice === 'guided') return move(state, choice, { step: 'intent' })
    if (isPathway(choice)) return move(state, choice, { step: 'options', pathway: choice })
  }
  if (!pathway) return state
  if ((step === 'options' || step === 'learn' || step === 'deferred' || step === 'handoff') && choice === 'compare') {
    return move(state, choice, { step: 'comparison' })
  }
  if ((step === 'options' || step === 'learn') && pathway === 'cbt' && !reviewing && choice === 'more_support') {
    return move(state, choice, { step: 'support_need' })
  }
  if (step === 'options' && choice === 'learn') return move(state, choice, { step: 'learn', pathway, reviewing })
  if ((step === 'options' || step === 'learn') && choice === 'proceed') return move(state, choice, proceed(state, pathway, reviewing))
  if (step === 'deferred' && choice === 'return') return move(state, choice, { step: 'options', pathway, reviewing })
  if (step === 'deferred' && choice === 'finish') return move(state, choice, { step: 'finished', pathway })
  if (step === 'handoff') {
    const destination = getDestination(state)
    if (destination && (reviewing ? isReview(destination) : !requiresAssessment(state, pathway) || (state.assessment.status === 'result_available' && !reviewDestination(state))) &&
        getHandoffChoices(destination, getSignals(state)).some(({ id }) => id === choice)) {
      return move(state, choice, { step: 'complete', pathway, reviewing })
    }
    return state
  }
  return assessmentAction(state, choice, pathway)
}
