import { type CareRelationship, type Choice, type Question } from './guide.js'

export const feedbackChoices = [
  { id: 'yes', label: 'Yes' }, { id: 'somewhat', label: 'Somewhat' }, { id: 'not_quite', label: 'Not quite' },
] as const
export type Feedback = typeof feedbackChoices[number]['id']

export const pathways = {
  cbt: {
    name: 'Self-guided CBT', title: 'Explore self-guided CBT',
    description: 'Work independently with a resource based on cognitive behavioral therapy (CBT).',
    access: 'Included at no cost in this sample benefit. Open a resource without an appointment.',
    commitment: 'Work through the resource on your own schedule.',
    cta: 'Preview a CBT resource', handoffTitle: 'Open a sample CBT resource',
    handoffIntro: 'Preview a short example of how a thought record works.',
  },
  therapy: {
    name: '1:1 therapy', title: 'Explore 1:1 therapy',
    description: 'Meet one-on-one with a therapist to discuss your concerns and goals.',
    access: 'Follow up with your therapist or explore a first visit. A benefits check can confirm coverage and any copay.',
    commitment: 'Set aside time for appointments and discuss their frequency with your therapist.',
    cta: 'Find a therapist', handoffTitle: 'Meet your sample matches',
    handoffIntro: 'Compare two fictional therapists and pick a sample first visit.',
  },
  medication_management: {
    name: 'Medication management', title: 'Explore medication management',
    description: 'A qualified prescriber can assess medication options and discuss follow-up.',
    access: 'Marvin’s program requires a referral from a Marvin therapist. Confirm coverage and any copay or other costs with your plan.',
    commitment: 'Continue Marvin therapy during the program and discuss any prescriber follow-up.',
    cta: 'Explore access options', handoffTitle: 'Get help with a referral',
    handoffIntro: 'Marvin’s program requires a Marvin therapist referral and ongoing Marvin therapy. You can keep your current care.',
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
type CareContext = {
  support?: readonly string[]; currentTherapist?: boolean; relationships?: readonly CareRelationship[]; medication?: string | null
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
  const marvin = context.relationships?.includes('marvin')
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
  if (destination === 'medication_management' && context.medication === 'current') {
    return {
      ...pathways.medication_management,
      handoffTitle: 'Get help with a medication question',
      handoffIntro: 'If you have a prescriber, you can ask them about medication you already take. You can also ask your health plan about prescribing care.',
    }
  }
  return pathways[destination]
}

const sampleMatches = [
  {
    id: 'midweek', label: 'Maya Ellis, LCSW', focus: 'Work stress and burnout',
    time: 'Wednesday at 4:30 p.m.',
  },
  {
    id: 'saturday', label: 'Jordan Park, LMFT', focus: 'Anxiety and life transitions',
    time: 'Saturday at 10:00 a.m.',
  },
] as const

export function getHandoffChoices(destination: Destination, context: CareContext): readonly Choice[] {
  const marvin = context.relationships?.includes('marvin')
  switch (destination) {
    case 'cbt': return [{ id: 'open_resource', label: 'Simulate opening the resource' }]
    case 'therapy':
      return sampleMatches.map(({ id, label, focus, time }) => ({ id, label, detail: `${focus} · ${time}` }))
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
      if (marvin && context.relationships?.includes('outside')) {
        choices.push({ id: 'contact_current_therapist', label: 'Discuss my support with my outside therapist' })
      }
      choices.push({ id: 'ask_about_therapy_change', label: 'Ask about working with a different therapist' })
      if (context.preference === 'medication_management' ||
          ['discuss', 'access', 'current'].includes(context.medication ?? '')) {
        choices.push({ id: 'ask_therapist_about_access', label: 'Ask about medication referral options' })
      }
      return choices
    }
    case 'medication_management': {
      const choices: Choice[] = []
      if (context.relationships?.includes('prescriber')) {
        choices.push({ id: 'ask_current_prescriber', label: 'Ask my current prescriber about my medication' })
      }
      if (context.medication !== 'current') {
        if (marvin) choices.push({ id: 'ask_marvin_therapist', label: 'Ask my Marvin therapist about a referral' })
        if (context.relationships?.includes('outside')) {
          choices.push({ id: 'ask_current_provider', label: 'Ask my outside therapist about options outside Marvin' })
        }
      }
      return [
        ...choices,
        { id: 'ask_health_plan', label: 'Ask my health plan about prescribing care' },
        ...(context.medication === 'current' ? [] : [{ id: 'ask_marvin_access', label: 'Ask Marvin support how to access the program' }]),
      ]
    }
  }
}

type HandoffExample = { title: string; body: string; next: string }

export function getHandoffExample(destination: Destination, context: CareContext): HandoffExample {
  switch (destination) {
    case 'cbt':
      return {
        title: 'A thought record · about 5 minutes',
        body: 'Example situation: I missed a deadline. First thought: I’m letting everyone down.',
        next: 'A possible alternative: One missed deadline is frustrating. I can ask what to prioritize next.',
      }
    case 'therapy':
      return {
        title: 'How matching could work',
        body: 'This example uses care focus and availability. The profiles, credentials and times are fictional.',
        next: 'A first video visit could cover what brings you in, what you want from therapy and whether the fit feels right.',
      }
    case 'existing_therapy':
      return {
        title: context.relationships?.includes('marvin') ? 'Example portal message' : 'Example conversation starter',
        body: '“I’d like to talk about how my current support is working and what we could try next.”',
        next: 'Bring one example of what has helped and one thing you would like to change.',
      }
    case 'review':
      return {
        title: 'Example request summary',
        body: '“Could we review my sample assessment and discuss whether a psychiatric assessment would be useful?”',
        next: 'A reviewer could discuss the finding, ask follow-up questions and explain any appropriate next steps.',
      }
    case 're_review':
      return {
        title: 'Example update for review',
        body: '“Some of my answers have changed. Could we go over what’s different and what to do next?”',
        next: 'The original finding remains on file while the reviewer considers the updated information.',
      }
    case 'medication_management':
      return context.medication === 'current'
        ? {
          title: 'Example question to prepare',
          body: '“Could we discuss what I’ve noticed since starting my current medication?”',
          next: 'For a real conversation, have your medication list and questions available.',
        }
        : {
          title: 'Example access question',
          body: '“What are my options for speaking with a prescriber, and what referral or coverage steps apply?”',
          next: 'A Marvin therapist can discuss the program referral. Outside providers or your health plan can discuss options outside Marvin.',
        }
  }
}

export function getCompletionExample(destination: Destination, context: CareContext, action: string): HandoffExample | undefined {
  const choice = getHandoffChoices(destination, context).find(({ id }) => id === action)
  if (!choice) return undefined
  switch (destination) {
    case 'cbt':
      return {
        title: 'Your sample resource is open', body: 'A thought record · about 5 minutes',
        next: 'The example shows a situation, an initial thought and another way to look at it. You can review it at your own pace.',
      }
    case 'therapy': {
      const match = sampleMatches.find(({ id }) => id === action)
      if (!match) return undefined
      return {
        title: 'Sample first visit selected', body: `${match.label} · ${match.time}`,
        next: 'The example visit is by video. Bring a question or goal you’d like to discuss. No appointment was booked.',
      }
    }
    case 'existing_therapy':
      return {
        title: 'Follow-up topic ready', body: choice.label,
        next: action === 'ask_about_therapy_change'
          ? 'In a real follow-up, ask who can help you explore a different therapist.'
          : 'Bring this topic to the selected therapist. No message was sent.',
      }
    case 'review':
    case 're_review':
      return {
        title: destination === 'review' ? 'Sample review request prepared' : 'Sample update prepared',
        body: choice.label,
        next: destination === 'review'
          ? 'A clinician could review the record and discuss whether a psychiatric assessment is appropriate. No request was sent.'
          : 'A reviewer could compare the updated answers with the original record. No request was sent.',
      }
    case 'medication_management':
      return {
        title: 'Sample inquiry prepared', body: choice.label,
        next: action === 'ask_current_prescriber'
          ? 'Bring your medication list and what you’d like to discuss. No message was sent.'
          : action === 'ask_marvin_therapist'
            ? 'The therapist could explain the referral process and continued therapy requirement. No referral was made.'
            : 'Ask which access, coverage or referral steps apply. No inquiry was sent.',
      }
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
    section: 'Your next step', title: 'What would make the next step easier?',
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
      return 'Marvin’s program requires a referral from a Marvin therapist and continued Marvin therapy. If you already have a prescriber or an outside therapist, you can keep working with them and ask your health plan about other options.'
    case 'therapy': return 'At a first visit you can discuss what brings you here, your goals, and what you’d like to know about working together.'
    case 'cbt': return 'This preview shows where you could open a self-guided CBT resource.'
  }
}
