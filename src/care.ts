import type { Choice, Question } from './guide.js'

export const feedbackChoices = [
  { id: 'yes', label: 'Yes' },
  { id: 'somewhat', label: 'Somewhat' },
  { id: 'not_quite', label: 'Not quite' },
] as const

export type Feedback = typeof feedbackChoices[number]['id']

export const pathways = {
  cbt: {
    name: 'Self-guided CBT',
    title: 'Explore self-guided CBT',
    description: 'Explore a self-guided resource based on cognitive behavioral therapy (CBT).',
    cta: 'Preview a CBT resource',
    handoffTitle: 'Open a sample CBT resource',
    handoffIntro: 'This is where a self-guided CBT resource would open in a member experience.',
  },
  therapy: {
    name: '1:1 therapy',
    title: 'Explore 1:1 therapy',
    description: 'Meet individually with a therapist to talk about what brings you here and discuss your goals.',
    cta: 'Preview therapy scheduling',
    handoffTitle: 'Preview a first therapy appointment',
    handoffIntro: 'Choose a fictional appointment time to see how scheduling could work.',
  },
  medication_management: {
    name: 'Medication management',
    title: 'Explore medication management',
    description: 'Explore how to reach a qualified prescriber who can assess whether medication may be appropriate and discuss follow-up.',
    cta: 'Preview referral help',
    handoffTitle: 'Get help with a referral',
    handoffIntro: 'Marvin’s medication management program requires a referral from your Marvin therapist and ongoing therapy with that therapist. Choose where you’d ask about access.',
  },
} as const

export type PathwayId = keyof typeof pathways
export type Destination = PathwayId | 'review'

export const pathwayChoices: readonly Choice[] = (Object.keys(pathways) as PathwayId[]).map((id) => ({
  id,
  label: pathways[id].name,
  detail: pathways[id].description,
}))

export function isPathway(id: string | null | undefined): id is PathwayId {
  return typeof id === 'string' && Object.hasOwn(pathways, id)
}

export const preferenceQuestion: Question = {
  section: 'Your options',
  title: 'Which option would you like to explore?',
  prompt: 'You can choose a pathway or compare the options.',
  choices: [...pathwayChoices, { id: 'compare', label: 'I’m not sure yet. Compare options.' }],
}

export const review = {
  title: 'Talk with a clinician about a possible psychiatric assessment',
  description: 'The fictional screening result calls for clinician review. A clinician can discuss the result and your preferences, and consider whether a referral for psychiatric assessment may be appropriate.',
  cta: 'Preview a clinician review request',
  handoffTitle: 'Ask about a clinician review',
  handoffIntro: 'In this simulation, the request asks a clinician to review the fictional screening result and discuss a possible referral for psychiatric assessment.',
}

export const handoffChoices: Record<Destination, readonly Choice[]> = {
  cbt: [{ id: 'open_resource', label: 'Simulate opening the resource' }],
  therapy: [
    { id: 'midweek', label: 'Wednesday at 4:30 p.m.' },
    { id: 'saturday', label: 'Saturday at 10:00 a.m.' },
  ],
  medication_management: [
    { id: 'ask_therapist', label: 'Ask my Marvin therapist about a referral' },
    { id: 'ask_health_plan', label: 'Ask my health plan about other referral options' },
  ],
  review: [{ id: 'request_review', label: 'Simulate a review request' }],
}

export const barrierHelp: Record<string, { title: string; body: string }> = {
  time: {
    title: 'Help finding a time',
    body: 'Ask about appointment times that could fit your schedule, or explore what self-guided options are available.',
  },
  access_cost: {
    title: 'Help with access or cost',
    body: 'A benefits check can help you ask which services are available through your plan and what you might pay.',
  },
  privacy: {
    title: 'Help with privacy questions',
    body: 'Before choosing a next step, ask how information is collected, used, and shared for that service.',
  },
  first_step: {
    title: 'Help with the first step',
    body: 'Open a pathway to see what its next step could involve.',
  },
}

export function learningCopy(pathway: Destination) {
  if (pathway === 'review') return 'A clinician could explain the screening result, hear your preferences, and discuss if a psychiatric assessment or referral may be appropriate.'
  if (pathway === 'medication_management') return 'If you want to explore Marvin’s program, ask your Marvin therapist about a referral. Your health plan can help you understand other options.'
  if (pathway === 'therapy') return 'The scheduling preview shows where you could choose a time for a first conversation.'
  return 'This preview shows where you could open a CBT resource. The example ends at the point the resource would open.'
}
