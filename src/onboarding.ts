import {
  feedbackChoices, handoffChoices, isPathway, pathwayChoices, preferenceQuestion,
  type Destination, type Feedback,
} from './care.js'
import { entryChoices, fixtures, intentNotes, questions, type Choice, type FixtureId, type Question } from './guide.js'

type Step = 'welcome' | keyof typeof questions | 'screening_result' | 'preference' |
  'comparison' | 'options' | 'learn' | 'handoff' | 'complete' | 'urgent'
type Visit = { step: Step; answer?: string | null; feedback?: Feedback }
export type FlowState = { fixture: FixtureId; history: Visit[]; cursor: number }
export type FlowAction =
  | { type: 'answer'; choice: string }
  | { type: 'feedback'; choice: Feedback }
  | { type: 'fixture'; fixture: FixtureId }
  | { type: 'skip' }
  | { type: 'back' }
  | { type: 'reset' }

export function initialFlow(fixture: FixtureId = 'standard'): FlowState {
  const step = fixtures[fixture].safety === 'urgent' ? 'urgent' : 'welcome'
  return { fixture, history: [{ step }], cursor: 0 }
}

export function currentVisit(state: FlowState) {
  return state.history[state.cursor]
}

function priorAnswer(state: FlowState, step: Step) {
  for (let index = state.cursor - 1; index >= 0; index--) {
    const visit = state.history[index]
    if (visit.step === step) return visit.answer
  }
}

export function getScreeningResult(state: FlowState) {
  if (priorAnswer(state, 'screening') === 'load') return fixtures[state.fixture].screening
  return null
}

function screeningConfirmed(state: FlowState) {
  return getScreeningResult(state) !== null && priorAnswer(state, 'screening_result') === 'continue'
}

export function getSignals(state: FlowState) {
  const latestChoice = priorAnswer(state, 'comparison')
  const screening = getScreeningResult(state)
  return {
    intent: priorAnswer(state, 'intent'),
    context: priorAnswer(state, 'context'),
    initialInterest: fixtures[state.fixture].initialInterest,
    screening,
    preference: screening !== 'psychiatric_review' && isPathway(latestChoice)
      ? latestChoice
      : priorAnswer(state, 'preference'),
    readiness: priorAnswer(state, 'readiness'),
    barrier: priorAnswer(state, 'barrier'),
    finalAction: priorAnswer(state, 'handoff'),
  }
}

export function getDestination(state: FlowState): Destination | undefined {
  if (!screeningConfirmed(state)) return undefined
  const { screening, preference } = getSignals(state)
  if (screening === 'psychiatric_review') return 'review'
  return isPathway(preference) ? preference : undefined
}

export function getLearningPathway(state: FlowState): Destination | undefined {
  const destination = getDestination(state)
  const previous = state.history[state.cursor - 1]
  if (destination === 'review' && previous?.step === 'comparison' && isPathway(previous.answer)) {
    return previous.answer
  }
  return destination
}

export function getQuestion(state: FlowState): Question | undefined {
  const { step } = currentVisit(state)
  if (step === 'screening_result') {
    const result = getScreeningResult(state)
    if (!result) return undefined
    return {
      section: 'Your options',
      title: 'Fictional screening result',
      prompt: result === 'psychiatric_review'
        ? 'The sample record includes a clinician’s note asking for review to consider a psychiatric assessment.'
        : 'This sample result carries no recommendation for additional clinical review.',
      choices: [{ id: 'continue', label: 'Continue' }],
    }
  }
  if (step === 'preference') return preferenceQuestion
  return Object.hasOwn(questions, step) ? questions[step as keyof typeof questions] : undefined
}

function getChoices(state: FlowState): readonly Choice[] {
  const { step } = currentVisit(state)
  if (step === 'welcome') return entryChoices
  if (step === 'comparison' && screeningConfirmed(state)) return pathwayChoices
  const destination = getDestination(state)
  if (step === 'options' && destination) {
    return [
      { id: 'learn', label: 'Learn more' },
      { id: 'proceed', label: 'Preview the next step' },
      { id: 'compare', label: 'Compare support options' },
    ]
  }
  if (step === 'learn' && destination) {
    return destination === 'review' && getLearningPathway(state) !== 'review'
      ? [{ id: 'return_review', label: 'Return to clinician review' }]
      : [{ id: 'proceed', label: 'Preview the next step' }]
  }
  if (step === 'handoff' && destination) return handoffChoices[destination]
  return getQuestion(state)?.choices ?? []
}

function nextStep(state: FlowState, step: Step, choice?: Choice): Step {
  switch (step) {
    case 'welcome': return choice?.id === 'guided' ? 'intent' : 'screening'
    case 'intent': return 'context'
    case 'context': return 'screening'
    case 'screening': return 'screening_result'
    case 'screening_result':
      if (priorAnswer(state, 'welcome') === 'guided') return 'preference'
      return getScreeningResult(state) === 'psychiatric_review' ? 'options' : 'comparison'
    case 'preference': return 'readiness'
    case 'readiness':
      if (choice?.id !== 'ready') return 'barrier'
      return getDestination(state) ? 'options' : 'comparison'
    case 'barrier': return getDestination(state) ? 'options' : 'comparison'
    case 'comparison': return getDestination(state) === 'review' ? 'learn' : 'options'
    case 'options':
      if (choice?.id === 'compare') return 'comparison'
      return choice?.id === 'learn' ? 'learn' : 'handoff'
    case 'learn': return choice?.id === 'return_review' ? 'options' : 'handoff'
    case 'handoff': return 'complete'
    case 'complete':
    case 'urgent': return step
  }
}

export function transition(state: FlowState, action: FlowAction): FlowState {
  if (action.type === 'fixture') {
    return Object.hasOwn(fixtures, action.fixture) ? initialFlow(action.fixture) : state
  }
  if (action.type === 'reset') return initialFlow(state.fixture)
  if (fixtures[state.fixture].safety === 'urgent') return state
  if (action.type === 'back') {
    return state.cursor > 0 ? { ...state, cursor: state.cursor - 1 } : state
  }

  const visit = currentVisit(state)
  if (action.type === 'feedback') {
    if (visit.step !== 'options' || !getDestination(state) ||
        !feedbackChoices.some(({ id }) => id === action.choice)) return state
    const history = state.history.slice()
    history[state.cursor] = { ...visit, feedback: action.choice }
    return { ...state, history }
  }

  const choice = action.type === 'answer' ? getChoices(state).find(({ id }) => id === action.choice) : undefined
  if (!choice && !(action.type === 'skip' && getQuestion(state)?.optional)) return state

  const answer = choice?.id ?? null
  const cursor = state.cursor + 1
  if (visit.answer === answer && state.history[cursor]) return { ...state, cursor }
  return {
    ...state,
    cursor,
    history: [
      ...state.history.slice(0, state.cursor),
      { ...visit, answer },
      { step: nextStep(state, visit.step, choice) },
    ],
  }
}

export function getAcknowledgment(state: FlowState) {
  const { step } = currentVisit(state)
  const { intent, context } = getSignals(state)
  if (step === 'context' && intent) return intentNotes[intent]
  if (step === 'screening' && fixtures[state.fixture].initialInterest === 'cbt') {
    return 'In this sample journey, you came in interested in self-guided CBT.'
  }
  if ((step === 'screening' || step === 'options') && context) {
    const choices: readonly Choice[] = questions.context.choices
    return choices.find(({ id }) => id === context)?.acknowledgment
  }
}
