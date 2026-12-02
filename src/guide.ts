export type Choice = { id: string; label: string; detail?: string; access?: string; commitment?: string; wide?: boolean }
export type Answer = string | readonly string[] | null
export type Question = {
  section: string
  title: string
  prompt: string
  choices: readonly Choice[]
  optional?: boolean
  multiple?: boolean
  compactGrid?: boolean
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
    prompt: '',
    choices: [
      choice('independent', 'Try tools on my own'), choice('therapy', 'Talk with a therapist'),
      choice('medication', 'Get help with medication questions'), choice('unsure', 'Figure out where to start'),
      choice('benefits', 'Find out what my benefits cover'),
    ],
  },
  goal: {
    section: 'Your goal', title: 'What are you hoping Marvin can help with today?',
    prompt: '',
    choices: [
      choice('resource', 'Try something I can do on my own'),
      choice('talk', 'See what talking with a therapist would involve'),
      choice('benefits', 'See what’s included in my benefit'),
      choice('orientation', 'Help me choose a first step'),
    ],
  },
  concerns: {
    section: 'Your goal', title: 'What’s been on your mind?',
    prompt: 'Select all that apply.', multiple: true, compactGrid: true, exclusive: ['prefer_not'],
    choices: [
      choice('work_stress', 'Work stress'), choice('anxiety', 'Worry or anxiety'),
      choice('low_mood', 'Low mood'), choice('sleep', 'Trouble sleeping'),
      choice('personal_challenges', 'Personal challenges'), choice('other', 'Something else'),
      { ...choice('difficult_experiences', 'Coping with a difficult experience'), wide: true },
      { ...choice('existing_concern', 'An ongoing mental health concern'), wide: true },
      { ...preferNot, wide: true },
    ],
  },
  impact: {
    section: 'Your context', title: 'How have these concerns affected your day-to-day activities?',
    prompt: '', optional: true,
    choices: [choice('little', 'My usual activities are unchanged'), choice('somewhat', 'Some activities take more effort'), choice('substantial', 'I’m having trouble keeping up with usual activities'), unsure],
  },
  therapy_context: {
    section: 'Your context', title: 'Which therapists are you working with?',
    prompt: 'Select all that apply.',
    multiple: true, exclusive: ['none', 'prefer_not'],
    choices: [
      choice('marvin', 'A Marvin therapist'), choice('outside', 'A therapist outside Marvin'),
      choice('current_unsure', 'A therapist I can’t identify here'), choice('none', 'No current therapist'),
      choice('prefer_not', 'I’d rather not say'),
    ],
  },
  medication_context: {
    section: 'Your context', title: 'Who is part of your care today?',
    prompt: 'Select all that apply.',
    multiple: true, exclusive: ['none', 'prefer_not'],
    choices: [
      choice('marvin', 'A Marvin therapist'), choice('outside', 'A therapist outside Marvin'),
      choice('prescriber', 'A clinician who prescribes my medication'),
      choice('current_unsure', 'A therapist I can’t identify here'),
      choice('none', 'None of these'), choice('prefer_not', 'I’d rather not say'),
    ],
  },
  support: {
    section: 'Your context', title: 'What support are you using now?',
    prompt: 'Select all that apply.', optional: true, multiple: true, exclusive: ['none', 'unsure', 'prefer_not'],
    choices: [
      choice('cbt', 'Self-guided CBT tools'), choice('therapy', '1:1 therapy'), choice('medication', 'Mental health medication'), choice('other_support', 'Another kind of support'),
      choice('none', 'No current support'), unsure, preferNot,
    ],
  },
  helpfulness: {
    section: 'Your context', title: 'How is your current support working for you?',
    prompt: '', optional: true,
    choices: [
      choice('meeting', 'It’s meeting my needs'), choice('insufficient', 'It helps, but I still need more support'),
      choice('not_helpful', 'It hasn’t been helpful'), choice('changed', 'My needs have changed'), unsure,
    ],
  },
  medication: {
    section: 'Your goal', title: 'What would you like to do about medication?',
    prompt: '',
    choices: [
      choice('information', 'Just learn how medication management works'),
      choice('current', 'Ask about medication I already take'),
      choice('access', 'Explore access to medication management'),
    ],
  },
  support_need: {
    section: 'Your goal', title: 'What would help you next?',
    prompt: '',
    choices: [
      choice('additional', 'I need more support than self-guided tools alone'),
      choice('compare', 'Compare my support options'),
      choice('resource', 'Try a self-guided resource for now'),
    ],
  },
  motivation: {
    section: 'Your next step', title: 'What appeals to you about self-guided support?',
    prompt: '', optional: true,
    choices: [
      choice('independence', 'I prefer to work independently'),
      choice('readiness', 'I’m not ready to meet with someone yet'),
      choice('time', 'I need something that fits my schedule'),
      choice('cost', 'Cost is a concern'),
      choice('complementary', 'I want something alongside my current care'),
      choice('browsing', 'I’m browsing for now'),
    ],
  },
} satisfies Record<string, Question>

export type IntakeStep = keyof typeof questions
export type CareRelationship = 'marvin' | 'outside' | 'prescriber' | 'current_unsure'
export type AssessmentFinding = 'psychiatric_review' | 'reviewed_no_followup'
export function hasTherapist(support?: readonly string[]) {
  return support?.includes('therapy') ?? false
}
export function hasActiveSupport(support?: readonly string[]) {
  return support?.some((id) => id === 'cbt' || id === 'therapy' || id === 'medication' || id === 'other_support') ?? false
}
