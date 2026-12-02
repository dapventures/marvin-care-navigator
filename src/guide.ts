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
  { id: 'explore', label: 'Explore a sample journey' },
] as const

type Scenario = Choice & {
  safety: 'standard' | 'urgent'
  screening?: 'clinical-review'
  sample?: { intent: string; context: string; preference: string }
}

export const scenarios: readonly Scenario[] = [
  {
    id: 'nurse',
    label: 'Sam · ICU nurse',
    detail: 'Looking for ways to leave a demanding shift behind.',
    safety: 'standard',
    sample: { intent: 'work', context: 'decompress', preference: 'self-guided' },
  },
  {
    id: 'resident',
    label: 'Alex · Medical resident',
    detail: 'Curious about talking with someone who understands changing schedules.',
    safety: 'standard',
    sample: { intent: 'professional', context: 'schedule', preference: 'human' },
  },
  {
    id: 'review',
    label: 'Riley · Respiratory therapist',
    detail: 'Prefers self-guided CBT. A preset fictional screening result flags clinical review.',
    safety: 'standard',
    screening: 'clinical-review',
    sample: { intent: 'recovery', context: 'rotation', preference: 'self-guided' },
  },
  {
    id: 'urgent',
    label: 'Jordan · Emergency nurse',
    detail: 'Sample scenario with a fictional urgent-support flag.',
    safety: 'urgent',
  },
]

export const questions = {
  scenario: {
    section: 'Fictional scenario',
    title: 'Whose story should we follow?',
    prompt: 'Pick a fictional member. Use their story as you make choices along the way.',
    choices: scenarios,
  },
  safety: {
    section: 'Fictional safety gate',
    title: 'Ready to continue with this story?',
    prompt: 'This demo uses a preset safety status for each scenario. You can continue with this fictional story.',
    choices: [{ id: 'continue', label: 'Continue with this fictional scenario' }],
  },
  intent: {
    section: 'Starting point',
    title: 'What would you like to start with?',
    prompt: 'Pick the starting point that makes the most sense for this story.',
    choices: [
      { id: 'work', label: 'Managing work stress' },
      { id: 'recovery', label: 'Sleep and recovery' },
      { id: 'benefits', label: 'Explore my benefits' },
      { id: 'professional', label: 'Talk with a professional' },
      { id: 'unsure', label: 'I’m not sure yet', acknowledgment: 'It’s okay to be unsure. We can start with how you’d like to explore.' },
    ],
  },
  work: {
    section: 'Work stress',
    title: 'What would make a shift feel easier?',
    prompt: 'Shifts can take a lot out of you. Let’s narrow down what would help in this story.',
    optional: true,
    choices: [
      { id: 'decompress', label: 'Unwind after a shift', acknowledgment: 'Let’s keep that after-shift window in mind.' },
      { id: 'in-the-moment', label: 'Manage stress during a shift', acknowledgment: 'Let’s keep the pace of a busy shift in mind.' },
      { id: 'work-boundaries', label: 'Find some separation from work', acknowledgment: 'Let’s keep that space between work and home in mind.' },
    ],
  },
  recovery: {
    section: 'Sleep and recovery',
    title: 'What gets in the way of recovery?',
    prompt: 'Rest can be tricky when your schedule changes. Pick what stands out in this story.',
    optional: true,
    choices: [
      { id: 'wind-down', label: 'Winding down before sleep', acknowledgment: 'Let’s keep that transition to rest in mind.' },
      { id: 'rotation', label: 'Finding a routine around rotating shifts', acknowledgment: 'Let’s keep those changing hours in mind.' },
      { id: 'recharge', label: 'Feeling rested on days off', acknowledgment: 'Let’s keep time away from work in mind.' },
    ],
  },
  benefits: {
    section: 'Benefits',
    title: 'What would you like to understand first?',
    prompt: 'In this demo, support can mean self-guided tools or speaking with a therapist. Pick what you’d like to learn about first.',
    optional: true,
    choices: [
      { id: 'included', label: 'What kinds of support are included', acknowledgment: 'We can keep the focus on understanding what’s available.' },
      { id: 'getting-started', label: 'How to get started', acknowledgment: 'We can keep the focus on what a first step might look like.' },
      { id: 'benefit-details', label: 'What I’d want to check about access or cost', acknowledgment: 'Questions about access and cost can help frame a first step.' },
    ],
  },
  professional: {
    section: 'Professional support',
    title: 'What matters most in a first conversation?',
    prompt: 'You can start by thinking about what would make it easier to talk with someone.',
    optional: true,
    choices: [
      { id: 'experience', label: 'Someone who understands healthcare work', acknowledgment: 'Let’s keep experience with healthcare work in mind.' },
      { id: 'schedule', label: 'A time that fits around shifts', acknowledgment: 'Let’s keep scheduling flexibility in mind.' },
      { id: 'expectations', label: 'Knowing what a first conversation is like', acknowledgment: 'Let’s leave room to learn what a first conversation involves.' },
    ],
  },
  preference: {
    section: 'Support preference',
    title: 'How would you like to explore support?',
    prompt: 'Choose the approach that feels most comfortable in this story.',
    choices: [
      { id: 'self-guided', label: 'Try something on my own', acknowledgment: 'You’d like to start at your own pace.' },
      { id: 'human', label: 'Speak with a clinician', acknowledgment: 'You’d like to start with a conversation.' },
      { id: 'compare', label: 'Compare a few options', acknowledgment: 'You’d like to see what’s available before choosing.' },
      { id: 'undecided', label: 'I’m not sure yet', acknowledgment: 'You can take time to decide what feels right.' },
    ],
  },
} satisfies Record<string, Question>

export type QuestionId = keyof typeof questions
