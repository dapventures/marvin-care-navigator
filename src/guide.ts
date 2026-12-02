export type Choice = {
  id: string
  label: string
  detail?: string
  acknowledgment?: string
}

export type Question = {
  section: string
  title: string
  prompt: string
  choices: readonly Choice[]
  optional?: boolean
}

export const entryChoices = [
  { id: 'guided', label: 'Start with Marvin' },
  { id: 'explore', label: 'Compare support options' },
] as const satisfies readonly Choice[]

type Fixture = {
  label: string
  safety: 'standard' | 'urgent'
  screening: 'no_review_flag' | 'psychiatric_review' | null
  initialInterest?: 'cbt'
}

export const fixtures: Record<'standard' | 'review' | 'urgent', Fixture> = {
  standard: { label: 'Standard journey', safety: 'standard', screening: 'no_review_flag' },
  review: {
    label: 'CBT interest with psychiatric review',
    safety: 'standard',
    screening: 'psychiatric_review',
    initialInterest: 'cbt',
  },
  urgent: { label: 'Urgent support', safety: 'urgent', screening: null },
}

export type FixtureId = keyof typeof fixtures

export const questions = {
  intent: {
    section: 'Your goal',
    title: 'What brings you here today?',
    prompt: 'Pick what you’d like to do first.',
    choices: [
      { id: 'find_support', label: 'Find support for something on my mind' },
      { id: 'learn_options', label: 'Understand my support options' },
      { id: 'take_step', label: 'Take a next step toward care' },
      { id: 'unsure', label: 'I’m not sure yet', acknowledgment: 'We can take a look together.' },
    ],
  },
  context: {
    section: 'Your goal',
    title: 'What would you like Marvin to keep in mind?',
    prompt: 'This helps me frame the options around what matters to you.',
    optional: true,
    choices: [
      { id: 'work', label: 'Stress at work', acknowledgment: 'You’d like support with stress at work.' },
      { id: 'recovery', label: 'Sleep or recovery', acknowledgment: 'You’d like support with sleep or recovery.' },
      { id: 'talk_through', label: 'Something I’d like to talk through', acknowledgment: 'You’d like space to talk something through.' },
      { id: 'ongoing_therapy', label: 'I’m already working with a therapist', acknowledgment: 'You’re already working with a therapist.' },
      { id: 'general', label: 'I’d prefer to keep it general' },
    ],
  },
  screening: {
    section: 'Your options',
    title: 'Review a screening result',
    prompt: 'Open a sample result to see how clinical information can guide a next step.',
    choices: [{ id: 'load', label: 'Load fictional screening result' }],
  },
  readiness: {
    section: 'Your next step',
    title: 'What feels manageable right now?',
    prompt: 'You can keep exploring or take a step whenever you’re ready.',
    choices: [
      { id: 'ready', label: 'I’m ready to take a next step' },
      { id: 'need_info', label: 'I need a little more information' },
      { id: 'browsing', label: 'I’m just looking for now' },
    ],
  },
  barrier: {
    section: 'Your next step',
    title: 'What would make a next step easier?',
    prompt: 'Pick the one thing you’d most like help with.',
    optional: true,
    choices: [
      { id: 'time', label: 'Finding a time that works' },
      { id: 'access_cost', label: 'Understanding access or cost' },
      { id: 'privacy', label: 'Knowing how my information is used' },
      { id: 'first_step', label: 'Knowing what happens first' },
      { id: 'none', label: 'Nothing right now' },
    ],
  },
} satisfies Record<string, Question>

export const intentNotes: Record<string, string> = {
  find_support: 'We can look at options with what’s on your mind in view.',
  learn_options: 'We can start by making the options clearer.',
  take_step: 'We can look at what taking a next step would involve.',
  unsure: 'We can take a look together.',
}
