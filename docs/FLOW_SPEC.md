# Flow specification
## Entry
Clearly label independent fictional demo; choose a fictional persona or explore a sample journey. No real health input. Simulate post-enrollment entry. Offer guided start or direct exploration.
## States
welcome → fictional safety gate → intent → conditional context → support preference → options → mock handoff → reset. Direct exploration still passes safety gate. Urgent fictional flag overrides all ordinary states and outcomes. Show US 988 for crisis support and 911 for immediate danger, without claiming monitoring or contact was initiated.
## Sample choices
Intent: work stress, sleep/recovery, explore benefits, professional support, unsure. Branch: work stress asks sample goal; benefit discovery explains options; professional support asks preferences. Optional context can be skipped. Include unsure/other and human assistance; no free text. Example support preferences: self-guided, speak with clinician, compare options. Fictional clinical-review scenario uses explicit demo fixture, not inference from symptoms.
## Outcomes
CBT: preview a short activity and alternatives. Therapy: explain human care and mock booking. Clinical review: qualified clinician evaluates concerns; no medication recommendation. Urgent: interrupt normal flow and display urgent resources. All handoffs simulated.
## State rules
Track current node and path history; changing upstream answers removes dependent answers and recomputes path. Reset clears state and local events. Safety state cannot be skipped. No actual medical scoring.
## M2 implementation
Both entries open the fictional scenario picker. Sam and Alex use the preset standard gate. Jordan uses the preset urgent-support gate and sees U.S. resources immediately. The scenario flag determines which gate appears. Guided entry proceeds to intent after the standard gate. Sample exploration goes directly from the standard gate to the M2 stopping point.

Work stress, sleep and recovery, benefits, and professional support each have their own optional context question. Unsure goes directly to support preference. Marvin acknowledges the selected answer or the choice to skip. Progress shows up to five steps before intent is confirmed, then uses the actual four- or five-step path. Sample exploration has two steps.

Back restores committed choices on the existing path. Confirming a different answer or skipping a previously answered question discards all later choices. Start over clears the whole in-memory journey. Guided onboarding stops after support preference. Care options, the clinical-review fixture and mock handoffs are scoped to M3.
## Events
discovery_started, question_viewed, response_selected, optional_skipped, answer_changed, discovery_completed, options_presented, option_selected, mock_handoff, safety_override, reset. Payload: event name, synthetic session ID, node/option IDs, timestamp; no raw health text or external transmission. Real deployment requires approved clinical screening, consent, data handling and service integration.
