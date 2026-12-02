import {
  feedbackChoices, getBarriers, getHandoffChoices, getReadiness, isPathway, isReview, pathwayChoices, preferenceQuestion,
  type Destination, type Feedback,
} from './care.js'
import {
  cbtReason, entryChoices, fixtures, getFixture, hasActiveSupport, hasMedication, hasTherapist, hasUnmetSupport, questions,
  type Answer, type Choice, type FixtureId, type IntakeStep, type Question,
} from './guide.js'

type Step = 'welcome' | IntakeStep | 'assessment' | 'preference' | 'readiness' | 'barrier' |
  'comparison' | 'options' | 'learn' | 'handoff' | 'complete' | 'urgent' | 'cbt_reason'
type Visit = { step: Step; answer?: Answer; feedback?: Feedback }
export type FlowState = { fixture: FixtureId; history: Visit[]; cursor: number }
export type FlowAction =
  | { type: 'answer'; choice: string }
  | { type: 'multiple'; choices: readonly string[] }
  | { type: 'feedback'; choice: Feedback }
  | { type: 'fixture'; fixture: FixtureId }
  | { type: 'skip' }
  | { type: 'skip_context' }
  | { type: 'back' }
  | { type: 'reset' }

export function initialFlow(fixture: FixtureId = 'review'): FlowState {
  const step = getFixture(fixture).urgent ? 'urgent' : 'welcome'
  return { fixture, history: [{ step }], cursor: 0 }
}

export function currentVisit(state: FlowState) {
  return state.history[state.cursor]
}

function priorIndex(state: FlowState, step: Step) {
  for (let i = state.cursor - 1; i >= 0; i--) {
    if (state.history[i].step === step) return i
  }
  return -1
}

function priorAnswer(state: FlowState, step: Step, after = -1) {
  const index = priorIndex(state, step)
  return index > after ? state.history[index].answer : undefined
}

function answerId(state: FlowState, step: Step, after = -1) {
  const answer = priorAnswer(state, step, after)
  return typeof answer === 'string' || answer === null ? answer : undefined
}

export function getDefaultAnswer(state: FlowState) {
  const { step, answer } = currentVisit(state)
  if (answer !== undefined) return answer
  if (answerId(state, 'welcome') !== 'guided') return undefined
  const { answers } = getFixture(state.fixture)
  return answers[step as keyof typeof answers]
}

const clinicalContext = ['concerns', 'duration', 'frequency', 'impact', 'support', 'helpfulness'] as const
const withheld = new Set(['unsure', 'prefer_not'])
function isReported(answer: Answer | undefined) {
  const ids = typeof answer === 'string' ? [answer] : answer ?? []
  return ids.length > 0 && ids.some((id) => !withheld.has(id))
}

export function getAssessment(state: FlowState) {
  if (getFixture(state.fixture).urgent) return undefined
  if (currentVisit(state).step !== 'assessment' && answerId(state, 'assessment') !== 'continue') return undefined
  const { assessment: status, note, answers } = getFixture(state.fixture)
  const changed = status !== 'unknown' && clinicalContext.some((step) => {
    const baseline = answers[step]
    const current = priorAnswer(state, step)
    return isReported(baseline) && isReported(current) && !answersMatch(baseline, current)
  })
  return { status, note, changed }
}

function reviewDestination(state: FlowState): 'review' | 're_review' | undefined {
  const assessment = getAssessment(state)
  if (assessment?.status === 'psychiatric_review') return 'review'
  if (assessment?.changed) return 're_review'
}

function answerIds(state: FlowState, step: Step) {
  const answer = priorAnswer(state, step)
  return Array.isArray(answer) ? answer as readonly string[] : undefined
}

function getIntake(state: FlowState) {
  return {
    intent: answerId(state, 'intent'),
    concerns: answerIds(state, 'concerns'),
    duration: answerId(state, 'duration'),
    frequency: answerId(state, 'frequency'),
    impact: answerId(state, 'impact'),
    support: answerIds(state, 'support'),
    helpfulness: answerId(state, 'helpfulness'),
    provider: answerId(state, 'provider'),
    medication: answerId(state, 'medication'),
  }
}

export function getIntakeSummary(state: FlowState, steps: readonly IntakeStep[] = [
  'intent', 'concerns', 'duration', 'frequency', 'impact', 'support', 'helpfulness', 'provider', 'medication',
]) {
  const labels: Record<IntakeStep, string> = {
    intent: 'Starting point', concerns: 'Concerns', duration: 'Duration', frequency: 'Frequency in the past two weeks', impact: 'Daily-life impact',
    support: 'Current support', helpfulness: 'How support is working', provider: 'Therapist', medication: 'Medication questions',
  }
  return steps.flatMap((step) => {
    const answer = priorAnswer(state, step)
    const ids = typeof answer === 'string' ? [answer] : answer ?? []
    const values = questions[step].choices.filter(({ id }) => ids.includes(id)).map(({ label }) => label)
    return values.length ? [{ label: labels[step], value: values.join(', ') }] : []
  })
}

function preferenceIndex(state: FlowState) {
  const preference = priorIndex(state, 'preference')
  return reviewDestination(state) ? preference : Math.max(preference, priorIndex(state, 'comparison'))
}

export function getSignals(state: FlowState) {
  const preferenceAt = preferenceIndex(state)
  const readinessAt = priorIndex(state, 'readiness')
  const preference = state.history[preferenceAt]?.answer
  return {
    ...getIntake(state),
    screening: getAssessment(state)?.status,
    reReview: getAssessment(state)?.changed ?? false,
    preference: typeof preference === 'string' ? preference : undefined,
    cbtReason: answerId(state, 'cbt_reason'),
    readiness: answerId(state, 'readiness', preferenceAt),
    barrier: answerId(state, 'barrier', Math.max(preferenceAt, readinessAt)),
    finalAction: answerId(state, 'handoff', preferenceAt),
  }
}

export function getDestination(state: FlowState, choice?: string): Destination | undefined {
  if (answerId(state, 'assessment') !== 'continue') return undefined
  const review = reviewDestination(state)
  if (review) return review
  const { preference, support } = getSignals(state)
  const selected = choice ?? preference
  if (selected === 'therapy' && hasTherapist(support)) return 'existing_therapy'
  return isPathway(selected) ? selected : undefined
}

export function getLearningPathway(state: FlowState): Destination | undefined {
  const destination = getDestination(state)
  const previous = state.history[state.cursor - 1]
  if (isReview(destination) &&
      previous?.step === 'comparison' && typeof previous.answer === 'string' && isPathway(previous.answer)) {
    return previous.answer
  }
  return destination
}

export function getActionKind(state: FlowState): 'education' | 'access' | undefined {
  if (!getSignals(state).finalAction) return undefined
  return getDestination(state) === 'cbt' ? 'education' : 'access'
}

export function getQuestion(state: FlowState): Question | undefined {
  const { step } = currentVisit(state)
  if (step === 'preference') return preferenceQuestion
  if (step === 'cbt_reason') return cbtReason
  const destination = getDestination(state)
  if (step === 'readiness' && destination) return getReadiness(destination)
  if (step === 'barrier' && destination) return getBarriers(destination, answerId(state, 'impact'))
  return Object.hasOwn(questions, step) ? questions[step as IntakeStep] : undefined
}

function getChoices(state: FlowState): readonly Choice[] {
  const { step } = currentVisit(state)
  if (step === 'welcome') return entryChoices
  if (step === 'assessment' && getAssessment(state)) return [{ id: 'continue', label: 'Continue to care options' }]
  if (step === 'comparison' && answerId(state, 'assessment') === 'continue') return pathwayChoices
  const destination = getDestination(state)
  if (step === 'options' && destination) {
    return [{ id: 'learn', label: 'Learn more' }, { id: 'proceed', label: 'Preview the next step' },
      { id: 'compare', label: 'Compare support options' }]
  }
  if (step === 'learn' && destination) {
    return getLearningPathway(state) !== destination
      ? [{ id: 'return_priority', label: 'Return to your next step' }]
      : [{ id: 'proceed', label: 'Preview the next step' }]
  }
  if (step === 'handoff' && destination) return getHandoffChoices(destination, getSignals(state))
  return getQuestion(state)?.choices ?? []
}

function afterSupport(state: FlowState, support = answerIds(state, 'support'), helpfulness = answerId(state, 'helpfulness')): Step {
  return answerId(state, 'intent') === 'medication' || hasMedication(support) || hasUnmetSupport(helpfulness)
    ? 'medication'
    : 'assessment'
}

function nextStep(state: FlowState, step: Step, answer: Answer): Step {
  const id = typeof answer === 'string' ? answer : undefined
  switch (step) {
    case 'welcome': return id === 'guided' ? 'intent' : 'assessment'
    case 'intent': return 'concerns'
    case 'concerns':
      if (Array.isArray(answer) && answer.some((concern) => concern !== 'other' && concern !== 'prefer_not')) return 'duration'
      return answerId(state, 'intent') === 'benefits' ? 'assessment' : 'support'
    case 'duration': return 'frequency'
    case 'frequency': return 'impact'
    case 'impact': return 'support'
    case 'support': {
      const selected = Array.isArray(answer) ? answer : undefined
      return hasActiveSupport(selected) ? 'helpfulness' : afterSupport(state, selected)
    }
    case 'helpfulness': {
      const support = answerIds(state, 'support')
      return hasTherapist(support) ? 'provider' : afterSupport(state, support, id)
    }
    case 'provider': return afterSupport(state)
    case 'medication': return 'assessment'
    case 'assessment':
      if (answerId(state, 'welcome') === 'guided') return 'preference'
      return reviewDestination(state) ? 'readiness' : 'comparison'
    case 'preference':
      if (id === 'cbt' && priorIndex(state, 'cbt_reason') < 0) return 'cbt_reason'
      return getDestination(state, id) ? 'readiness' : 'comparison'
    case 'comparison':
      if (isReview(getDestination(state, id))) return 'learn'
      return id === 'cbt' && priorIndex(state, 'cbt_reason') < 0 ? 'cbt_reason' : 'readiness'
    case 'cbt_reason': return 'readiness'
    case 'readiness': return id === 'ready' ? 'options' : 'barrier'
    case 'barrier': return 'options'
    case 'options': return id === 'compare' ? 'comparison' : id === 'learn' ? 'learn' : 'handoff'
    case 'learn': return id === 'return_priority' ? 'options' : 'handoff'
    case 'handoff': return 'complete'
    case 'urgent':
    case 'complete': return step
  }
}

function answersMatch(before: Answer | undefined, after: Answer | undefined) {
  return before === after || (Array.isArray(before) && Array.isArray(after) &&
    before.length === after.length && before.every((id, index) => id === after[index]))
}

export function canSkipOptionalContext(state: FlowState) {
  return currentVisit(state).step === 'duration' &&
    ['independent', 'therapy', 'medication'].includes(answerId(state, 'intent') ?? '')
}

function advance(state: FlowState, answer: Answer, next = nextStep(state, currentVisit(state).step, answer)): FlowState {
  const visit = currentVisit(state)
  const cursor = state.cursor + 1
  if (answersMatch(visit.answer, answer) && state.history[cursor]?.step === next) return { ...state, cursor }
  return {
    ...state, cursor,
    history: [
      ...state.history.slice(0, state.cursor),
      { ...visit, answer },
      { step: next },
    ],
  }
}

export function transition(state: FlowState, action: FlowAction): FlowState {
  if (action.type === 'fixture') return Object.hasOwn(fixtures, action.fixture) ? initialFlow(action.fixture) : state
  if (action.type === 'reset') return initialFlow(state.fixture)
  if (getFixture(state.fixture).urgent) return state
  if (action.type === 'back') return state.cursor > 0 ? { ...state, cursor: state.cursor - 1 } : state

  const visit = currentVisit(state)
  if (action.type === 'feedback') {
    if (visit.step !== 'options' || !feedbackChoices.some(({ id }) => id === action.choice)) return state
    const history = state.history.slice()
    history[state.cursor] = { ...visit, feedback: action.choice }
    return { ...state, history }
  }
  const question = getQuestion(state)
  if (action.type === 'multiple') {
    if (!question?.multiple || (action.choices.length > 1 &&
      action.choices.some((id) => question.exclusive?.includes(id)))) return state
    const answer = question.choices.filter(({ id }) => action.choices.includes(id)).map(({ id }) => id)
    return answer.length > 0 && answer.length === action.choices.length ? advance(state, answer) : state
  }
  if (action.type === 'skip_context') {
    return canSkipOptionalContext(state) ? advance(state, null, 'support') : state
  }
  if (action.type === 'skip') return question?.optional ? advance(state, null) : state
  if (question?.multiple) return state
  return getChoices(state).some(({ id }) => id === action.choice) ? advance(state, action.choice) : state
}
