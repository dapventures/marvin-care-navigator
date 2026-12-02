import type { Answer, AssessmentFinding, IntakeStep } from './guide.js'

type Fixture = {
  label: string
  urgent?: boolean
  finding?: AssessmentFinding
  answers: Partial<Record<IntakeStep, Answer>>
}

export const fixtures = {
  review: {
    label: 'New member · CBT interest and psychiatric review', finding: 'psychiatric_review',
    answers: {
      intent: 'independent', motivation: 'independence', concerns: ['work_stress', 'anxiety'],
      impact: 'substantial', support: ['cbt'], helpfulness: 'insufficient', therapy_context: 'none',
    },
  },
  review_existing: {
    label: 'Existing Marvin therapist · psychiatric review', finding: 'psychiatric_review',
    answers: {
      intent: 'independent', motivation: 'complementary', concerns: ['work_stress', 'anxiety'],
      impact: 'substantial', support: ['therapy'], helpfulness: 'insufficient', therapy_context: 'marvin',
    },
  },
  independent: {
    label: 'Independent support', finding: 'reviewed_no_followup',
    answers: { intent: 'independent', motivation: 'time', concerns: ['sleep'], impact: 'little', support: ['none'] },
  },
  therapy: {
    label: 'New 1:1 therapy', finding: 'reviewed_no_followup',
    answers: { intent: 'therapy', concerns: ['personal_challenges'], impact: 'somewhat', support: ['none'], therapy_context: 'none' },
  },
  medication: {
    label: 'Medication access questions', finding: 'reviewed_no_followup',
    answers: { intent: 'medication', concerns: ['prefer_not'], therapy_context: 'none', medication: 'access' },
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
