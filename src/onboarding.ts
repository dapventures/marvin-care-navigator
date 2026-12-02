import { entryChoices, questions, type Choice, type Question, type QuestionId } from './guide.js'

type Step = 'welcome' | QuestionId | 'urgent' | 'complete'
type Visit = { step: Step; answer?: string | null }

export type FlowState = { history: Visit[]; cursor: number }
export type FlowAction =
  | { type: 'answer'; choice: string }
  | { type: 'skip' }
  | { type: 'back' }
  | { type: 'reset' }

export function initialFlow(): FlowState {
  return { history: [{ step: 'welcome' }], cursor: 0 }
}

export function currentVisit(state: FlowState) {
  return state.history[state.cursor]
}

function priorAnswer(state: FlowState, step: Step) {
  return state.history.slice(0, state.cursor).find((visit) => visit.step === step)?.answer
}

export function getQuestion(step: Step): Question | undefined {
  return Object.hasOwn(questions, step) ? questions[step as QuestionId] : undefined
}

function getChoices(step: Step): readonly Choice[] {
  if (step === 'welcome') return entryChoices
  return getQuestion(step)?.choices ?? []
}

function contextFor(intent: string | null | undefined): QuestionId | undefined {
  switch (intent) {
    case 'work':
    case 'recovery':
    case 'benefits':
    case 'professional':
      return intent
  }
}

function nextStep(state: FlowState, step: Step, choice: Choice | undefined): Step {
  switch (step) {
    case 'welcome':
      return 'scenario'
    case 'scenario':
      return choice?.urgent ? 'urgent' : 'safety'
    case 'safety':
      return priorAnswer(state, 'welcome') === 'explore' ? 'complete' : 'intent'
    case 'intent':
      return contextFor(choice?.id) ?? 'preference'
    case 'preference':
      return 'complete'
    case 'work':
    case 'recovery':
    case 'benefits':
    case 'professional':
      return 'preference'
    case 'urgent':
    case 'complete':
      return step
  }
}

export function transition(state: FlowState, action: FlowAction): FlowState {
  if (action.type === 'reset') return initialFlow()
  if (action.type === 'back') {
    return state.cursor > 0 ? { ...state, cursor: state.cursor - 1 } : state
  }

  const { step, answer } = currentVisit(state)
  const choice = action.type === 'answer'
    ? getChoices(step).find((option) => option.id === action.choice)
    : undefined
  const canSkip = getQuestion(step)?.optional
  if (!choice && !(action.type === 'skip' && canSkip)) return state

  const nextAnswer = choice?.id ?? null
  const cursor = state.cursor + 1
  if (answer === nextAnswer && state.history[cursor]) return { ...state, cursor }

  return {
    cursor,
    history: [
      ...state.history.slice(0, state.cursor),
      { step, answer: nextAnswer },
      { step: nextStep(state, step, choice) },
    ],
  }
}

export function getProgress(state: FlowState) {
  const direct = priorAnswer(state, 'welcome') === 'explore'
  const intent = priorAnswer(state, 'intent')
  return {
    step: state.cursor,
    total: direct || currentVisit(state).step === 'urgent' ? 2 : intent === 'unsure' ? 4 : 5,
    estimated: !direct && !intent && state.cursor <= 3 && currentVisit(state).step !== 'urgent',
  }
}

export function getAcknowledgment(state: FlowState) {
  const previous = state.history[state.cursor - 1]
  if (!previous) return undefined
  if (previous.answer === null) return 'We can keep it broad for now.'
  return getChoices(previous.step).find((option) => option.id === previous.answer)?.acknowledgment
}
