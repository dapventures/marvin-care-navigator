import { hasMedication, hasTherapist, type Choice, type Question } from './guide.js'

export const feedbackChoices = [
  { id: 'yes', label: 'Yes' }, { id: 'somewhat', label: 'Somewhat' }, { id: 'not_quite', label: 'Not quite' },
] as const
export type Feedback = typeof feedbackChoices[number]['id']

export const pathways = {
  cbt: {
    name: 'Self-guided CBT', title: 'Explore self-guided CBT',
    description: 'Work independently with a resource based on cognitive behavioral therapy (CBT).',
    access: 'Open a resource without an appointment in this demo.',
    commitment: 'Work through the resource on your own schedule.',
    cta: 'Preview a CBT resource', handoffTitle: 'Open a sample CBT resource',
    handoffIntro: 'This is where a self-guided CBT resource would open in a member experience.',
  },
  therapy: {
    name: '1:1 therapy', title: 'Explore 1:1 therapy',
    description: 'Meet one-on-one with a therapist to discuss your concerns and goals.',
    access: 'Follow up with your current therapist or explore a first visit.',
    commitment: 'Set aside time for appointments and discuss their frequency with your therapist.',
    cta: 'Preview therapy scheduling', handoffTitle: 'Preview a first therapy appointment',
    handoffIntro: 'Choose a fictional time to see how scheduling a first visit could work.',
  },
  medication_management: {
    name: 'Medication management', title: 'Explore medication management',
    description: 'A qualified prescriber can assess medication options and discuss follow-up.',
    access: 'Marvin’s program requires a referral from your Marvin therapist.',
    commitment: 'Continue Marvin therapy during the program and discuss any prescriber follow-up.',
    cta: 'Preview referral help', handoffTitle: 'Get help with a referral',
    handoffIntro: 'Marvin’s medication management program requires a referral from your Marvin therapist and continued therapy with a Marvin therapist. Choose where you’d ask about access.',
  },
} as const

export type PathwayId = keyof typeof pathways
export type Destination = PathwayId | 'review' | 're_review' | 'existing_therapy'

export const pathwayChoices: readonly Choice[] = (Object.keys(pathways) as PathwayId[]).map((id) => ({
  id, label: pathways[id].name, detail: pathways[id].description, access: pathways[id].access, commitment: pathways[id].commitment,
}))
export function isPathway(id: string | null | undefined): id is PathwayId {
  return typeof id === 'string' && Object.hasOwn(pathways, id)
}
export const preferenceQuestion: Question = {
  section: 'Your options', title: 'Which pathway would you like to explore?',
  prompt: 'Choose an option or compare them first.',
  choices: [...pathwayChoices, { id: 'compare', label: 'I’d like to compare first' }],
}

type CareContext = {
  support?: readonly string[]; provider?: string | null; medication?: string | null
  preference?: string | null; helpfulness?: string | null; impact?: string | null
}

export function isReview(destination: Destination | undefined): destination is 'review' | 're_review' {
  return destination === 'review' || destination === 're_review'
}

const review = {
  name: 'Clinician review', title: 'Talk with a clinician about a possible psychiatric assessment',
  description: 'The clinician-reviewed sample record calls for further review. A psychiatric assessment could help clarify which support options to discuss.',
  cta: 'Preview a clinician review request', handoffTitle: 'Ask about a clinician review',
  handoffIntro: 'This simulated request asks for a clinician to review the sample record and discuss whether a psychiatric assessment could help clarify your next step.',
}

export function getCareCopy(destination: Destination, context: CareContext) {
  const marvin = context.provider === 'marvin'
  if (destination === 're_review') {
    return {
      name: 'Updated intake review', title: 'Ask for a review of your updated intake',
      description: 'Your reported context differs from the sample record. A clinician would review the updated information. The sample result stays as recorded.',
      cta: 'Preview an updated review request', handoffTitle: 'Ask for a review of your updated intake',
      handoffIntro: marvin
        ? 'This simulates asking your Marvin therapist to review the changed information.'
        : 'This simulates asking an access team to arrange review of the changed information.',
    }
  }
  if (destination === 'review') {
    return {
      ...review,
      handoffIntro: marvin
        ? 'This simulated request asks your Marvin therapist to review the sample record and discuss whether a psychiatric assessment or a referral could help clarify your next step.'
        : 'This simulates asking an access team to arrange clinician review of the sample record and discuss possible psychiatric assessment.',
    }
  }
  if (destination === 'existing_therapy') {
    return {
      name: 'Current therapist', title: 'Talk with your current therapist',
      description: 'You can discuss how your current support is working and what you’d like help with next.',
      cta: marvin ? 'Preview contacting your Marvin therapist' : 'Preview talking with your current therapist',
      handoffTitle: marvin ? 'Preview a message to your Marvin therapist' : 'Prepare for a conversation with your current therapist',
      handoffIntro: marvin
        ? 'Preview the topic you could bring up in a member-portal message to your Marvin therapist.'
        : 'Preview the topic you could bring up with your current therapist.',
    }
  }
  return pathways[destination]
}

export function getHandoffChoices(destination: Destination, context: CareContext): readonly Choice[] {
  const marvin = context.provider === 'marvin'
  switch (destination) {
    case 'cbt': return [{ id: 'open_resource', label: 'Simulate opening the resource' }]
    case 'therapy':
      return [
        { id: 'midweek', label: 'Wednesday at 4:30 p.m.' },
        { id: 'saturday', label: 'Saturday at 10:00 a.m.' },
      ]
    case 're_review':
      return [{ id: 'request_updated_review', label: 'Simulate an updated review request' }]
    case 'review':
      return [{
        id: marvin ? 'request_marvin_review' : 'request_review',
        label: marvin ? 'Simulate asking my Marvin therapist for review' : 'Simulate a review request',
      }]
    case 'existing_therapy': {
      const choices: Choice[] = [{
        id: marvin ? 'contact_marvin_therapist' : 'contact_current_therapist',
        label: 'Discuss how my current support is working',
      }]
      if (context.helpfulness === 'not_helpful' || context.helpfulness === 'changed') {
        choices.push({ id: 'ask_about_therapy_change', label: 'Ask about working with a different therapist' })
      }
      if (context.preference === 'medication_management' ||
          ['discuss', 'access', 'current'].includes(context.medication ?? '')) {
        choices.push({ id: 'ask_therapist_about_access', label: 'Ask about medication referral options' })
      }
      return choices.length === 1
        ? [{ ...choices[0], label: marvin ? 'Simulate contacting my Marvin therapist' : 'Simulate talking with my current therapist' }]
        : choices
    }
    case 'medication_management': {
      const choices: Choice[] = []
      if (context.medication === 'current' && hasMedication(context.support)) {
        choices.push({ id: 'ask_current_prescriber', label: 'Ask my current prescriber about my medication' })
      }
      if (marvin) choices.push({ id: 'ask_marvin_therapist', label: 'Ask my Marvin therapist about a referral' })
      else if (hasTherapist(context.support)) {
        choices.push({ id: 'ask_current_provider', label: 'Ask my current therapist about referral options' })
      }
      return [
        ...choices,
        { id: 'ask_health_plan', label: 'Ask my health plan about referral options' },
        { id: 'ask_marvin_access', label: 'Ask Marvin support how to access the program' },
      ]
    }
  }
}

const readinessTitles: Record<Destination, string> = {
  cbt: 'How ready are you to try a self-guided resource?',
  therapy: 'How ready are you to explore a first therapy visit?',
  existing_therapy: 'How ready are you to talk with your current therapist?',
  medication_management: 'How ready are you to ask about medication access?',
  review: 'How ready are you to ask for clinician review?',
  re_review: 'How ready are you to ask for an updated review?',
}
export function getReadiness(destination: Destination): Question {
  return {
    section: 'Your next step', title: readinessTitles[destination],
    prompt: 'You can learn more and take a next step whenever you’re ready.',
    choices: [
      { id: 'ready', label: 'I’m ready to take a next step' },
      { id: 'need_info', label: 'I’d like more information first' },
      { id: 'browsing', label: 'I’m just exploring for now' },
    ],
  }
}

const firstSteps: Record<Destination, string> = {
  cbt: 'Seeing what the resource looks like',
  therapy: 'Knowing what happens in a first visit',
  existing_therapy: 'Knowing how to bring this up with my therapist',
  medication_management: 'Understanding the referral process',
  review: 'Knowing what clinician review involves',
  re_review: 'Knowing what an updated review involves',
}
export function getBarriers(destination: Destination, impact?: string | null): Question {
  const time = destination === 'cbt' ? 'Finding time for a self-guided resource'
    : impact === 'substantial' ? 'Finding a time around my daily responsibilities'
      : 'Finding a time that works'
  return {
    section: 'Your next step', title: 'What would make it easier to take that step?',
    prompt: 'Choose one thing you’d like help with.', optional: true,
    choices: [
      { id: 'time', label: time },
      { id: 'access_cost', label: 'Understanding access or cost' },
      { id: 'first_step', label: firstSteps[destination] },
      ...(destination === 'cbt' ? [] : [{ id: 'privacy', label: 'Knowing how my information is used' }]),
      { id: 'none', label: 'Nothing right now' },
    ],
  }
}

export const barrierHelp: Record<string, { title: string; body: string }> = {
  time: { title: 'Help finding a time', body: 'Think about when you have time for the next step. For appointments, you can ask what times are available.' },
  access_cost: { title: 'Help with access or cost', body: 'A benefits check can help you ask what services are available through your plan and what you might pay.' },
  privacy: { title: 'Help with privacy questions', body: 'Before choosing a next step, ask how information is collected, used, and shared for that service.' },
  first_step: { title: 'Help with the first step', body: 'Open a pathway to see what its next step could involve.' },
}

export function learningCopy(destination: Destination, context: CareContext) {
  switch (destination) {
    case 're_review': return 'A clinician would review what changed and decide whether a new recommendation is appropriate.'
    case 'review': return 'A clinician could discuss the fictional result, hear your preferences, and consider whether to refer you for a psychiatric assessment.'
    case 'existing_therapy': return 'You can bring up what has helped, what feels insufficient, and what you’d like to explore with your therapist.'
    case 'medication_management':
      return context.medication === 'current' && hasMedication(context.support)
        ? 'You can bring questions about medication you take to your current prescriber. For Marvin program access, ask about its therapist referral.'
        : 'For Marvin’s program, ask your Marvin therapist about a referral. Your health plan can help you understand other access options.'
    case 'therapy': return 'At a first visit you can discuss what brings you here, your goals, and what you’d like to know about working together.'
    case 'cbt': return 'This preview shows where you could open a self-guided CBT resource.'
  }
}
