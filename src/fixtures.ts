import type { Answer, AssessmentFinding, CareRelationship, IntakeStep } from './guide.js'

type Fixture = {
  label: string
  entry?: 'existing' | 'returning' | 'in_care'
  recordedRelationships?: readonly CareRelationship[]
  urgent?: boolean
  reviewBeforeCbt?: boolean
  finding?: AssessmentFinding
  answers: Partial<Record<IntakeStep, Answer>>
}

export const fixtures = {
  review: {
    label: 'New member · CBT interest and psychiatric review', finding: 'psychiatric_review', reviewBeforeCbt: true,
    answers: {
      intent: 'independent', motivation: 'independence', concerns: ['work_stress', 'anxiety'],
      impact: 'substantial', support: ['cbt'], helpfulness: 'insufficient', therapy_context: ['none'],
    },
  },
  review_existing: {
    label: 'Existing Marvin therapist · psychiatric review', entry: 'in_care', recordedRelationships: ['marvin'], finding: 'psychiatric_review', reviewBeforeCbt: true,
    answers: {
      intent: 'independent', motivation: 'complementary', concerns: ['work_stress', 'anxiety'],
      impact: 'substantial', support: ['therapy'], helpfulness: 'insufficient',
    },
  },
  independent: {
    label: 'Independent support', finding: 'reviewed_no_followup',
    answers: { intent: 'independent', motivation: 'time', concerns: ['sleep'], impact: 'little', support: ['none'] },
  },
  therapy: {
    label: 'New 1:1 therapy', finding: 'reviewed_no_followup',
    answers: { intent: 'therapy', concerns: ['personal_challenges'], impact: 'somewhat', support: ['none'], therapy_context: ['none'] },
  },
  medication: {
    label: 'Existing member · medication access', entry: 'existing', finding: 'reviewed_no_followup',
    answers: { intent: 'medication', concerns: ['prefer_not'], medication_context: ['none'], medication: 'access' },
  },
  medication_outside: {
    label: 'Existing outside therapist and prescriber', entry: 'in_care',
    recordedRelationships: ['outside', 'prescriber'], finding: 'reviewed_no_followup',
    answers: { intent: 'medication', concerns: ['prefer_not'], medication: 'access' },
  },
  medication_marvin: {
    label: 'Existing Marvin therapist · medication access', entry: 'in_care',
    recordedRelationships: ['marvin'], finding: 'reviewed_no_followup',
    answers: { intent: 'medication', concerns: ['prefer_not'], medication: 'access' },
  },
  returning: {
    label: 'Returning member · saved discovery', entry: 'returning', finding: 'reviewed_no_followup',
    answers: { intent: 'independent', motivation: 'time', concerns: ['sleep'], impact: 'little', support: ['none'] },
  },
  unsure: {
    label: 'Unsure where to start · review pending',
    answers: { intent: 'unsure', concerns: ['prefer_not'], goal: 'orientation' },
  },
  urgent: {
    label: 'Urgent support', urgent: true, answers: {},
  },
} satisfies Record<string, Fixture>

export type FixtureId = keyof typeof fixtures
export function getFixture(id: FixtureId): Fixture { return fixtures[id] }
