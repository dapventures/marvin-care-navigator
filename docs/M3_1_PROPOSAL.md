# M3.1 Care discovery specification

**Status:** Historical M3.1 reference. The [pre-M4 triage correction](FLOW_SPEC.md#pre-m4-triage-correction) defines the current flow. Event instrumentation remains M4.

The prototype tests whether a member can understand distinct care pathways and take a next step. The product goal remains clinically appropriate completed visits alongside self-guided value, safety, autonomy and capacity. This demo uses predefined fictional results and local state.

## Decisions from review

- Keep a visible screening interaction. A clinician-authored note in a fixed fictional result can introduce clinician review for potential psychiatric assessment. The demo asks no clinical questions, computes no score and assigns no thresholds.
- Let readiness change the primary action. Information-first paths keep their simulated next action available.
- Show the three case pathways: self-guided CBT, 1:1 therapy and medication management. Medication management has a simulated referral inquiry. Psychiatric assessment is a possible next step after clinician review.
- Use the latest explicit pathway preference when a member moves from uncertainty to a choice. Keep the comparison neutral while a preference is unresolved.
- Replace the separate explanation gate with the visible screening interaction. Keep the persistent fictional label and place scenario controls outside the member flow. An urgent fixture opens the safety stop immediately.

## Screen sequence and purpose

| Screen | Implemented copy and controls | State and purpose |
|---|---|---|
| Demo settings | **Demo controls**, **Fictional scenario**, **Apply scenario**. Choices **Standard journey**, **CBT interest with psychiatric review**, **Urgent support**. | Presenter control outside the member page. Applying a scenario creates a fresh path and clears answers and feedback. |
| Welcome | **Explore your support options** · “Hi, I’m Marvin. I can help you understand the options and find a next step that feels manageable.” Actions **Start with Marvin** and **Compare support options**. | Guided asks discovery questions. Direct comparison goes to the same screening interaction. |
| Initial intent | **What brings you here today?** “Pick what you’d like to do first.” Choices **Find support for something on my mind**, **Understand my support options**, **Take a next step toward care**, **I’m not sure yet**. | Captures the purpose of the visit and changes Marvin’s acknowledgment. |
| Care context, optional | **What would you like Marvin to keep in mind?** “This helps me frame the options around what matters to you.” Choices **Stress at work**, **Sleep or recovery**, **Something I’d like to talk through**, **I’m already working with a therapist**, **I’d prefer to keep it general**. **Skip this question** remains available. | Provides context for Marvin’s acknowledgment ahead of screening or on the outcome. It carries no clinical weight. |
| Screening interaction | **Review a screening result**. “Open a sample result to see how clinical information can guide a next step.” **Load fictional screening result**. In the flagged journey, Marvin acknowledges the sample member’s initial CBT interest. | Required on both entry paths. Loads only the fixture’s result. |
| Screening result | **Fictional screening result**. Standard copy “This sample result carries no recommendation for additional clinical review.” Flagged copy “The sample record includes a clinician’s note asking for review to consider a psychiatric assessment.” **Continue**. | Confirms the result before ordinary care options are available. This is the result of the preceding interaction. |
| Informed preference | **Which option would you like to explore?** “You can choose a pathway or compare the options.” Three named pathways with their short descriptions, plus **I’m not sure yet. Compare options.** | Separates interest after seeing the result and descriptions from the initial goal. |
| Readiness | **What feels manageable right now?** “You can keep exploring or take a step whenever you’re ready.” Choices **I’m ready to take a next step**, **I need a little more information**, **I’m just looking for now**. | Sets the primary CTA. The last two answers offer the barrier question. |
| Barrier, optional | **What would make a next step easier?** “Pick the one thing you’d most like help with.” Choices **Finding a time that works**, **Understanding access or cost**, **Knowing how my information is used**, **Knowing what happens first**, **Nothing right now**, or **Skip this question**. | Adds one relevant help disclosure. An explicit “nothing” and a skip are separate values. |
| Comparison | **Compare your support options**. “Choose any option to see how it works.” Three equally styled buttons. | A standard member’s explicit card choice updates their latest pathway preference. A card opened from clinical review shows educational information and preserves the review route. |
| Selected pathway | **Explore self-guided CBT**, **Explore 1:1 therapy**, or **Explore medication management**. Uses the descriptions below. | Ready prioritizes the simulated next action. Otherwise **See how it works** is primary and the simulated action is available alongside it and from the next screen. **Compare support options** remains available. |
| Clinical next step | **Talk with a clinician about a possible psychiatric assessment**. “The fictional screening result calls for clinician review. A clinician can discuss the result and your preferences, and consider whether a referral for psychiatric assessment may be appropriate.” | Acknowledges an informed CBT choice or the preset initial CBT interest where applicable. Prioritizes **Preview a clinician review request** when ready and **See what a clinician review involves** otherwise. The request preview remains available. |
| Relevance, optional | **Does this next step feel relevant?** **Yes**, **Somewhat**, **Not quite**. | Applies to a selected pathway or clinician-review outcome. The answer stays with that outcome in memory. |
| Urgent support | **Get urgent support**. “If you’re in immediate danger in the U.S., call 911.” “For crisis support, call or text 988.” “This demo does not monitor messages or contact emergency services.” | Blocks ordinary entry, screening, comparison, handoff and feedback. Only the external demo setting can switch the fixture. [988 Lifeline](https://988lifeline.org/terms-of-service/) |
| Completion | **You’ve finished the preview**. The therapy preview shows a simulated time. Referral and review completion explicitly say the action was simulated. | Records the final local action. **Back** restores the previous screen, and **Start over** clears the journey. |

The ordinary member screens retain the companion, persistent **Fictional demo** label, stage names, and visible focus. The screening fixture and acknowledgment use fictional records.

## Pathway descriptions and next actions

| Pathway | Member-facing description | Simulated handoff |
|---|---|---|
| Self-guided CBT | “Explore a self-guided resource based on cognitive behavioral therapy (CBT).” | **Preview a CBT resource** opens a resource entry preview. **Simulate opening the resource** completes it. The exercise and invented inner dialogue from M3 were removed. |
| 1:1 therapy | “Meet individually with a therapist to talk about what brings you here and discuss your goals.” | **Preview therapy scheduling**, choose a fictional time, then **Simulate booking**. |
| Medication management | “Explore how to reach a qualified prescriber who can assess whether medication may be appropriate and discuss follow-up.” | **Preview referral help** → **Get help with a referral**. Choose **Ask my Marvin therapist about a referral** or **Ask my health plan about other referral options**, then **Simulate a referral inquiry**. |
| Clinician review | Review is an action arising from the fictional screening result. | **Preview a clinician review request** → **Ask about a clinician review** → **Simulate a review request**. A referral for psychiatric assessment is a possible result of qualified review. |

Marvin’s member help article, updated June 9, 2026, describes a referral from the member’s Marvin therapist and continued therapy during its medication-management program. The mock displays those requirements and leaves direct psychiatric scheduling out of the flow. The health plan option is a general access inquiry. Confirm plan and program eligibility, referral ownership and handoff before production. Public documentation supports the existence of self-service resources and scheduling. The CBT resource entry and clinician-review request are case-study simulations. [Marvin medication management help](https://www.marvin.support/article/39-does-marvin-prescribe-medication) · [Marvin platform disclosure](https://www.meetmarvin.com/informed-consent-for-psychotherapy-therapist-disclosure) · [Marvin scheduling help](https://www.marvin.support/article/36-what-happens-after-i-sign-up)

## Routing and state

1. Evaluate fixture safety before rendering ordinary entry. The urgent fixture immediately stops the journey. The standard and review fixtures require the **Load** and **Continue** screening interaction before outcome selection.
2. After a flagged result, clinician review remains primary regardless of stated preference or readiness. Comparison remains accessible for education. Member answers carry no clinical weight.
3. After a standard result, use the latest explicit pathway preference. An unresolved interest or a standard direct entry opens unranked comparison. Selecting a card establishes a preference. An initially unsure intent does not erase a later explicit choice.
4. Readiness changes CTA emphasis. A member can proceed directly or after learning more in the same session. Barriers add time, access/cost, privacy or first-step help. Direct comparison leaves guided answers empty, and the member can still explore and act.
5. Back preserves committed answers. Changing an upstream answer truncates later answers, handoffs and feedback. Starting over retains the selected demo fixture and clears the in-memory member path. Applying another fixture starts a fresh path in that case.

## M4 event contract

M3.1 captures distinct state values for intent, context, screening status, informed preference, readiness, barrier and final action. The following event contract is proposed for M4. Use synthetic session IDs, timestamps, node IDs and allowlisted choice IDs. Keep fixture changes in a demo QA stream. Keep screening data out of a production funnel until approved.

| Proposed event | Trigger or signal |
|---|---|
| `discovery_started` | Guided or comparison entry. |
| `question_viewed` | Intent, context, preference, readiness and barrier impressions. |
| `response_selected`, `answer_changed`, `optional_skipped` | Confirmed structured choices, edits and skips, with distinct step IDs. |
| `screening_result_viewed` | Result revealed by **Load**, recorded in the local demo QA stream. |
| `discovery_completed`, `options_presented` | First comparison or outcome after confirming the result. Label comparison, explicit interest or review. Leave the primary pathway empty for comparison and review. |
| `option_selected` | Explicit pathway selection, education CTA or handoff preview click. Distinguish an educational click during review from a pathway preference. |
| `mock_handoff` | Simulated handoff opened or completed, with destination and final action ID. |
| `relevance_feedback` | Optional answer on a selected pathway or review outcome. |
| `safety_override`, `reset` | Urgent fixture stop and local path reset. |
| `demo_fixture_changed` | Presenter changes the fixture outside the member funnel. |

Measure completion, stage abandonment, time to a committed next action, and relevance. Keep self-guided engagement and human-care interest visible. Report guided and direct journeys separately. Actual visits and clinical appropriateness require approved production data.

## Reuse and limits

Reused the React and Vite scaffold, visual tokens, companion, single-question form, focus behavior, reversible reducer and mock scheduling. Replaced the automatic default and shallow context branches. Added neutral comparison, separate state signals, fixture controls, a required result interaction and a simulated referral inquiry. The application remains frontend-only.
