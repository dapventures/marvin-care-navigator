import { type Destination } from './care.js'
import type { Answer, AssessmentFinding } from './guide.js'
import { fixtures, getFixture, type FixtureId } from './fixtures.js'
import {
  currentVisit, getDestination, getQuestion, getSignals, initialFlow, transition,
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
  | 'optional_skipped' | 'assessment_started' | 'assessment_submitted' | 'screening_result_viewed' | 'options_presented'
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
  assessment?: AssessmentFinding
  reReview?: boolean
  readiness?: 'ready' | 'need_info' | 'browsing'
}

export type RunMetrics = {
  questions: number
  usefulCareInfoMs?: number
  assessmentCompletedMs?: number
  firstInteractionMs?: number
  pathwayActivationMs?: number
}
export type DemoState = {
  flow: FlowState
  fixture: FixtureId
  sessionId: string
  events: readonly AnalyticsEvent[]
  metrics: Partial<Record<FixtureId, RunMetrics>>
}
export type DemoCommand = Exclude<FlowAction, { type: 'assessment_review_response' }> | { type: 'fixture'; fixture: FixtureId }
export type DemoAction = { action: DemoCommand; at: string; nextSessionId?: string }

export function initialDemo(sessionId: string): DemoState {
  return { flow: initialFlow(), fixture: 'review', sessionId, events: [], metrics: {} }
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
    usefulCareInfoMs: elapsed(events.find(({ name }) => name === 'options_presented')),
    assessmentCompletedMs: elapsed(events.find(({ name }) => name === 'assessment_submitted')),
    firstInteractionMs: elapsed(events[first]),
    pathwayActivationMs: elapsed(events.find(({ name, phase }) => name === 'mock_handoff' && phase === 'completed')),
  }
}

export function reduceDemo(state: DemoState, { action, at, nextSessionId }: DemoAction): DemoState {
  if (action.type === 'fixture' && !Object.hasOwn(fixtures, action.fixture)) return state
  const fixture = action.type === 'fixture' ? action.fixture : state.fixture
  const scenario = getFixture(fixture)
  const flow = action.type === 'fixture' ? initialFlow(scenario.urgent)
    : action.type === 'answer' && action.choice === 'check_assessment'
      ? transition(state.flow, { type: 'assessment_review_response', finding: scenario.finding })
      : transition(state.flow, action)
  if (flow === state.flow) return state

  const step = currentVisit(flow).step
  const prior = currentVisit(state.flow)
  const events: AnalyticsEvent[] = []
  if (action.type === 'fixture' || action.type === 'reset') {
    events.push(action.type === 'fixture'
      ? { name: 'demo_fixture_changed', at, step, scope: 'demo', fixture }
      : { name: 'reset', at, step, scope: 'demo' })
    if (step === 'urgent') events.push({ name: 'safety_override', at, step, scope: 'demo' })
    return {
      flow, fixture, sessionId: nextSessionId ?? state.sessionId, events,
      metrics: step === 'urgent' ? { ...state.metrics, [fixture]: { questions: 0 } } : state.metrics,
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
    events.push({ name: 'profile_answered', scope: 'member', at, step, option: action.choice })
  } else {
    const direction = action.type === 'back' ? 'back' : 'forward'
    const destination = getDestination(flow)
    const report = (name: EventName, extra: Partial<AnalyticsEvent> = {}) => {
      events.push({ name, at, step, scope: 'member', ...extra })
    }

    if (direction === 'forward') {
      const committed = flow.history[state.flow.cursor].answer
      if (prior.step === 'welcome') report('discovery_started', { step: prior.step, option: committed })
      if (getQuestion(state.flow)) {
        if (prior.answer === undefined) {
          report(committed === null ? 'optional_skipped' : 'response_selected', { step: prior.step, option: committed })
        } else if (JSON.stringify(prior.answer) !== JSON.stringify(committed)) {
          report('answer_changed', { step: prior.step, previous: prior.answer, option: committed })
        }
      }
      if (state.flow.assessment.status === 'not_started' && flow.assessment.status === 'in_progress') {
        report('assessment_started', { scope: 'demo' })
      }
      if (state.flow.assessment.status === 'in_progress' && flow.assessment.status === 'pending') {
        report('assessment_submitted', { scope: 'demo' })
      }
      if (prior.step === 'comparison' || prior.step === 'options' || prior.step === 'learn') {
        const educational = prior.step === 'comparison' || committed === 'learn' || committed === 'compare'
        report('option_selected', {
          step: prior.step, option: committed, destination,
          category: educational ? 'education' : undefined,
          readiness: committed === 'learn' ? 'need_info' : committed === 'proceed' ? 'ready' : undefined,
        })
        if (waitingForInteraction) {
          report('first_interaction', { step: prior.step, option: committed, destination })
        }
      }
      if (step === 'options' || step === 'comparison') {
        report('options_presented', { destination })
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
    const { assessment } = flow
    if (step === 'assessment_result' &&
        (assessment.status === 'result_available' || assessment.status === 're_review_needed')) {
      report('screening_result_viewed', {
        scope: 'demo', direction, assessment: assessment.finding, reReview: assessment.status === 're_review_needed',
      })
    }
  }

  const updatedEvents = [...state.events, ...events]
  const summary = summarizeRun(updatedEvents)
  return {
    ...state, flow, events: updatedEvents,
    metrics: summary ? { ...state.metrics, [fixture]: summary } : state.metrics,
  }
}
