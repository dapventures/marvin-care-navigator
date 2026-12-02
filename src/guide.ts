export type Choice = { id: string; label: string; detail?: string }
export type Answer = string | readonly string[] | null
export type Question = {
  section: string
  title: string
  prompt: string
  choices: readonly Choice[]
  optional?: boolean
  multiple?: boolean
}

export const entryChoices = [
  { id: 'guided', label: 'Start with Marvin' },
  { id: 'explore', label: 'Compare support options' },
] as const

const choice = (id: string, label: string): Choice => ({ id, label })
const unsure = choice('unsure', 'I’m unsure')
const preferNot = choice('prefer_not', 'Prefer not to answer')

export const questions = {
  intent: {
    section: 'Your goal', title: 'What would you like help with today?',
    prompt: 'Choose what brought you here.',
    choices: [
      choice('independent', 'Independent tools'), choice('therapy', '1:1 therapy'),
      choice('medication', 'Medication questions'), choice('unsure', 'I’m unsure where to start'),
      choice('benefits', 'Exploring my benefits'),
    ],
  },
  concerns: {
    section: 'Your goal', title: 'What’s been on your mind?',
    prompt: 'Select all that apply.', multiple: true,
    choices: [
      choice('work_stress', 'Work stress'), choice('anxiety', 'Anxiety'), choice('low_mood', 'Low mood'),
      choice('sleep', 'Sleep'), choice('difficult_experiences', 'Difficult experiences'),
      choice('personal_challenges', 'Personal challenges'), choice('existing_concern', 'An existing mental health concern'),
      choice('other', 'Other'), preferNot,
    ],
  },
  duration: {
    section: 'Your context', title: 'How long have these concerns been on your mind?',
    prompt: 'Choose the closest answer.', optional: true,
    choices: [
      choice('under_month', 'Less than a month'), choice('one_to_five_months', 'One to five months'),
      choice('six_months_plus', 'Six months or longer'), unsure,
    ],
  },
  impact: {
    section: 'Your context', title: 'How much have these concerns affected your daily life?',
    prompt: 'Choose what feels closest to your experience.', optional: true,
    choices: [choice('little', 'A little or not at all'), choice('somewhat', 'Somewhat'), choice('substantial', 'Often or substantially'), unsure],
  },
  support: {
    section: 'Your context', title: 'Are you receiving mental health support now?',
    prompt: 'This helps identify which access steps might apply to you.',
    choices: [
      choice('therapy', 'Seeing a therapist'), choice('medication', 'Taking mental health medication'),
      choice('both', 'Both therapy and medication'), choice('other_support', 'Another kind of support'),
      choice('none', 'No current support'), unsure, preferNot,
    ],
  },
  helpfulness: {
    section: 'Your context', title: 'How is your current support working for you?',
    prompt: 'Think about the support you’re receiving now.',
    choices: [
      choice('meeting', 'It’s meeting my needs'), choice('insufficient', 'It helps, but I still need more support'),
      choice('not_helpful', 'It hasn’t been helpful'), choice('changed', 'My needs have changed'), unsure,
    ],
  },
  provider: {
    section: 'Your context', title: 'Who provides your therapy?',
    prompt: 'This helps us show how you could follow up.',
    choices: [choice('marvin', 'My Marvin therapist'), choice('outside', 'A therapist outside Marvin'), unsure],
  },
  medication: {
    section: 'Your context', title: 'Is there anything you’d like help with around medication?',
    prompt: 'Choose the question you’d most like to explore.',
    choices: [
      choice('discuss', 'Discuss whether medication might be an option'),
      choice('current', 'Ask about medication I’m already taking'),
      choice('access', 'Find out how to reach a prescriber'), unsure, choice('none', 'Nothing right now'),
    ],
  },
} satisfies Record<string, Question>

export type IntakeStep = keyof typeof questions
export type AssessmentStatus = 'psychiatric_review' | 'reviewed_no_followup' | 'unknown'
type Fixture = {
  label: string
  urgent?: boolean
  assessment: AssessmentStatus
  note: string
  answers: Partial<Record<IntakeStep | 'preference' | 'readiness', Answer>>
}

export const fixtures = {
  review: {
    label: 'CBT interest with psychiatric review', assessment: 'psychiatric_review',
    note: 'The fictional clinician reviewed ongoing work stress and anxiety, daily-life impact, and support that helps but is insufficient. The reviewer suggests further review to consider whether a psychiatric assessment could clarify the next step.',
    answers: {
      intent: 'independent', concerns: ['work_stress', 'anxiety'], duration: 'six_months_plus',
      impact: 'substantial', support: 'therapy', helpfulness: 'insufficient', provider: 'marvin',
      medication: 'unsure', preference: 'cbt', readiness: 'ready',
    },
  },
  independent: {
    label: 'Independent support', assessment: 'reviewed_no_followup',
    note: 'The fictional intake record describes sleep concerns and interest in independent tools.',
    answers: { intent: 'independent', concerns: ['sleep'], duration: 'under_month', impact: 'little', support: 'none', preference: 'cbt', readiness: 'ready' },
  },
  therapy: {
    label: 'New 1:1 therapy', assessment: 'reviewed_no_followup',
    note: 'The fictional intake record describes personal challenges and interest in speaking with a therapist.',
    answers: { intent: 'therapy', concerns: ['personal_challenges'], duration: 'one_to_five_months', impact: 'somewhat', support: 'none', preference: 'therapy', readiness: 'ready' },
  },
  medication: {
    label: 'Medication access questions', assessment: 'unknown',
    note: 'The fictional member wants to know how to reach a prescriber.',
    answers: { intent: 'medication', concerns: ['other'], support: 'none', medication: 'access', preference: 'medication_management', readiness: 'ready' },
  },
  unsure: {
    label: 'Unsure where to start', assessment: 'unknown',
    note: 'The fictional member is exploring options.',
    answers: { intent: 'unsure', concerns: ['prefer_not'], support: 'unsure', preference: 'compare', readiness: 'browsing' },
  },
  urgent: {
    label: 'Urgent support', urgent: true, assessment: 'unknown',
    note: '', answers: {},
  },
} satisfies Record<string, Fixture>

export type FixtureId = keyof typeof fixtures
export function getFixture(id: FixtureId): Fixture { return fixtures[id] }

export function hasTherapist(support?: string | null) {
  return support === 'therapy' || support === 'both'
}
export function hasMedication(support?: string | null) {
  return support === 'medication' || support === 'both'
}
export function hasUnmetSupport(helpfulness?: string | null) {
  return helpfulness === 'insufficient' || helpfulness === 'not_helpful' || helpfulness === 'changed'
}
