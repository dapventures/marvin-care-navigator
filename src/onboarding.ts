import {
  feedbackChoices, getBarriers, getHandoffChoices, getReadiness, isPathway, pathwayChoices, preferenceQuestion,
  type Destination, type Feedback,
} from './care.js'
import {
  entryChoices, fixtures, getFixture, hasMedication, hasTherapist, hasUnmetSupport, questions,
  type Answer, type Choice, type FixtureId, type IntakeStep, type Question,
} from './guide.js'

type Step = 'welcome' | IntakeStep | 'assessment' | 'preference' | 'readiness' | 'barrier' |
  'comparison' | 'options' | 'learn' | 'handoff' | 'complete' | 'urgent'
type Visit = { step: Step; answer?: Answer; feedback?: Feedback }
export type FlowState = { fixture: FixtureId; history: Visit[]; cursor: number }
export type FlowAction =
  | { type: 'answer'; choice: string }
  | { type: 'concerns'; choices: readonly string[] }
  | { type: 'feedback'; choice: Feedback }
  | { type: 'fixture'; fixture: FixtureId }
  | { type: 'skip' }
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

export function getAssessment(state: FlowState) {
  if (getFixture(state.fixture).urgent) return undefined
  if (currentVisit(state).step !== 'assessment' && answerId(state, 'assessment') !== 'continue') return undefined
  const { assessment: status, note } = getFixture(state.fixture)
  return { status, note }
}

function getIntake(state: FlowState) {
  const concerns = priorAnswer(state, 'concerns')
  return {
    intent: answerId(state, 'intent'),
    concerns: Array.isArray(concerns) ? concerns : undefined,
    duration: answerId(state, 'duration'),
    impact: answerId(state, 'impact'),
    support: answerId(state, 'support'),
    helpfulness: answerId(state, 'helpfulness'),
    provider: answerId(state, 'provider'),
    medication: answerId(state, 'medication'),
  }
}

export function getIntakeSummary(state: FlowState, steps: readonly IntakeStep[] = [
  'intent', 'concerns', 'duration', 'impact', 'support', 'helpfulness', 'provider', 'medication',
]) {
  const labels: Record<IntakeStep, string> = {
    intent: 'Starting point', concerns: 'Concerns', duration: 'Duration', impact: 'Daily-life impact',
    support: 'Current support', helpfulness: 'How support is working', provider: 'Therapist', medication: 'Medication questions',
  }
  return steps.flatMap((step) => {
    const answer = priorAnswer(state, step)
    const ids = typeof answer === 'string' ? [answer] : answer ?? []
    const values = questions[step].choices.filter(({ id }) => ids.includes(id)).map(({ label }) => label)
    return values.length ? [{ label: labels[step], value: values.join(', ') }] : []
  })
}

function needsCurrentTherapist(state: FlowState) {
  return hasTherapist(answerId(state, 'support')) && hasUnmetSupport(answerId(state, 'helpfulness'))
}

function preferenceIndex(state: FlowState) {
  const comparison = priorIndex(state, 'comparison')
  const preference = priorIndex(state, 'preference')
  if (comparison <= preference || getAssessment(state)?.status === 'psychiatric_review') return preference
  const choice = state.history[comparison].answer
  if (needsCurrentTherapist(state) && choice !== 'therapy') return preference
  return comparison
}

export function getSignals(state: FlowState) {
  const preferenceAt = preferenceIndex(state)
  const readinessAt = priorIndex(state, 'readiness')
  const preference = state.history[preferenceAt]?.answer
  return {
    ...getIntake(state),
    screening: getAssessment(state)?.status,
    preference: typeof preference === 'string' ? preference : undefined,
    readiness: answerId(state, 'readiness', preferenceAt),
    barrier: answerId(state, 'barrier', Math.max(preferenceAt, readinessAt)),
    finalAction: answerId(state, 'handoff', preferenceAt),
  }
}

export function getDestination(state: FlowState, choice?: string): Destination | undefined {
  if (answerId(state, 'assessment') !== 'continue') return undefined
  const { screening, preference, support } = getSignals(state)
  if (screening === 'psychiatric_review') return 'review'
  if (needsCurrentTherapist(state)) return 'existing_therapy'
  const selected = choice ?? preference
  if (selected === 'therapy' && hasTherapist(support)) return 'existing_therapy'
  return isPathway(selected) ? selected : undefined
}

export function getLearningPathway(state: FlowState): Destination | undefined {
  const destination = getDestination(state)
  const previous = state.history[state.cursor - 1]
  if ((destination === 'review' || destination === 'existing_therapy') &&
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

function afterSupport(state: FlowState, support = answerId(state, 'support'), helpfulness = answerId(state, 'helpfulness')): Step {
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
    case 'duration': return 'impact'
    case 'impact': return 'support'
    case 'support':
      if (hasTherapist(id) || hasMedication(id) || id === 'other_support') return 'helpfulness'
      return afterSupport(state, id)
    case 'helpfulness':
      return hasTherapist(answerId(state, 'support')) ? 'provider' : afterSupport(state, answerId(state, 'support'), id)
    case 'provider': return afterSupport(state)
    case 'medication': return 'assessment'
    case 'assessment':
      if (answerId(state, 'welcome') === 'guided') return 'preference'
      return getAssessment(state)?.status === 'psychiatric_review' ? 'readiness' : 'comparison'
    case 'preference': return getDestination(state, id) ? 'readiness' : 'comparison'
    case 'comparison': {
      const destination = getDestination(state, id)
      return destination === 'review' || (destination === 'existing_therapy' && id !== 'therapy')
        ? 'learn'
        : 'readiness'
    }
    case 'readiness': return id === 'ready' ? 'options' : 'barrier'
    case 'barrier': return 'options'
    case 'options': return id === 'compare' ? 'comparison' : id === 'learn' ? 'learn' : 'handoff'
    case 'learn': return id === 'return_priority' ? 'options' : 'handoff'
    case 'handoff': return 'complete'
    case 'urgent':
    case 'complete': return step
  }
}

function answersMatch(before: Answer | undefined, after: Answer) {
  return before === after || (Array.isArray(before) && Array.isArray(after) &&
    before.length === after.length && before.every((id, index) => id === after[index]))
}

function advance(state: FlowState, answer: Answer): FlowState {
  const visit = currentVisit(state)
  const cursor = state.cursor + 1
  if (answersMatch(visit.answer, answer) && state.history[cursor]) return { ...state, cursor }
  return {
    ...state, cursor,
    history: [
      ...state.history.slice(0, state.cursor),
      { ...visit, answer },
      { step: nextStep(state, visit.step, answer) },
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
  if (action.type === 'concerns') {
    if (visit.step !== 'concerns' || (action.choices.includes('prefer_not') && action.choices.length !== 1)) return state
    const answer = questions.concerns.choices.filter(({ id }) => action.choices.includes(id)).map(({ id }) => id)
    return answer.length > 0 && answer.length === action.choices.length ? advance(state, answer) : state
  }
  if (action.type === 'skip') return getQuestion(state)?.optional ? advance(state, null) : state
  if (visit.step === 'concerns') return state
  return getChoices(state).some(({ id }) => id === action.choice) ? advance(state, action.choice) : state
}
