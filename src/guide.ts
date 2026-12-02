export type Choice = { id: string; label: string; detail?: string; access?: string; commitment?: string }
export type Answer = string | readonly string[] | null
export type Question = {
  section: string
  title: string
  prompt: string
  choices: readonly Choice[]
  optional?: boolean
  multiple?: boolean
  exclusive?: readonly string[]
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
      choice('independent', 'Try tools on my own'), choice('therapy', 'Talk with a therapist'),
      choice('medication', 'Get help with medication questions'), choice('unsure', 'Figure out where to start'),
      choice('benefits', 'Find out what my benefits cover'),
    ],
  },
  goal: {
    section: 'Your goal', title: 'What are you hoping Marvin can help with today?',
    prompt: 'Choose what would be most useful right now.',
    choices: [
      choice('resource', 'Try something I can do on my own'),
      choice('talk', 'See what talking with a therapist would involve'),
      choice('benefits', 'See what’s included in my benefit'),
      choice('orientation', 'Help me choose a first step'),
    ],
  },
  goal_detail: {
    section: 'Your goal', title: 'What would help you take a next step?',
    prompt: 'Pick one thing you’d like to see first.', optional: true,
    choices: [
      choice('resource_preview', 'See a self-guided tool'),
      choice('therapy_preview', 'See what happens at a first therapy visit'),
      choice('access_cost', 'Understand access and cost'),
      choice('general', 'Keep the guidance broad'),
    ],
  },
  concerns: {
    section: 'Your goal', title: 'What’s been on your mind?',
    prompt: 'Select all that apply.', multiple: true, exclusive: ['prefer_not'],
    choices: [
      choice('work_stress', 'Stress from work or shifts'), choice('anxiety', 'Worry or anxiety'), choice('low_mood', 'Feeling down or low'),
      choice('sleep', 'Trouble sleeping or resting'), choice('difficult_experiences', 'Coping with a difficult experience'),
      choice('personal_challenges', 'Challenges in my personal life'), choice('existing_concern', 'An ongoing mental health concern'),
      choice('other', 'Something else'), preferNot,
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
  frequency: {
    section: 'Your context', title: 'In the past two weeks, how often have these concerns come up?',
    prompt: 'Choose the closest answer.', optional: true,
    choices: [
      choice('few_days', 'A few days or less'), choice('several_days', 'Several days'),
      choice('most_days', 'Most days'), choice('every_day', 'Every day'), unsure,
    ],
  },
  impact: {
    section: 'Your context', title: 'How have these concerns affected your day-to-day activities?',
    prompt: 'Choose what feels closest to your experience.', optional: true,
    choices: [choice('little', 'My usual activities are unchanged'), choice('somewhat', 'Some activities take more effort'), choice('substantial', 'I’m having trouble keeping up with usual activities'), unsure],
  },
  therapy_context: {
    section: 'Your context', title: 'Are you already working with a therapist?',
    prompt: 'This helps show how you can get to the next step.',
    choices: [
      choice('marvin', 'Yes, a Marvin therapist'), choice('outside', 'Yes, a therapist outside Marvin'),
      choice('current_unsure', 'I have a therapist and I’m not sure'), choice('none', 'No current therapist'),
      choice('prefer_not', 'I’d rather not say'),
    ],
  },
  support: {
    section: 'Your context', title: 'What support are you using now?',
    prompt: 'Select all that apply.', multiple: true, exclusive: ['none', 'unsure', 'prefer_not'],
    choices: [
      choice('cbt', 'Self-guided CBT tools'), choice('therapy', '1:1 therapy'), choice('medication', 'Mental health medication'), choice('other_support', 'Another kind of support'),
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

export const cbtReason: Question = {
  section: 'Your next step', title: 'What makes self-guided support appealing right now?',
  prompt: 'Choose what matters most to you.', optional: true,
  choices: [
    choice('independence', 'I prefer to work independently'),
    choice('readiness', 'I’m not ready to meet with someone yet'),
    choice('time', 'I need something that fits my schedule'),
    choice('cost', 'Cost is a concern'),
    choice('complementary', 'I want something alongside my current care'),
    choice('browsing', 'I’m browsing for now'),
  ],
}

export type IntakeStep = keyof typeof questions
export type AssessmentStatus = 'psychiatric_review' | 'reviewed_no_followup' | 'unknown'
type Fixture = {
  label: string
  urgent?: boolean
  detailedIntake?: boolean
  assessment: AssessmentStatus
  note: string
  answers: Partial<Record<IntakeStep | 'preference', Answer>>
}

export const fixtures = {
  review: {
    label: 'New member · CBT interest and psychiatric review', detailedIntake: true, assessment: 'psychiatric_review',
    note: 'This newly enrolled member has tried self-guided CBT and has no Marvin therapist. The sample clinician reviewed ongoing work stress and anxiety and support the member found insufficient. The record calls for further review to consider whether a psychiatric assessment could clarify next steps.',
    answers: {
      intent: 'independent', goal: 'resource', concerns: ['work_stress', 'anxiety'], duration: 'six_months_plus',
      frequency: 'most_days', impact: 'substantial', support: ['cbt'], helpfulness: 'insufficient',
      medication: 'unsure', preference: 'cbt',
    },
  },
  review_existing: {
    label: 'Existing Marvin therapist · psychiatric review', detailedIntake: true, assessment: 'psychiatric_review',
    note: 'This fictional member has a Marvin therapist and reports ongoing concerns. The sample clinician calls for further review to consider a psychiatric assessment.',
    answers: {
      intent: 'independent', goal: 'resource', concerns: ['work_stress', 'anxiety'], duration: 'six_months_plus',
      frequency: 'most_days', impact: 'substantial', support: ['therapy'], helpfulness: 'insufficient',
      provider: 'marvin', medication: 'unsure', preference: 'cbt',
    },
  },
  independent: {
    label: 'Independent support', assessment: 'reviewed_no_followup',
    note: 'The fictional intake record describes sleep concerns and interest in independent tools.',
    answers: { intent: 'independent', goal: 'resource', concerns: ['sleep'], duration: 'under_month', frequency: 'several_days', impact: 'little', support: ['none'], preference: 'cbt' },
  },
  therapy: {
    label: 'New 1:1 therapy', assessment: 'reviewed_no_followup',
    note: 'The fictional intake record describes personal challenges and interest in speaking with a therapist.',
    answers: { intent: 'therapy', therapy_context: 'none', concerns: ['personal_challenges'], duration: 'one_to_five_months', frequency: 'several_days', impact: 'somewhat', support: ['none'], preference: 'therapy' },
  },
  medication: {
    label: 'Medication access questions', assessment: 'unknown',
    note: 'The fictional member wants to know how to reach a prescriber.',
    answers: { intent: 'medication', therapy_context: 'none', concerns: ['other'], support: ['none'], medication: 'access', preference: 'medication_management' },
  },
  unsure: {
    label: 'Unsure where to start', assessment: 'unknown',
    note: 'The fictional member is exploring options.',
    answers: { intent: 'unsure', goal: 'orientation', concerns: ['prefer_not'], support: ['unsure'], preference: 'compare' },
  },
  urgent: {
    label: 'Urgent support', urgent: true, assessment: 'unknown',
    note: '', answers: {},
  },
} satisfies Record<string, Fixture>

export type FixtureId = keyof typeof fixtures
export function getFixture(id: FixtureId): Fixture { return fixtures[id] }

export function hasTherapist(support?: readonly string[]) {
  return support?.includes('therapy') ?? false
}
export function hasMedication(support?: readonly string[]) {
  return support?.includes('medication') ?? false
}
export function hasActiveSupport(support?: readonly string[]) {
  return support?.some((id) => id === 'cbt' || id === 'therapy' || id === 'medication' || id === 'other_support') ?? false
}
export function hasUnmetSupport(helpfulness?: string | null) {
  return helpfulness === 'insufficient' || helpfulness === 'not_helpful' || helpfulness === 'changed'
}
