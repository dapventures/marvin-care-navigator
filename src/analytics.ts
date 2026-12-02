import { type Destination } from './care.js'
import type { Answer, AssessmentStatus, FixtureId } from './guide.js'
import {
  currentVisit, getAssessment, getDestination, getQuestion, getSignals, initialFlow, transition,
  type FlowAction, type FlowState,
} from './onboarding.js'

export const categoryLabels = {
  education: 'Education',
  self_guided_activation: 'Self-guided activation',
  therapy_access: 'Therapy access',
  care_continuity: 'Existing care continuity',
  clinical_review: 'Clinical review',
  referral_inquiry: 'Referral inquiries',
  simulated_scheduling: 'Simulated scheduling',
} as const

type Category = keyof typeof categoryLabels
type Step = ReturnType<typeof currentVisit>['step']
type EventName =
  | 'discovery_started' | 'question_viewed' | 'response_selected' | 'answer_changed'
  | 'optional_skipped' | 'screening_result_viewed' | 'discovery_completed' | 'options_presented'
  | 'option_selected' | 'mock_handoff' | 'relevance_feedback' | 'safety_override'
  | 'reset' | 'demo_fixture_changed' | 'first_interaction' | 'profile_answered' | 'action_deferred'

export type AnalyticsEvent = {
  name: EventName
  at: string
  step: Step
  scope: 'member' | 'demo'
  option?: Answer
  previous?: Answer
  destination?: Destination
  category?: Category
  phase?: 'opened' | 'completed'
  direction?: 'forward' | 'back'
  fixture?: FixtureId
  assessment?: AssessmentStatus
  reReview?: boolean
  readiness?: 'ready' | 'need_info' | 'browsing'
  profileField?: 'barrier' | 'cbtReason'
}

export type RunMetrics = {
  questions: number
  careOptionsMs?: number
  firstInteractionMs?: number
  pathwayActivationMs?: number
}
export type DemoState = {
  flow: FlowState
  sessionId: string
  events: readonly AnalyticsEvent[]
  metrics: Partial<Record<FixtureId, RunMetrics>>
}
export type DemoAction = { action: FlowAction; at: string; nextSessionId?: string }

export function initialDemo(sessionId: string): DemoState {
  return { flow: initialFlow(), sessionId, events: [], metrics: {} }
}

function completionCategory(destination: Destination, action: string): Category {
  if (action === 'ask_therapist_about_access') return 'referral_inquiry'
  switch (destination) {
    case 'cbt': return 'self_guided_activation'
    case 'therapy': return 'simulated_scheduling'
    case 'existing_therapy': return 'care_continuity'
    case 'medication_management': return 'referral_inquiry'
    case 'review':
    case 're_review': return 'clinical_review'
  }
}

function summarizeRun(events: readonly AnalyticsEvent[]): RunMetrics | undefined {
  const start = events.find(({ name }) => name === 'discovery_started')
  if (!start) return undefined
  const first = events.findIndex(({ name }) => name === 'first_interaction')
  const beforeInteraction = first < 0 ? events : events.slice(0, first)
  const questions = new Set(beforeInteraction.filter(({ name }) => name === 'question_viewed').map(({ step }) => step)).size
  const elapsed = (event: AnalyticsEvent | undefined) => event
    ? Math.max(0, Date.parse(event.at) - Date.parse(start.at))
    : undefined
  return {
    questions,
    careOptionsMs: elapsed(events.find(({ name }) => name === 'options_presented')),
    firstInteractionMs: elapsed(events[first]),
    pathwayActivationMs: elapsed(events.find(({ name, phase }) => name === 'mock_handoff' && phase === 'completed')),
  }
}

export function reduceDemo(state: DemoState, { action, at, nextSessionId }: DemoAction): DemoState {
  const flow = transition(state.flow, action)
  if (flow === state.flow) return state

  const step = currentVisit(flow).step
  const prior = currentVisit(state.flow)
  const events: AnalyticsEvent[] = []
  if (action.type === 'fixture' || action.type === 'reset') {
    events.push(action.type === 'fixture'
      ? { name: 'demo_fixture_changed', at, step, scope: 'demo', fixture: flow.fixture }
      : { name: 'reset', at, step, scope: 'demo' })
    if (step === 'urgent') events.push({ name: 'safety_override', at, step, scope: 'demo' })
    return {
      flow, sessionId: nextSessionId ?? state.sessionId, events,
      metrics: step === 'urgent' ? { ...state.metrics, [flow.fixture]: { questions: 0 } } : state.metrics,
    }
  }

  const waitingForInteraction = state.events.some(({ name }) => name === 'discovery_started') &&
    !state.events.some(({ name }) => name === 'first_interaction')

  if (action.type === 'feedback') {
    if (action.choice === prior.feedback) return state
    events.push({ name: 'relevance_feedback', scope: 'member', at, step, option: action.choice })
  } else if (action.type === 'defer') {
    events.push({ name: 'action_deferred', scope: 'member', at, step, readiness: 'browsing' })
    if (waitingForInteraction) events.push({ name: 'first_interaction', scope: 'member', at, step, option: 'defer' })
  } else if (action.type === 'profile') {
    events.push({ name: 'profile_answered', scope: 'member', at, step, option: action.choice, profileField: action.field })
  } else {
    const direction = action.type === 'back' ? 'back' : 'forward'
    const destination = getDestination(flow)
    const report = (name: EventName, extra: Partial<AnalyticsEvent> = {}) => {
      events.push({ name, at, step, scope: 'member', ...extra })
    }

    if (direction === 'forward') {
      const committed = flow.history[state.flow.cursor].answer
      if (prior.step === 'welcome') report('discovery_started', { step: prior.step, option: committed })
      if (getQuestion(state.flow) || prior.step === 'assessment') {
        const changed = prior.answer !== undefined && JSON.stringify(prior.answer) !== JSON.stringify(committed)
        const skippedContext = action.type === 'skip_context' &&
          state.flow.history[state.flow.cursor + 1]?.step !== 'support'
        if (changed) {
          report('answer_changed', { step: prior.step, previous: prior.answer, option: committed })
        }
        if (skippedContext) {
          report('optional_skipped', { step: prior.step, option: 'optional_context' })
        } else if (prior.answer === undefined) {
          report(committed === null ? 'optional_skipped' : 'response_selected', { step: prior.step, option: committed })
        }
      }
      if (prior.step === 'comparison' || prior.step === 'options' || prior.step === 'learn') {
        const educational = prior.step === 'comparison' || committed === 'learn'
        report('option_selected', {
          step: prior.step, option: committed, destination,
          category: educational ? 'education' : undefined,
          readiness: committed === 'learn' ? 'need_info' : committed === 'proceed' ? 'ready' : undefined,
        })
        if (committed !== 'return_priority' && waitingForInteraction) {
          report('first_interaction', { step: prior.step, option: committed, destination })
        }
      }
      if (step === 'options' || step === 'comparison') {
        if (!state.events.some(({ name }) => name === 'discovery_completed')) report('discovery_completed', { destination })
        report('options_presented', { destination, category: step === 'comparison' ? 'education' : undefined })
      }
      if (step === 'handoff' && destination) {
        report('mock_handoff', {
          phase: 'opened', destination, category: destination === 'therapy' ? 'therapy_access' : undefined,
        })
      }
      if (step === 'complete' && destination) {
        const finalAction = getSignals(flow).finalAction
        if (finalAction) report('mock_handoff', {
          phase: 'completed', option: finalAction, destination, category: completionCategory(destination, finalAction),
        })
      }
    }

    if (getQuestion(flow)) report('question_viewed', { direction })
    if (step === 'assessment') {
      const assessment = getAssessment(flow)
      if (assessment) report('screening_result_viewed', {
        scope: 'demo', direction, assessment: assessment.status, reReview: assessment.changed,
      })
    }
  }

  const updatedEvents = [...state.events, ...events]
  const summary = summarizeRun(updatedEvents)
  return {
    ...state, flow, events: updatedEvents,
    metrics: summary ? { ...state.metrics, [flow.fixture]: summary } : state.metrics,
  }
}
