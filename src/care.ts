import type { Choice } from './guide.js'

export const feedbackChoices = [
  { id: 'yes', label: 'Yes' },
  { id: 'somewhat', label: 'Somewhat' },
  { id: 'not-quite', label: 'Not quite' },
] as const

export type Feedback = typeof feedbackChoices[number]['id']

type Pathway = {
  name: string
  title: string
  cta: string
  alternative: string
  handoffTitle: string
  handoffIntro: string
  handoffDetails: readonly string[]
}

export const pathways = {
  cbt: {
    name: 'Self-guided CBT',
    title: 'Start with a short CBT exercise.',
    cta: 'Preview a CBT exercise',
    alternative: 'Try a brief, self-paced activity from the sample resource library.',
    handoffTitle: 'A different way to look at a hard moment',
    handoffIntro: 'Here’s a sample from the self-guided resource library. This cognitive behavioral therapy (CBT) activity shows how to notice a thought and consider another way to frame it.',
    handoffDetails: [
      'Example situation: A demanding shift ends with a task left unfinished.',
      'First thought: “I didn’t do enough.”',
      'Another perspective: “I handled what I could today. I can ask for help with what’s left.”',
    ],
  },
  therapy: {
    name: 'Human therapy',
    title: 'Start with a conversation.',
    cta: 'Preview therapy scheduling',
    alternative: 'See how a first conversation with a therapist might begin.',
    handoffTitle: 'Preview a first therapy appointment',
    handoffIntro: 'In a scheduling flow, you could review a care match and choose a time for a first conversation. These times are fictional.',
    handoffDetails: [],
  },
  review: {
    name: 'Clinical review',
    title: 'Start with a clinician review.',
    cta: 'Preview clinical review',
    alternative: 'See how a clinician could help make sense of a fictional screening result.',
    handoffTitle: 'What a clinical review could look like',
    handoffIntro: 'A qualified clinician would review the fictional screening result and discuss which kinds of support might fit.',
    handoffDetails: [
      'A clinician could explain what the result means and hear what the member wants from support.',
      'The member could ask about self-guided tools and human care before deciding what to do next.',
    ],
  },
  benefits: {
    name: 'Benefits check',
    title: 'Check access and cost.',
    cta: 'Preview a benefits check',
    alternative: 'See what you could ask about access or cost before choosing a next step.',
    handoffTitle: 'Preview a benefits check',
    handoffIntro: 'Here’s what a benefits check could help you clarify before you choose support.',
    handoffDetails: [
      'Which services would be available through my sponsoring organization?',
      'Would there be a cost for a first therapy appointment?',
    ],
  },
} satisfies Record<string, Pathway>

export type PathwayId = keyof typeof pathways
type PrimaryPathway = Exclude<PathwayId, 'benefits'>

const previewDone = [{ id: 'finish', label: 'Finish preview' }]
export const handoffChoices: Record<PathwayId, readonly Choice[]> = {
  cbt: previewDone,
  therapy: [
    { id: 'midweek', label: 'Wednesday at 4:30 p.m.' },
    { id: 'saturday', label: 'Saturday at 10:00 a.m.' },
  ],
  review: previewDone,
  benefits: previewDone,
}

const topics: Record<string, string> = {
  work: 'managing stress at work',
  decompress: 'unwinding after a shift',
  'in-the-moment': 'getting through stressful moments on a shift',
  'work-boundaries': 'finding some separation between work and home',
  recovery: 'making more room for rest',
  'wind-down': 'winding down before sleep',
  rotation: 'finding a routine around rotating shifts',
  recharge: 'feeling rested on days off',
  benefits: 'understanding what support is available',
  included: 'finding out which kinds of support are included',
  'getting-started': 'understanding what a first step looks like',
  'benefit-details': 'getting clarity on access or cost',
  professional: 'talking with a professional',
  experience: 'finding someone who understands healthcare work',
  schedule: 'finding a time that fits around shifts',
  expectations: 'knowing what a first conversation involves',
}

export type Recommendation = {
  primary: PrimaryPathway
  alternatives: readonly PathwayId[]
  acknowledgment: string
  reason: string
}

export function recommendCare({ intent, context, preference, screening, isSample }: {
  intent: string | null | undefined
  context: string | null | undefined
  preference: string | null | undefined
  screening: 'clinical-review' | undefined
  isSample: boolean
}): Recommendation {
  const topic = topics[context ?? ''] ?? topics[intent ?? '']
  const contextLine = topic ? `${isSample ? 'This story focuses on' : 'You mentioned'} ${topic}. ` : ''
  let acknowledgment = 'You can get a feel for the options before choosing.'
  if (preference === 'self-guided') {
    acknowledgment = isSample ? 'This member wants to start at their own pace.' : 'You’d like to start at your own pace.'
  }
  if (preference === 'human') {
    acknowledgment = isSample ? 'This member wants to start with a conversation.' : 'You’d like to start with a conversation.'
  }

  if (screening === 'clinical-review') {
    return {
      primary: 'review',
      alternatives: ['cbt', 'therapy'],
      acknowledgment,
      reason: `${contextLine}The result from this story’s fictional approved screening flags clinical review. A qualified clinician could discuss what it means and help you weigh options, including self-guided CBT.`,
    }
  }

  if (preference === 'human' || (preference !== 'self-guided' && intent === 'professional')) {
    return {
      primary: 'therapy',
      alternatives: ['cbt', 'benefits'],
      acknowledgment,
      reason: `${contextLine}A first conversation gives you space to talk through what matters to you and see what working with a therapist could be like.`,
    }
  }

  return {
    primary: 'cbt',
    alternatives: ['therapy', 'benefits'],
    acknowledgment,
    reason: `${contextLine}A short, self-paced CBT exercise lets you try a first step on your own time.`,
  }
}
