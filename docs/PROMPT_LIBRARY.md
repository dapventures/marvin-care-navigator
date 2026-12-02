# Proposed implementation prompts
These are drafts, not historical prompts. Record actual submitted versions and outcomes in PROMPT_DIARY.md.
1. **Scaffold / context engineering:** Read AGENTS.md and docs. Set up the frontend and run commands. Keep it lightweight, no backend or live AI. Don't build extra features.
2. **Visual grounding:** Build the mobile shell using our design tokens and Marvin references. Warm and professional, not a generic wellness app. Show me the result before expanding the flow.
3. **Spec-driven build:** Implement the guided onboarding from FLOW_SPEC.md. Use selectable responses, conditional questions and contextual acknowledgments. No free text.
4. **State architecture:** Separate question config and branching from UI. Make back, edit, optional skip and reset predictable; test stale answers.
5. **Examples:** Build the fictional CBT, therapy, clinical review and urgent scenarios. Explain options and mock handoffs; don't diagnose or invent clinical thresholds.
6. **Adversarial review:** Try to bypass safety with skip, back and direct explore. Fix failures and document what remains unvalidated.
7. **Instrumentation:** Add local events using the spec. No network or real member data. Verify events match actions.
8. **Visual iteration:** Check small screens, hierarchy, spacing and keyboard focus. Make it feel like a guide, not a survey. Keep scope unchanged.
9. **Evaluation:** Run the build and tests in TEST_PLAN.md. Report actual results and blockers; don't claim tests you couldn't run.
10. **Scope review:** Compare implementation with MoSCoW backlog. Remove unnecessary scope only after review.
11. **Documentation:** Update README, actual prompt diary, decisions and backlog. Separate working behavior, simulations and future ideas.
12. **Final critique:** Review as an engineering and clinical lead; identify production blockers and overclaims. Keep the demo explicitly fictional.
