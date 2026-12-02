# Flow specification

The M5 section defines the final prototype. The progressive profiling section describes the preceding baseline. The original flow and prior milestone sections are historical reference. See the [earlier M3.1 specification](M3_1_PROPOSAL.md) for the previous rationale.

## M5 final flow and measurements

CBT-first and unsure guided entry ask **What are you hoping Marvin can help with today?** The choices are **Find a tool for something I’m dealing with** for CBT-first or **Try something I can do on my own** for unsure (`resource`), **See what talking with a therapist would involve** (`talk`), **See what’s included in my benefit** (`benefits`), and **Help me choose a first step** (`orientation`). Therapy, medication and benefits intent keep their short paths.

For ordinary cases, orientation offers **What would help you take a next step?** with **See a self-guided tool** (`resource_preview`), **See what happens at a first therapy visit** (`therapy_preview`), **Understand access and cost** (`access_cost`), and **Keep the guidance broad** (`general`). This question is optional. The choices steer the educational overview or surface access information. When the member remains unsure, Marvin introduces the comparison as **Start with what feels useful** and explains where each option can lead. A later informed choice still takes precedence. The two reviewed fixtures retain deeper conditional intake and clinician precedence. A benefits-only goal still takes the short path through assessment.

The fictional assessment remains required across paths and urgent support still overrides entry. Changed substantive clinical context is flagged for re-review, and the original fictional result stays as recorded.

The care cards identify no-cost CBT under the sample benefit, possible coverage and copay for clinical care, and the Marvin therapist referral and continued therapy requirement for the medication management program. The case study shows no individual eligibility, price or booking confirmation from a live system. [Marvin therapy benefits](https://www.marvin.support/article/40-how-does-payment-work) · [Medication management referral guidance](https://www.marvin.support/article/39-does-marvin-prescribe-medication)

The inspector reports three elapsed demo times from entry for the latest run per scenario. **Time to care options** ends at first presentation. **Time to first interaction** ends at the first explicit care option or readiness action, including Maybe later. **Time to pathway activation** ends at the first completed simulated handoff. Initial answers, assessment acknowledgment and optional inline profiling carry no interaction or activation credit. Question count stops at the first care interaction. A simulated activation carries zero actual revenue.

## Progressive profiling

This section defines the current flow. Earlier sections record prior milestones.

| Journey | Questions before the required assessment | First useful screen after assessment |
|---|---|---|
| Independent tools | Intent only. | **Explore self-guided CBT** with a resource preview, learning and comparison. |
| Therapy | Intent and **Are you already working with a therapist?** Choices **Yes, a Marvin therapist** (`marvin`), **Yes, a therapist outside Marvin** (`outside`), **I have a therapist and I’m not sure** (`current_unsure`), **No current therapist** (`none`), **I’d rather not say** (`prefer_not`). | New therapy preview or current-therapist follow-up. An undisclosed relationship does not establish an existing provider. |
| Medication questions | Intent and **Is there anything you’d like help with around medication?** Ask the therapist question only for discussing medication or finding a prescriber. Questions about current medication can use a current-prescriber inquiry. | Medication access preview using the applicable inquiry and referral options. |
| Exploring benefits or unsure | Intent only. Direct comparison starts at assessment. | Unranked comparison. Benefits intent also shows access and cost help. Choosing a card opens pathway detail. |
| Main or existing-therapist review case | Intent plus the conditional detailed intake below. A known intent can skip optional timeline context. | Informed choice and clinician review. The deeper disclosure and review sequence illustrates a case with a predefined reviewed record. |
| Urgent | Zero questions. | Urgent support. |

Duration, frequency and impact belong to the two clinician-review fixtures and appear only when the member reports a named concern. They provide a timeline for the clinician-reviewed example and its re-review check. General support and helpfulness questions also belong to that detailed branch. Helpfulness requires reported active support. Provider and medication context appear only when relevant to reported care or the support request. Benefits intent skips discovery even in the reviewed case. The review outcome remains available and offers comparison. The short paths collect context that can affect the immediate handoff. If a comparison visitor chooses therapy or medication access, ask the applicable context only after they choose the primary action. Further profiling is deferred to future engagement.

**Required safeguards.** Both entry paths stop at the fictional assessment, including CBT and benefits. The urgent override comes first. Clinician-reviewed status and re-review retain priority over preferences. Unknown remains unknown. Selecting a clear initial intent opens an overview after assessment and carries no clinical weight. Members can compare options and make a different informed choice.

**Readiness and barriers.** Outcome screens replace standalone readiness questions with a meaningful primary action, **Learn what to expect**, and **Maybe later**. Proceed, learn and defer are distinct signals. **What would make the next step easier?** is optional within learning or after deferral and keeps the pathway-specific choices. **What makes self-guided support appealing right now?** is an optional disclosure on the CBT outcome. Neither optional answer blocks action. The nurture flow remains future work.

**Inspector measurements.** Show the latest observed run per scenario in the local inspector. Count distinct standalone questions shown before the first action, excluding the required assessment acknowledgment and optional inline questions. Time runs from the entry CTA to the first explicit comparison choice, request to learn or compare, or opening a simulated handoff. It reflects elapsed time in this demo, including time spent reading. A defer signal and an optional profile answer carry no first-action credit. Prior scenario summaries stay in this tab for comparison while raw events remain scoped to the current run. Reload clears both.

## Final flow corrections and M4

This section supersedes the earlier pre-M4 specification where the two differ. The earlier section records the previous implementation. Both ordinary entries require the assessment screen. Urgent support still stops the flow first.

### Updated questions and flow

| Node | Exact copy and response IDs | Rule |
|---|---|---|
| `intent` | **What would you like help with today?** Try tools on my own (`independent`), Talk with a therapist (`therapy`), Get help with medication questions (`medication`), Figure out where to start (`unsure`), Find out what my benefits cover (`benefits`). | Guided entry. The first three intents offer **Skip optional context** on the first context screen. |
| `concerns` | **What’s been on your mind?** Stress from work or shifts (`work_stress`), Worry or anxiety (`anxiety`), Feeling down or low (`low_mood`), Trouble sleeping or resting (`sleep`), Coping with a difficult experience (`difficult_experiences`), Challenges in my personal life (`personal_challenges`), An ongoing mental health concern (`existing_concern`), Something else (`other`), Prefer not to answer (`prefer_not`). | Multi-select. The decline option is exclusive. Named concerns open duration, frequency and functional impact. The one-action optional shortcut proceeds to current support. |
| `frequency` | **In the past two weeks, how often have these concerns come up?** A few days or less (`few_days`), Several days (`several_days`), Most days (`most_days`), Every day (`every_day`), I’m unsure (`unsure`). | Optional after duration. Appears as a separate timeline field in intake and handoff prep. |
| `impact` | **How have these concerns affected your day-to-day activities?** My usual activities are unchanged (`little`), Some activities take more effort (`somewhat`), I’m having trouble keeping up with usual activities (`substantial`), I’m unsure (`unsure`). | Optional after frequency. Functional impact can personalize the scheduling barrier. |
| `support` | **What support are you using now?** Self-guided CBT tools (`cbt`), 1:1 therapy (`therapy`), Mental health medication (`medication`), Another kind of support (`other_support`), No current support (`none`), I’m unsure (`unsure`), Prefer not to answer (`prefer_not`). | Multi-select. No support, unsure and decline are each exclusive. Any support opens helpfulness. Therapy opens provider. Medication opens medication questions. |
| `cbt_reason` | **What makes self-guided support appealing right now?** I prefer to work independently (`independence`), I’m not ready to meet with someone yet (`readiness`), I need something that fits my schedule (`time`), Cost is a concern (`cost`), I want something alongside my current care (`complementary`), I’m browsing for now (`browsing`). | Optional after an explicit, first CBT selection. The answer is a future nurture signal and carries no clinical weight. |
| `assessment` | **Review your intake summary** with separate **What you shared** and **Fictional assessment record** sections. When applicable show **Updated intake needs review** and “Your reported context differs from the sample record. A clinician would review the updated information. The sample result stays as recorded.” | A changed substantive answer about concerns, duration, frequency, functional impact, active support or support helpfulness against a recorded baseline requires re-review. Skips, uncertainty, preferences, provider identity and readiness carry no clinical weight. Unknown stays unknown. |

Use the existing duration, helpfulness, provider, medication, informed preference, readiness and barrier questions where relevant. The three care cards state what the service involves, access, and expected commitment. CBT is independent and can be explored without an appointment in the demo. Therapy involves individual appointments and agreeing on timing with a therapist. Medication management involves prescriber assessment and possible follow-up, with a Marvin therapist referral and continued Marvin therapy for that program. [Marvin medication management](https://www.marvin.support/article/39-does-marvin-prescribe-medication) · [Marvin therapy access](https://www.marvin.support/article/36-what-happens-after-i-sign-up)

### Final routing and scenarios

1. Safety overrides all ordinary options. A recorded psychiatric review still takes precedence. If a reviewed record calls for no additional follow-up and the reported clinical context materially changes, route to an updated-intake review simulation. This requests review of new information and leaves the original result as recorded.
2. The informed pathway choice determines ordinary routing. An existing therapist changes fulfillment for selected therapy or medication access. Having a therapist never sends someone who chooses CBT to therapy.
3. The default `review` case is newly enrolled and has tried self-guided CBT. They use self-guided tools, lack a Marvin therapist, initially want CBT and have a fictional clinician-reviewed record calling for possible psychiatric assessment. The primary handoff simulates asking for clinician review through an access team. The `review_existing` case retains an existing Marvin therapist and routes the clinical review request through that therapist. Other fixtures retain the purposes documented below.
4. Unresolved preference shows equal options. Readiness changes CTA emphasis, and members can keep learning and take action. The optional CBT answer supports future nurture. Future outreach can respond to reported helpfulness, changing needs, readiness and barriers. Inactivity alone carries no clinical inference.

### M4 local analytics inspector

The separate inspector sits under Demo controls and shows the current anonymous run in memory. It records accepted navigation and answers using allowlisted IDs. It tracks education, self-guided activation, therapy access, care continuity, clinical review, referral inquiries and simulated scheduling. All categories refer to demo actions. Actual revenue stays zero and would require a verified eligible completed billable service. The inspector captures no free text, clinical notes or real patient identifiers. A reset or fixture change clears the preceding run. The spec below defines the original flow for reference.

Count **Education** when opening comparison, choosing a comparison card or requesting learning. Opening a new therapy handoff counts **Therapy access**. Confirming a fictional slot counts **Simulated scheduling**. Completing the resource preview counts **Self-guided activation**. Completing a current therapist follow-up counts **Existing care continuity**, except a referral topic counts **Referral inquiries**. Medication inquiries count as **Referral inquiries**. Completed psychiatric or updated-intake review requests count as **Clinical review**.

The log includes timestamps, step IDs, choice IDs, outcome IDs and a synthetic run ID shown in the inspector. Entry, question view, committed answer, changed answer, skip, outcome, handoff and relevance events belong to the member stream. Fixture changes, fixed assessment status, urgent stops and reset belong to the demo stream. The earlier event vocabulary below remains a reference. Browser storage and network endpoints are outside this prototype.

## Pre-M4 triage correction

### Exact questions and display conditions

**Continue** commits the selected answer. **Skip this question** is available for duration, impact and barriers. Scripted defaults are editable and belong to the selected fictional case. Direct comparison starts at the assessment. A standard or unknown result leads to three equal options. A flagged result opens review readiness, with the comparison available from the outcome. **Back** restores committed choices. Changing a choice clears dependent answers and actions.

| Node | Question and response IDs | Display condition and downstream purpose |
|---|---|---|
| `intent` | **What would you like help with today?** Independent tools (`independent`), 1:1 therapy (`therapy`), Medication questions (`medication`), I’m unsure where to start (`unsure`), Exploring my benefits (`benefits`). | First on guided entry. Medication questions open the medication context branch. Benefits with no named concern goes straight to assessment and shows access help on comparison. Intent never decides clinical suitability. |
| `concerns` | **What’s been on your mind?** Work stress (`work_stress`), Anxiety (`anxiety`), Low mood (`low_mood`), Sleep (`sleep`), Difficult experiences (`difficult_experiences`), Personal challenges (`personal_challenges`), An existing mental health concern (`existing_concern`), Other (`other`), Prefer not to answer (`prefer_not`). Select all that apply. Prefer not to answer is exclusive. | All guided journeys. Named concerns open duration and impact and appear in the member-reported intake summary. Other and prefer not alone bypass those questions. |
| `duration` | **How long have these concerns been on your mind?** Less than a month (`under_month`), One to five months (`one_to_five_months`), Six months or longer (`six_months_plus`), I’m unsure (`unsure`). | Named concerns only. The selected timeline appears in intake and helps the member prepare for a handoff conversation. |
| `impact` | **How much have these concerns affected your daily life?** A little or not at all (`little`), Somewhat (`somewhat`), Often or substantially (`substantial`), I’m unsure (`unsure`). | Named concerns only. Appears in intake. Substantial reported impact makes the scheduling barrier more specific. It carries no clinical weight. |
| `support` | **Are you receiving mental health support now?** Seeing a therapist (`therapy`), Taking mental health medication (`medication`), Both therapy and medication (`both`), Another kind of support (`other_support`), No current support (`none`), I’m unsure (`unsure`), Prefer not to answer (`prefer_not`). | Guided paths except benefits with no named concern. Active support opens helpfulness. Therapy opens provider identity. Reported medication opens medication context. |
| `helpfulness` | **How is your current support working for you?** It’s meeting my needs (`meeting`), It helps, but I still need more support (`insufficient`), It hasn’t been helpful (`not_helpful`), My needs have changed (`changed`), I’m unsure (`unsure`). | Active support only. Insufficient, unhelpful or changed support opens medication context and prioritizes an existing therapist follow-up when there is an established therapist and no higher-priority review. |
| `provider` | **Who provides your therapy?** My Marvin therapist (`marvin`), A therapist outside Marvin (`outside`), I’m unsure (`unsure`). | Therapy or both. Sets current-therapist versus new-access handoff and which medication inquiry options are available. Unsure does not imply Marvin. |
| `medication` | **Is there anything you’d like help with around medication?** Discuss whether medication might be an option (`discuss`), Ask about medication I’m already taking (`current`), Find out how to reach a prescriber (`access`), I’m unsure (`unsure`), Nothing right now (`none`). | Medication intent, reported current medication, or unmet/changed current support. Shapes access choices and the conversation preview, never clinical suitability. |
| `assessment` | **Review your intake summary**. **What you shared** shows structured member answers. **Fictional assessment record** shows a prepared record and **Clinician-reviewed result**. **Continue to care options** (`continue`). | Required before ordinary care. The record is prefilled, read-only and independent of edits to member answers. There is no load button. The unknown result states “Clinical status is unknown in this sample. A clinician-reviewed result is unavailable.” |
| `preference` | **Which pathway would you like to explore?** Self-guided CBT (`cbt`), 1:1 therapy (`therapy`), Medication management (`medication_management`), I’d like to compare first (`compare`). | Guided after assessment. Show all three explanations and access conditions on the choices. Comparison is unranked and a later explicit choice supersedes earlier uncertainty. |
| `readiness` | **How ready are you to try a self-guided resource?** / **How ready are you to explore a first therapy visit?** / **How ready are you to talk with your current therapist?** / **How ready are you to ask about medication access?** / **How ready are you to ask for clinician review?** Responses I’m ready to take a next step (`ready`), I’d like more information first (`need_info`), I’m just exploring for now (`browsing`). | Ask once per selected next step. Ready emphasizes action. The other states emphasize learning and offer barriers. Access remains available in the same session. |
| `barrier` | **What would make it easier to take that step?** Scheduling (`time`) uses **Finding time for a self-guided resource** for CBT, **Finding a time that works** for care, or **Finding a time around my daily responsibilities** for care after substantial impact. **Understanding access or cost** (`access_cost`) for all paths. **Seeing what the resource looks like** (CBT), **Knowing what happens in a first visit** (new therapy), **Knowing how to bring this up with my therapist** (existing therapy), **Understanding the referral process** (medication), or **Knowing what clinician review involves** (review), all `first_step`. **Knowing how my information is used** (`privacy`) for care pathways. **Nothing right now** (`none`) or **Skip this question**. | Need-info or browsing only. Changes the practical help shown next to the CTA. |

### Routing and service access

1. **Safety** runs first. An urgent fixture displays the U.S. 911/988 stop immediately for any entry. It blocks member transitions until the presenter changes the fixture in **Demo controls**.
2. **Clinician-reviewed result** is one of `psychiatric_review`, `reviewed_no_followup`, or `unknown`. Only the predefined reviewed result can request additional psychiatric review. Review remains primary even with an explicit CBT preference. Alternatives from review are educational. A reviewed record with no added follow-up carries no eligibility decision. Unknown stays unknown.
3. **Existing relationship** shapes nonurgent handoffs. Unmet or changed support with a therapist offers a current-therapist follow-up first. An explicit therapy preference also uses the existing therapist when reported. A Marvin relationship can preview a member-portal message. Outside or unspecified therapy routes to a conversation with the current therapist. Changed needs or unhelpful therapy offers a topic for asking about a different therapist. New therapy previews scheduling separately.
4. **Informed preference** guides exploration when no higher-priority action applies. Unresolved interest shows three equal cards. The latest explicit selection takes effect. Initial intent and member concerns never establish clinical suitability.
5. **Readiness and operational access** shape emphasis and actions. Keep both information and access available in the same session. A reported medication question points to the current prescriber where applicable. Marvin program access is therapist-referred with ongoing Marvin therapy. An active Marvin therapist can receive a simulated referral inquiry. Other members can preview asking their health plan, current provider or Marvin support about access. Direct psychiatric booking and real requests are outside the demo. [Marvin medication program](https://www.marvin.support/article/39-does-marvin-prescribe-medication) · [Marvin therapy access](https://www.marvin.support/article/36-what-happens-after-i-sign-up)

**Pathway explanations.** Self-guided CBT previews opening a resource based on cognitive behavioral therapy. 1:1 therapy explains individual conversations with a therapist and current or new therapist access. Medication management explains assessment and follow-up with a qualified prescriber and Marvin’s referral process. Clinician review is an access step that may lead to psychiatric assessment. The primary scenario’s copy explains that additional assessment could clarify next steps while preserving the member’s CBT interest and uncertainty about medication.

### Simulated action IDs

| Destination | Actions and conditions |
|---|---|
| CBT resource | **Simulate opening the resource** (`open_resource`). |
| New therapy | **Wednesday at 4:30 p.m.** (`midweek`) or **Saturday at 10:00 a.m.** (`saturday`), then **Simulate booking**. |
| Current therapy | `contact_marvin_therapist` for reported Marvin therapy, otherwise `contact_current_therapist`. Show **Ask about working with a different therapist** (`ask_about_therapy_change`) after changed needs or unhelpful support. Show **Ask about medication referral options** (`ask_therapist_about_access`) with an expressed medication question or preference. |
| Medication management | **Ask my current prescriber about my medication** (`ask_current_prescriber`) when currently taking medication and asking about it. **Ask my Marvin therapist about a referral** (`ask_marvin_therapist`) for reported Marvin therapy. **Ask my current therapist about referral options** (`ask_current_provider`) for other or unspecified existing therapy. **Ask my health plan about referral options** (`ask_health_plan`) and **Ask Marvin support how to access the program** (`ask_marvin_access`) are general access inquiries. |
| Clinician review | **Simulate asking my Marvin therapist for review** (`request_marvin_review`) for reported Marvin therapy. Otherwise **Simulate a review request** (`request_review`). |
| Optional relevance | **Does this next step feel relevant?** Yes (`yes`), Somewhat (`somewhat`), Not quite (`not_quite`). Available after a specific next step is shown. |

### Scenario expectations

| Fixture | Prefilled case and expected result |
|---|---|
| `review` (default) | Starts with independent tools, ongoing work stress and anxiety, substantial impact, and therapy from Marvin that helps but is insufficient. Unsure about medication and selects CBT after intake. The fixed reviewed record asks for further psychiatric review. The mock request goes through the existing Marvin therapist. |
| `independent` | Chooses independent tools, sleep concern and no current support. The sample reviewed result flags no additional review. Selecting CBT offers a simulated resource entry. |
| `therapy` | Chooses 1:1 therapy, reports personal challenges and no current therapist. The sample reviewed result flags no additional review. Selecting therapy offers a mock first-visit slot. An edited established therapist answer uses current-provider access. |
| `medication` | Explicit medication questions and reported access interest. Clinical status is unknown. Exploring medication management offers a referral or access inquiry. |
| `unsure` | Initial intent and informed choice are unresolved. Clinical status is unknown. Comparison stays neutral until an explicit selection. |
| `urgent` | Opens the urgent stop before ordinary entry. |

### Actions, measurement and future nurture

Educational actions include comparison, pathway details, and opening the sample CBT resource. Access actions include mock therapist contact, therapy booking, referral inquiry, and clinician review. Simulation completion records the action and kind locally. Revenue requires a verified eligible completed billable service in production. M4 can instrument these distinctions after review.

Future nurture can respond to explicitly reported helpfulness, changing needs, readiness and barriers. Inactivity may justify a non-clinical engagement check with appropriate consent. It provides no evidence of clinical deterioration. The present demo ends at the simulated action.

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

This section records behavior at the end of M2. See the M3 section below for current behavior.

Both entries open the fictional scenario picker. Sam and Alex use the preset standard gate. Jordan uses the preset urgent-support gate and sees U.S. resources immediately. The scenario flag determines which gate appears. Guided entry proceeds to intent after the standard gate. Sample exploration goes directly from the standard gate to the M2 stopping point.

Work stress, sleep and recovery, benefits, and professional support each have their own optional context question. Unsure goes directly to support preference. Marvin acknowledges the selected answer or the choice to skip. Progress shows up to five steps before intent is confirmed, then uses the actual four- or five-step path. Sample exploration has two steps.

Back restores committed choices on the existing path. Confirming a different answer or skipping a previously answered question discards all later choices. Start over clears the whole in-memory journey. Guided onboarding stops after support preference. Care options, the clinical-review fixture and mock handoffs are scoped to M3.
## M3 implementation

This section records the state at M3. The [M3.1 specification](M3_1_PROPOSAL.md) supersedes the default routing and handoffs below.

Once the standard gate is passed, guided entry uses the member’s selections and sample exploration uses the selected scenario’s preset intent, context and preference. The suggestion explains its relevance using the available context and acknowledges the preference. The primary CTA opens a simulated experience. Alternative previews and optional relevance feedback are available on the suggestion screen.

Routing checks the urgent flag first. Riley’s preset result represents an approved screening only within the fictional story and suggests clinical review even when the member prefers CBT. The demo does not administer a screening or compute a score. In standard fixtures, an explicit preference for self-guided or human support sets the primary suggestion. A professional-support intent defaults to therapy when the preference is open, and the remaining cases start with a short CBT preview.

The mock handoffs show a fictional CBT exercise, sample therapy slots, what a clinician review could involve, or questions for a benefits check. Marvin’s public resources support the concepts of self-service exercises, scheduling and benefits checks. The clinical-review handoff is a case-study proposal. [Marvin platform disclosure](https://www.meetmarvin.com/informed-consent-for-psychotherapy-therapist-disclosure) · [Marvin scheduling and benefits help](https://www.marvin.support/article/36-what-happens-after-i-sign-up)

Back restores the previous simulation choices. Editing an earlier answer clears dependent outcomes, handoffs and feedback. Feedback is optional and scoped to the current in-memory suggestion. Reopening a different preview from the same suggestion keeps the feedback.
## Events
discovery_started, question_viewed, response_selected, optional_skipped, answer_changed, discovery_completed, options_presented, option_selected, mock_handoff, safety_override, reset. Payload: event name, synthetic session ID, node/option IDs, timestamp; no raw health text or external transmission. Real deployment requires approved clinical screening, consent, data handling and service integration.
