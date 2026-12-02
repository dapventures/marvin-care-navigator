import { feedbackChoices, handoffChoices, pathways, recommendCare, type Feedback, type PathwayId } from './care.js'
import { entryChoices, questions, scenarios, type Choice, type Question, type QuestionId } from './guide.js'

type Step = 'welcome' | QuestionId | 'urgent' | 'options' | 'handoff' | 'complete'
type Visit = { step: Step; answer?: string | null; feedback?: Feedback }

export type FlowState = { history: Visit[]; cursor: number }
export type FlowAction =
  | { type: 'answer'; choice: string }
  | { type: 'feedback'; choice: Feedback }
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

function getChoices(state: FlowState): readonly Choice[] {
  const { step } = currentVisit(state)
  if (step === 'welcome') return entryChoices
  if (step === 'options') {
    const recommendation = getRecommendation(state)
    return recommendation
      ? [recommendation.primary, ...recommendation.alternatives].map((id) => ({ id, label: pathways[id].cta }))
      : []
  }
  if (step === 'handoff') {
    const pathway = getHandoff(state)
    return pathway ? handoffChoices[pathway] : []
  }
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

export function getRecommendation(state: FlowState) {
  const step = currentVisit(state).step
  if (step !== 'options' && step !== 'handoff' && step !== 'complete') return undefined

  const scenario = scenarios.find(({ id }) => id === priorAnswer(state, 'scenario'))
  if (!scenario || scenario.safety === 'urgent' || priorAnswer(state, 'safety') !== 'continue') {
    return undefined
  }

  const intent = priorAnswer(state, 'intent')
  const context = contextFor(intent)
  const preference = priorAnswer(state, 'preference')
  const sample = priorAnswer(state, 'welcome') === 'explore' ? scenario.sample : undefined
  return recommendCare({
    intent: sample?.intent ?? intent,
    context: sample?.context ?? (context && priorAnswer(state, context)),
    preference: sample?.preference ?? preference,
    screening: scenario.screening,
    isSample: Boolean(sample),
  })
}

export function getHandoff(state: FlowState): PathwayId | undefined {
  const recommendation = getRecommendation(state)
  if (!recommendation) return undefined

  const selected = priorAnswer(state, 'options')
  return [recommendation.primary, ...recommendation.alternatives].find((id) => id === selected)
}

export function getHandoffChoice(state: FlowState) {
  const pathway = getHandoff(state)
  return pathway && handoffChoices[pathway].find(({ id }) => id === priorAnswer(state, 'handoff'))
}

function nextStep(state: FlowState, step: Step, choice: Choice | undefined): Step {
  switch (step) {
    case 'welcome':
      return 'scenario'
    case 'scenario':
      return scenarios.find(({ id }) => id === choice?.id)?.safety === 'urgent' ? 'urgent' : 'safety'
    case 'safety':
      return priorAnswer(state, 'welcome') === 'explore' ? 'options' : 'intent'
    case 'intent':
      return contextFor(choice?.id) ?? 'preference'
    case 'preference':
      return 'options'
    case 'options':
      return 'handoff'
    case 'handoff':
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

  const visit = currentVisit(state)
  const { step, answer } = visit
  if (action.type === 'feedback') {
    if (step !== 'options' || !getRecommendation(state) ||
        !feedbackChoices.some(({ id }) => id === action.choice)) return state

    const history = state.history.slice()
    history[state.cursor] = { ...visit, feedback: action.choice }
    return { ...state, history }
  }
  const choice = action.type === 'answer'
    ? getChoices(state).find((option) => option.id === action.choice)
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
      { ...visit, answer: nextAnswer },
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
  return getQuestion(previous.step)?.choices.find((option) => option.id === previous.answer)?.acknowledgment
}
