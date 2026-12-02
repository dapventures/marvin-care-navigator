# Growth measurement and rollout

**Status:** Proposed production strategy, not implemented in the frozen case-study prototype. No private case-study inputs, internal employer data or numerical opportunity estimates are included here.

## Metric hierarchy

**Growth North Star (rolling 90 days):** completed initial clinical visits per 1,000 eligible members. Numerator = verified first therapy sessions plus initial psychiatric evaluations completed in the period; deduplicate by service-event ID. Denominator = eligible population for the same period and agreed eligibility definition. Establish eligibility snapshots/person-time policy before comparing changing employer populations. A member can contribute more than one distinct event; this is not a unique-member conversion rate, revenue dollars or clinical appropriateness score.

| Priority | Primary revenue-linked KPI | Leading indicators | Lagging indicators |
|---|---|---|---|
| P1 Employer-to-app activation | Incremental first therapy sessions per 1,000 eligible employees assigned to targeted campaign cohorts: (treatment event rate - control event rate) × 1,000 over equal follow-up | Awareness, eligible reach, unique link CTR, qualified signup rate | Subsequent completed clinical visits, incremental revenue and contribution margin, 90-day sustained engagement, cost per incremental completed visit |
| P2 Adaptive care triage | New-member initial clinical visit completion rate within 90 days: unique new enrollees completing either initial clinical service / assigned new enrollees | Time to useful care information, direct access, care-access initiation, booking | First-to-second therapy session completion where indicated, 90-day clinical continuity, member-reported outcomes, revenue/margin per new member |
| P3 Readiness-based CBT nurture | 90-day CBT-to-clinical completion rate: unique assigned CBT entrants completing a clinical visit within 90 days / assigned eligible CBT entrants | Meaningful resource use, check-in response, next-step initiation, return to useful activity | Unmet-need resolution, sustained meaningful engagement, appropriate care continuity, incremental revenue/margin per CBT entrant |

The primary metrics themselves are lagging relative to interaction and booking; the additional lagging indicators assess durability and business impact. Use clinician-approved outcome measures where indicated; do not infer clinical value from visits or app use. Transition to a service, education, appointment booking and simulated activation are not completed clinical events. Use assigned cohorts and consistent observation windows; avoid conditioning impact estimates on post-assignment engagement. Compare incremental results rather than adding overlapping opportunity models.

## Guardrails and rollout

- Clinical services defines criteria for reviewing samples of referrals and potentially missed care needs in both arms, including members remaining in self-guided care. Report denominators and review coverage; unknown appropriateness is not assumed positive or negative.
- Track member-reported care fit, perceived pressure, direct CBT access and helpfulness, question abandonment, overrides, safety incidents, provider capacity and privacy/communication preferences. Segment by original intent; pathway mix changes can alter the composition of CBT cohorts.
- Monitor net changes in existing therapy completions alongside newly generated visits. Pause or revise for safety issues, harmful friction, inappropriate steering, capacity overload or broken measurement. Use feature flags and rollback.
- Keep clinically required safeguards available to all arms; do not withhold necessary safety protections for an experiment. No deployment before clinical approval and verification of actual eligibility and referral rules.

## Smallest independent tests

| Priority | First test | Early learning | Mature result |
|---|---|---|---|
| P1 | One willing employer, one benefit email, one trackable mobile enrollment link; holdout or matched cohort where randomization is impractical | Reach, attribution and incremental qualified signups | Incremental first therapy sessions per 1,000 assigned employees |
| P2 | Small qualitative usability test, then optional Help me decide alongside existing direct access, with approved safety requirements in both arms | Comprehension, time to useful information, access initiation, direct-pathway friction | Initial clinical visit completion rate |
| P3 | Single voluntary feedback check-in following a meaningful CBT interaction, with an existing CBT comparison group | Helpful responses, reported unmet need and action initiation | CBT-to-clinical completion rate and member-value guardrails |

Four weeks is a conditional pilot-launch target, not proof of 90-day revenue lift. PM owns analysis and acceptance testing; engineering owns production instrumentation, tests and release. Consult shared marketing, design, clinical services and product leadership at specific decision points. No new dedicated analyst, QA, compliance or employer-success role is assumed. Establish minimum detectable effects, power, exposure and thresholds before scaling. Use aggregate employer reporting only; avoid health information in links, notifications or employer-specific reporting of individual care behavior.

## Acquisition and nurture roadmap

Employer email and benefits portal are first because eligibility and existing distribution may reduce acquisition waste; confirm actual reach and partner willingness. Explore intranet/newsletters, staff-area QR codes, orientation, ASO/ratings and referrals later. Paid broad acquisition is not the first choice while awareness and experience gaps remain.

Start nurture in-app because it is relevant in context. Ask whether support is helping, insufficient, hard to find, changed or no longer needed; offer the relevant next action, not a sales pitch. Use consented, neutral push/email only where appropriate. Test interrupted journey recovery, first-resource activation, booking barriers and relevant return opportunities; suppress after opt-out, resolution, completion or urgent flags as applicable. Inactivity alone is not evidence of deterioration. Measure meaningful reactivation and helpfulness, not opens.

Future bets (not implemented):
- Personalized support plan: helpful activities, time to first value and 30-day meaningful engagement.
- Longitudinal voluntary feedback: reported needs resolved, care-fit and appropriate handoffs.
- Shift-aware resources: helpfulness and activity completion by member-selected context.
- Existing AI coaching integration: incremental helpful engagements, successful governed handoffs, safety and cost.
- Connected care: referral completion, time to care, provider continuity and clinician-approved outcomes.

Public Marvin materials describe clinician-led therapy, assessments and role-specific AI coaching. Do not assume these are integrated into self-guided CBT or available to every account. Reuse existing capabilities where validated rather than build a duplicate coach. References: [psychotherapy consent](https://www.meetmarvin.com/informed-consent-for-psychotherapy-therapist-disclosure), [member experience](https://www.meetmarvin.com/for-members), [AI coaching announcement](https://www.meetmarvin.com/post/marvin-health-debuts-ai-coaches-for-clinicians-at-j-p-morgan-healthcare-conference), [medication access](https://www.marvin.support/article/39-does-marvin-prescribe-medication).

Medication capacity: investigate demand vs available evaluation slots, referral-to-booking conversion, waitlist age, time to appointment, geography/licensure, scheduling, eligibility, no-shows and follow-up slot allocation. Do not aggressively market medication management until fulfillment constraints are understood. Identification of potential clinical needs must not be suppressed because of capacity.
