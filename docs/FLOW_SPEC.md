# Current flow specification

This document describes the frozen prototype. Earlier routing, questions and milestone rationale are recorded in the [decision log](DECISIONS.md), [actual prompt diary](PROMPT_DIARY.md), [M3.1 proposal](M3_1_PROPOSAL.md), and Git history.

## Entry and member lifecycle

| State or action | Current behavior |
|---|---|
| New sample member | **Explore your support options** offers **Start with Marvin** and **Compare support options**. Direct comparison shows education immediately. **Help me decide** enters guided discovery. |
| Existing member | **Your member home** offers **Explore care options**. A sample account shows a current Marvin therapist only when its record establishes that relationship. |
| Returning member | **Continue where I left off** resumes the confirmed step. **Start fresh** drops the navigation draft and any unsubmitted assessment. |
| Close | **Close care discovery** opens **Leave care discovery?**. **Keep exploring** dismisses it. **Save and exit** returns home and preserves confirmed progress. Unconfirmed form edits are discarded. |
| Submitted or released | A pending submission, original finding, and re-review flag stay with their fictional account after save, resume or start fresh. A restart never submits a new assessment. |
| Back and edits | Back revisits prior steps. Changing an answer discards incompatible downstream navigation. Material clinical edits preserve the submitted snapshot and trigger review of the changed context. |
| Urgent scenario | The urgent flag overrides account and journey controls and displays urgent resources. |
| Presenter controls | Fixture changes switch fictional accounts. Returning to a fixture restores its account state within the tab. Reload clears the demo data. |

## Discovery and pathway routing

The three comparison cards are **Self-guided CBT**, **1:1 therapy** and **Medication management**. **Access and coverage** opens the full access and cost details. A card opens education without an assessment. Guided discovery asks the member’s intent. Therapy and medication intent lead to their respective education screens. Benefits leads to comparison. Unsure asks concerns and goals before offering relevant education.

### CBT and additional support

1. Choosing **Try tools on my own** leads to optional CBT motivation and then **Explore self-guided CBT**.
2. **Preview a CBT resource** opens the simulated resource directly unless an established assessment finding requires review. An unrelated pending submission stays on file and does not block ordinary CBT.
3. **Explore more support** is available on CBT education and the CBT overview. Its prompt is **“Unsure if self-guided CBT is enough?”** It opens **What would help you next?** with no suggested answer.
4. **I need more support than self-guided tools alone** offers the assessment introduction and existing guided questions. **Compare my support options** returns to education. **Try a self-guided resource for now** follows ordinary CBT access. A member can use Back to change the decision without starting over.
5. **Before you take this step** explains the additional-support assessment with “Share what’s missing so a simulated clinician can review what support to explore next.” **Start sample assessment** begins the questions. Prior confirmed concerns are reused, followed by relevant context. Submitted answers can be inspected in **Your assessment answers**.
6. **Check simulated review** can reveal a fictional reviewer finding only after submission. Further review routes to an access-team request or to a confirmed Marvin therapist as appropriate. A no-follow-up finding in the additional-support branch returns to comparison. The demo derives no diagnosis, medication suitability or clinical finding from intake answers.

There is no scenario flag that requires assessment for initial CBT access. The primary and existing-Marvin-therapist fixtures still supply the fictional psychiatric-review response after submission. This illustrates one possible review outcome without asserting a production CBT access policy. [Marvin’s description of self-service exercises and clinician-led therapy](https://www.meetmarvin.com/informed-consent-for-psychotherapy-therapist-disclosure)

### Questions in the current build

| Key | Heading and when shown | Responses |
|---|---|---|
| `intent` | **What would you like help with today?** At guided entry. | `independent` Try tools on my own, `therapy` Talk with a therapist, `medication` Get help with medication questions, `unsure` Figure out where to start, `benefits` Find out what my benefits cover. |
| `motivation` | **What appeals to you about self-guided support?** Optional after independent intent. | `independence` I prefer to work independently, `readiness` I’m not ready to meet with someone yet, `time` I need something that fits my schedule, `cost` Cost is a concern, `complementary` I want something alongside my current care, `browsing` I’m browsing for now. |
| `support_need` | **What would help you next?** Only after Explore more support from CBT. | `additional` I need more support than self-guided tools alone, `compare` Compare my support options, `resource` Try a self-guided resource for now. |
| `concerns` | **What’s been on your mind?** On unsure discovery or an explicitly started assessment without a prior answer. Multi-select. | `work_stress` Work stress, `anxiety` Worry or anxiety, `low_mood` Low mood, `sleep` Trouble sleeping, `personal_challenges` Personal challenges, `other` Something else, `difficult_experiences` Coping with a difficult experience, `existing_concern` An ongoing mental health concern, `prefer_not` Prefer not to answer. Declining is exclusive. |
| `goal` | **What are you hoping Marvin can help with today?** After unsure concerns. | `resource` Try something I can do on my own, `talk` See what talking with a therapist would involve, `benefits` See what’s included in my benefit, `orientation` Help me choose a first step. |
| `impact` | **How have these concerns affected your day-to-day activities?** Optional in assessment after a reported concern. | `little` My usual activities are unchanged, `somewhat` Some activities take more effort, `substantial` I’m having trouble keeping up with usual activities, `unsure` I’m unsure. |
| `support` | **What support are you using now?** Optional in assessment after a reported concern. Multi-select. | `cbt` Self-guided CBT tools, `therapy` 1:1 therapy, `medication` Mental health medication, `other_support` Another kind of support. `none` No current support, `unsure` I’m unsure and `prefer_not` Prefer not to answer are each exclusive. |
| `helpfulness` | **How is your current support working for you?** Optional after reported current support. | `meeting` It’s meeting my needs, `insufficient` It helps, but I still need more support, `not_helpful` It hasn’t been helpful, `changed` My needs have changed, `unsure` I’m unsure. |
| `medication` | **What would you like to do about medication?** After Explore access options from medication. | `information` Just learn how medication management works, `current` Ask about medication I already take, `access` Explore access to medication management. |
| `therapy_context` | **Which therapists are you working with?** When a therapy or review handoff requires missing relationship context. Multi-select. | `marvin` A Marvin therapist, `outside` A therapist outside Marvin, `current_unsure` A therapist I can’t identify here, `none` No current therapist, `prefer_not` I’d rather not say. The last two are exclusive. |
| `medication_context` | **Who is part of your care today?** When medication access requires missing relationship context. Multi-select. | Same therapists and decline choices as above, plus `prescriber` A clinician who prescribes my medication. `none` is labeled None of these. |
| Barrier and relevance | Optional. Learning and deferral offer **What would make the next step easier?** Outcome **More options** includes **Does this next step feel relevant?** | Barrier IDs `time`, `access_cost`, `first_step`, `privacy` on clinical paths, and `none`. Relevance IDs `yes`, `somewhat` and `not_quite`. Neither sets eligibility. |

## Assessment and handoffs

| Stage | Rules |
|---|---|
| Not started | Primary CBT preview is ordinary resource access. Primary therapy access and medication inquiry routes use the existing fictional assessment checkpoint. Information remains available without assessment. |
| In progress | **Start sample assessment** opens guided questions. Prior answered or declined concerns are reused. **Check what you’ll submit** offers an answer sheet. **Submit sample assessment** stores a snapshot. |
| Pending | The account retains its original submission. **Check simulated review** receives its fixture’s simulated reviewer response independently of the member’s answers. If unavailable, the state remains pending. Education remains available. |
| Result available | **Your sample assessment result** identifies the fictional finding. A psychiatric-review finding leads to **Talk with a clinician about a possible psychiatric assessment**. The action simulates a request for review. The finding establishes no indication for medication. |
| Re-review needed | A material change preserves the original submitted snapshot or released finding. An edited pending assessment stays on file. A later finding is marked for re-review. **Updated intake needs review** offers an updated review request. |
| Therapy | Access can simulate a new appointment or existing-therapist continuity. An established relationship changes the displayed handoff. |
| Medication information | Information opens education and asks no relationship questions. |
| Medication access | Current-medication questions can surface a confirmed prescriber or the health plan. For program access, only a known Marvin therapist exposes **Ask my Marvin therapist about a referral**. An outside therapist and an existing prescriber can coexist. Outside and plan inquiries remain available without switching to Marvin therapy. The program’s Marvin therapist referral and ongoing therapy requirements apply to program access. [Marvin Help Center](https://www.marvin.support/article/39-does-marvin-prescribe-medication) |
| Completion | CBT, therapy slots, continuity, review and inquiries are simulated. They never create an actual booking, referral or message. |

### Sample handoff screens

First-time therapy shows **Meet your sample matches**, with Maya Ellis, LCSW and Jordan Park, LMFT as fictional profiles. Each choice includes a care focus and sample availability. The selected profile and time carry into the sample video visit confirmation. The profiles, credentials and times are illustrative.

CBT opens a fictional thought record. Existing therapy previews a portal message or conversation starter. Review and re-review preview what the request could say, while medication access previews a referral or current-prescriber question. Each finish names the action and explains what could happen next. **Return to member home** uses the existing save-and-exit behavior.

## Analytics and mobile fit

The browser-local inspector records discovery, option selection, assessment, request or handoff, and lifecycle events. **Explore more support** is a care interaction and its answer is a discovery response. Neither completes a handoff. `journey_exited`, `action_deferred`, `journey_resumed` and `journey_restarted` are separate. Only a completed mock handoff records `pathway_activated`. Actual revenue is always zero.

The inspector measures time to first useful care information, first care interaction, assessment submission and simulated activation. Elapsed time can include pauses in the same tab. Proposed recovery messaging requires opt-in, neutral text and a signed-in return to saved progress. It should suppress after opt-out, restart, completion or an urgent flag. The prototype sends no messages.

Standard screens keep the primary action in the tray and fit at 390 × 844. Concise pathway cards, compact concerns and contextual sheets preserve the available height. Small and enlarged-text layouts retain scrolling. See the [design spec](DESIGN_SYSTEM.md) and [test plan](TEST_PLAN.md).


## Production experiment boundary
The prototype demonstrates member-expressed unmet need followed by simulated review; it does not independently detect undisclosed clinical needs. A live pilot would start with optional guided discovery alongside direct pathway access and apply approved safety/screening requirements consistently across comparison groups. The production growth metrics and future nurture concepts are defined in [growth measurement and rollout](GROWTH_MEASUREMENT.md), not implemented by the inspector.
