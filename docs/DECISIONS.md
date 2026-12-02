# Decision log
| ID | Decision | Rationale / limitation |
|---|---|---|
| D01 | Separate acquisition, activation, engagement | Distinct customer problems and metrics |
| D02 | RICE for opportunities; separate commercial sensitivity model | Avoid false precision and inconsistent pilot/full-scale effort |
| D03 | Pilot acquisition while improving care discovery | Capacity and safety gate scaling |
| D04 | Early feedback, not inactivity-based escalation | Disengagement may reflect resolved need |
| D05 | Guided companion instead of unrestricted AI | Lower cognitive load, standardized events, bounded implementation |
| D06 | Human-first positioning | Public Marvin growth research highlights importance of human care; verify before interview |
| D07 | Fictional deterministic flow | No validated clinical protocol or actual clinical authority |
| D08 | Reuse existing service workflows conceptually | Actual integration feasibility unknown |
| D09 | Public repository sanitized | Original assignment and nonpublic metrics excluded |
| D10 | No runtime AI or paid APIs | Demo tests interaction rather than model inference |
| D11 | Keep GitHub canonical and use Sites as the deployment target | Sites provisioned a separate source remote. Release the same commit and its static build to Sites from the GitHub checkout. |
| D12 | Use scripted guide previews for M1 | The welcome buttons introduce each path. Persona selection, questions and routing wait for the relevant milestones. |
| D13 | Ground the shell in public Marvin references | Marvin’s public member page informed the healthcare-worker and human-care framing. The design system supplied the palette and typography. The guide illustration is original. |
| D14 | Use preset fictional scenario flags for the safety gate | Both entries pass a gate. The urgent fixture interrupts at the gate, with real U.S. resource numbers listed for context. No answers are used to infer urgency. |
| D15 | Keep answers while reviewing, then discard dependent answers on edit | Back preserves choices. Submitting an unchanged answer keeps the existing path. Submitting an edit or choosing skip after answering drops the downstream path. |
| D16 | End M2 before care options | Guided onboarding ends after support preference. Sample exploration ends after its required safety gate while M3 options are pending. |
| D17 | Suggest one next step with a contextual rationale and alternatives | A member can preview the suggested option or choose another form of support. Explicit preferences take precedence in standard fixtures. |
| D18 | Give preset flags precedence over preferences | Urgent stops before any options. Riley’s fictional screening result suggests review even when the member prefers CBT. |
| D19 | Use reversible, local previews and feedback | A mock therapy slot, CBT exercise, benefits check and clinical-review explainer illustrate service handoffs. Relevance feedback stays with the current suggestion until upstream edits or reset. |
| D20 | Separate problem context, a visible fictional result, preference and readiness | A fixed screening result can call for clinician review. Member answers shape the experience without clinical scoring. |
| D21 | Use the latest explicit preference and keep a neutral comparison | Unresolved preferences get equal options. Readiness changes CTA emphasis and learning can lead to action in the same run. |
| D22 | Demonstrate medication management through referral access | Marvin documents therapist referral and ongoing therapy for its program. The demo simulates a referral inquiry and clinician review without psychiatric scheduling. |
| D23 | Use structured intake and a separate read-only clinician record | Concerns, duration and impact support intake and handoff preparation. They carry no clinical weight. A missing clinician result stays unknown. |
| D24 | Prioritize current support relationships after the safety and clinical checks | Reported unmet needs can lead to a current-therapist follow-up. New therapy and referral access use different simulations. |
| D25 | Separate education, access and verified billable care | The prototype can demonstrate the first two. Production revenue requires an eligible completed billable service. |
| D26 | Use provider relationships for fulfillment after informed choice | Current therapy can use continuity, medication can use referral support, and self-guided CBT remains independently selectable. The safety and review routes retain precedence. |
| D27 | Flag substantive context changes for re-review | The sample clinician record stays as recorded. Missing or uncertain responses do not establish a clinical change. |
| D28 | Keep an in-memory inspector under demo settings | Education, activation, continuity, access, referral, review and simulated scheduling have distinct categories. Verified billable care is a production metric. |
| D29 | Use progressive profiling and CTA-based readiness | The short paths collect only context that can change access. The two reviewed fixtures retain deeper intake. The inspector tracks questions before the first explicit demo action and elapsed demo time. |
| D30 | Ask CBT-first and unsure members what they want help with | The goal steers the overview. Optional discovery is limited to the open-ended goal. Therapy and benefits stay short. |
| D31 | Measure option presentation, interaction and simulated activation separately | Each milestone uses elapsed tab time from entry. Only handoff completion marks demo activation. |
| D32 | Qualify benefit and cost claims on the care cards | No-cost CBT is a sample benefit. Clinical coverage and copay vary. Medication management retains the documented referral requirement. |
| D33 | Separate browsing, discovery, assessment and fulfillment | A new enrollment begins without clinical or member context. Care information is immediately available and assessment requires member action. |
| D34 | Keep fixture review responses outside the navigation reducer | Fixtures suggest uncommitted selections and can answer a pending assessment. They never determine question order or establish clinical suitability. |
| D35 | Preserve submitted snapshots and record assessment milestones separately | Changed clinical context invalidates a pending submission or flags a released finding for re-review. Care information, submission and mock activation use distinct events. |
| D36 | Use a single native-style member shell across all journey steps | A decorative desktop handset frames the app. Mobile uses the available viewport and its safe areas. Presenter controls stay in a separate surface. |
| D37 | Separate the fictional account, discovery position and submitted assessment | Save and exit restores confirmed navigation. Start fresh drops discovery and unsubmitted drafts. Submitted snapshots and findings remain tied to the in-memory sample account. |
| D38 | Route medication interest, clinical review and access independently | Pure education has no gate. Clinical review governs simulated access. Confirmed relationships determine relevant inquiries, and only a Marvin therapist can supply the program referral. |
| D39 | Measure exit, explicit defer, resume, restart and activation independently | Recovery prompts require consent and a signed-in return. The prototype records only local events and sends no reminders. |
| D40 | Keep standard mobile steps within one screen | Compact controls and contextual sheets keep primary information visible. Small and enlarged-text layouts retain scrolling. |
| D41 | Keep fictional CBT review case-specific | Ordinary CBT preview proceeds without assessment. Explicit review fixtures and established clinical review findings retain precedence. |
| D42 | Make the CBT escalation member-led | Supersedes the scenario-specific gate in D41. All fixtures allow ordinary CBT preview. An explicit request for more support opens additional discovery, and an established review finding still takes precedence. Fictional clinician responses remain independent of answers. |
| D43 | Freeze the implemented scope | FLOW_SPEC.md describes the current behavior. Earlier proposal and implementation decisions remain in this log, the actual prompt diary and Git history. |
| D44 | Separate measurable growth outcomes from clinical appropriateness | Count completed initial visits per 1,000 eligible members; use distinct acquisition, activation and nurture KPIs and clinically governed appropriateness/missed-need guardrails. |
| D45 | Pilot optional guidance before broad menu replacement | Preserve direct access, use the smallest independent tests, and evaluate friction, diversion, member value and capacity before scaling. |
| D46 | Orchestrate existing services before adding new ones | Investigate existing assessments and AI coaching, personalized support plans and connected care; none are implemented in the frozen prototype. |
| D47 | Make simulated handoffs concrete | Show two fictional therapist matches and carry the chosen profile and time into the confirmation. Other routes show a sample artifact or message, its status and a clear next step. The examples stay within the existing routes. |
