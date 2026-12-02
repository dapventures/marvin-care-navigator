import { changeAccount, initialAccount, type AccountSession, type AccountVisit } from './account.js'
import { type Destination } from './care.js'
import type { Answer, AssessmentFinding } from './guide.js'
import { fixtures, getFixture, type FixtureId } from './fixtures.js'
import {
  currentVisit, getDestination, getQuestion, getSignals, transition,
  type FlowAction,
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
type Step = ReturnType<typeof currentVisit>['step'] | 'member_home'
type EventName =
  | 'discovery_started' | 'question_viewed' | 'response_selected' | 'answer_changed'
  | 'optional_skipped' | 'assessment_started' | 'assessment_submitted' | 'screening_result_viewed' | 'options_presented'
  | 'option_selected' | 'mock_handoff' | 'relevance_feedback' | 'safety_override'
  | 'discovery_entered' | 'journey_exited' | 'journey_resumed' | 'journey_restarted' | 'pathway_activated' | 'demo_fixture_changed' | 'first_interaction' | 'profile_answered' | 'action_deferred'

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
  saved?: boolean
}

export type RunMetrics = {
  questions: number
  usefulCareInfoMs?: number
  assessmentCompletedMs?: number
  firstInteractionMs?: number
  pathwayActivationMs?: number
}
export type DemoState = AccountSession & {
  accounts: Partial<Record<FixtureId, { account: AccountSession; events: readonly AnalyticsEvent[] }>>
  fixture: FixtureId
  sessionId: string
  events: readonly AnalyticsEvent[]
  metrics: Partial<Record<FixtureId, RunMetrics>>
}
export type DemoCommand = Exclude<FlowAction, { type: 'assessment_review_response' | 'reset' }>
  | { type: 'fixture'; fixture: FixtureId }
  | { type: 'account'; visit: AccountVisit }
export type DemoAction = { action: DemoCommand; at: string; nextSessionId?: string }

function accountForFixture(fixture: FixtureId) {
  const { entry, recordedRelationships, urgent, reviewBeforeCbt } = getFixture(fixture)
  return initialAccount(entry, recordedRelationships, urgent, reviewBeforeCbt)
}

export function initialDemo(sessionId: string): DemoState {
  return { ...accountForFixture('review'), fixture: 'review', sessionId, events: [], metrics: {}, accounts: {} }
}

function completionCategory(destination: Destination, action: string): Category {
  if (action === 'ask_current_prescriber') return 'care_continuity'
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
  const start = events.find(({ name }) => name === 'discovery_started' || name === 'journey_resumed')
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
    pathwayActivationMs: elapsed(events.find(({ name }) => name === 'pathway_activated')),
  }
}

export function reduceDemo(state: DemoState, { action, at, nextSessionId }: DemoAction): DemoState {
  if (action.type === 'fixture') {
    if (!Object.hasOwn(fixtures, action.fixture) || action.fixture === state.fixture) return state
    const fixture = action.fixture
    const { kind, surface, saved, flow: previousFlow } = state
    const accounts = {
      ...state.accounts,
      [state.fixture]: {
        account: changeAccount({ kind, surface, saved, flow: previousFlow }, 'save_exit'),
        events: state.events,
      },
    }
    const stored = accounts[fixture]
    const account = stored?.account ?? accountForFixture(fixture)
    const step = account.surface === 'home' ? 'member_home' : currentVisit(account.flow).step
    const events: AnalyticsEvent[] = [...(stored?.events ?? []), { name: 'demo_fixture_changed', at, step, scope: 'demo', fixture }]
    if (step === 'urgent') events.push({ name: 'safety_override', at, step, scope: 'demo' })
    return {
      ...state, ...account, fixture, accounts, sessionId: nextSessionId ?? state.sessionId, events,
      metrics: step === 'urgent' ? { ...state.metrics, [fixture]: { questions: 0 } } : state.metrics,
    }
  }

  if (action.type === 'account') {
    const account = changeAccount(state, action.visit)
    if (account === state) return state
    const step = account.surface === 'home' ? 'member_home' : currentVisit(account.flow).step
    const names = {
      enter_discovery: 'discovery_entered', save_exit: 'journey_exited', resume: 'journey_resumed', restart: 'journey_restarted',
    } as const
    const events: AnalyticsEvent[] = [
      ...state.events,
      { name: names[action.visit], at, step, scope: 'member', saved: action.visit === 'save_exit' ? account.saved : undefined },
    ]
    if (action.visit === 'resume' && getQuestion(account.flow)) events.push({ name: 'question_viewed', at, step, scope: 'member' })
    return { ...state, ...account, events }
  }

  if (state.surface === 'home') return state
  const fixture = state.fixture
  const scenario = getFixture(fixture)
  const flow = action.type === 'answer' && action.choice === 'check_assessment'
    ? transition(state.flow, { type: 'assessment_review_response', finding: scenario.finding })
    : transition(state.flow, action)
  if (flow === state.flow) return state

  const step = currentVisit(flow).step
  const prior = currentVisit(state.flow)
  const events: AnalyticsEvent[] = []
  let runStart = 0
  for (let index = state.events.length - 1; index >= 0; index--) {
    if (state.events[index].name === 'journey_restarted') {
      runStart = index + 1
      break
    }
  }
  const runEvents = state.events.slice(runStart)
  const waitingForInteraction = runEvents.some(({ name }) => name === 'discovery_started' || name === 'journey_resumed') &&
    !runEvents.some(({ name }) => name === 'first_interaction')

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
      if (prior.step === 'welcome' && !runEvents.some(({ name }) => name === 'discovery_started')) report('discovery_started', { step: prior.step, option: committed })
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
        if (finalAction && prior.answer !== finalAction) {
          report('mock_handoff', {
            phase: 'completed', option: finalAction, destination, category: completionCategory(destination, finalAction),
          })
          report('pathway_activated', { option: finalAction, destination })
        }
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
  const summary = summarizeRun([...runEvents, ...events])
  return {
    ...state, flow, events: updatedEvents,
    metrics: summary ? { ...state.metrics, [fixture]: summary } : state.metrics,
  }
}
