export const guidePreviews = {
  guided: {
    title: 'Take it one step at a time.',
    message: 'In a guided journey, I’ll ask a few short questions and help a fictional member understand the kinds of support available.',
  },
  explore: {
    title: 'Get to know your options.',
    message: 'In a sample journey, we’ll look at what self-guided tools and talking with a therapist could look like for a fictional member.',
  },
} as const

export type GuidePreview = keyof typeof guidePreviews
