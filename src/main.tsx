import { useEffect, useReducer, useRef, useState, type Dispatch, type Ref } from 'react'
import { createRoot } from 'react-dom/client'
import { initialDemo, reduceDemo, type DemoCommand } from './analytics'
import { AnalyticsInspector } from './AnalyticsInspector'
import { ContextSheet, MobileShell, ScreenActions } from './MobileShell'
import {
  barrierHelp, feedbackChoices, getBarriers, getCareCopy, getHandoffChoices, isPathway, isReview, learningCopy, pathwayChoices, pathways,
  type Destination, type Feedback,
} from './care'
import { entryChoices, type Choice, type Answer, type IntakeStep, type Question } from './guide'
import { fixtures, getFixture, type FixtureId } from './fixtures'
import {
  currentVisit, getConfirmedAnswer, getDestination, getIntakeSummary, getQuestion, getSignals,
} from './onboarding'
import './styles.css'

function GuideIllustration() {
  return (
    <div className="illustration" aria-hidden="true">
      <div className="orbit orbit-outer" />
      <div className="orbit orbit-inner" />
      <span className="spark spark-large">✦</span>
      <span className="spark spark-small">✦</span>
      <span className="orbit-dot" />
      <div className="guide">
        <div className="guide-face">
          <span className="guide-eye" />
          <span className="guide-eye" />
          <span className="guide-smile" />
        </div>
      </div>
    </div>
  )
}


const comparisonCopy: Record<string, { detail: string; access: string; commitment: string }> = {
  cbt: {
    detail: 'Use CBT tools at your own pace.',
    access: 'No cost in this sample benefit. No appointment.',
    commitment: 'Work on your own schedule.',
  },
  therapy: {
    detail: 'Talk one-on-one with a therapist.',
    access: 'Explore a first visit or follow up. Check coverage and copay.',
    commitment: 'Set aside time for appointments.',
  },
  medication_management: {
    detail: 'Discuss medication options with a prescriber.',
    access: 'A Marvin therapist referral is required. Check plan costs.',
    commitment: 'Continue Marvin therapy during the program.',
  },
}

function ChoiceContent({ choice }: { choice: Choice }) {
  return (
    <span>
      <span className="choice-label">{choice.label}</span>
      {choice.detail && <span className="choice-detail">{choice.detail}</span>}
      {choice.access && <span className="choice-detail"><strong>Access</strong> {choice.access}</span>}
      {choice.commitment && <span className="choice-detail"><strong>Commitment</strong> {choice.commitment}</span>}
    </span>
  )
}

function QuestionControls({ question, answer, dispatch, submitLabel = 'Continue' }: {
  question: Question
  answer: Answer | undefined
  dispatch: Dispatch<DemoCommand>
  submitLabel?: string
}) {
  const [selected, setSelected] = useState(typeof answer === 'string' ? answer : '')
  const [checked, setChecked] = useState<readonly string[]>(Array.isArray(answer) ? answer : [])
  const singleChoice = question.choices.length === 1 ? question.choices[0] : undefined

  function toggle(id: string) {
    if (checked.includes(id)) setChecked(checked.filter((item) => item !== id))
    else if (question.exclusive?.includes(id)) setChecked([id])
    else setChecked([...checked.filter((item) => !question.exclusive?.includes(item)), id])
  }

  return (
    <form id="step-response" onSubmit={(event) => {
      event.preventDefault()
      if (question.multiple) dispatch({ type: 'multiple', choices: checked })
      else dispatch({ type: 'answer', choice: singleChoice?.id ?? selected })
    }}>
      {!singleChoice && (
        <fieldset className="choices" aria-labelledby="flow-heading" aria-describedby="question-prompt">
          {question.choices.map((choice) => (
            <label className="choice-card" key={choice.id}>
              <input type={question.multiple ? 'checkbox' : 'radio'} name="answer" value={choice.id}
                checked={question.multiple ? checked.includes(choice.id) : selected === choice.id}
                onChange={() => question.multiple ? toggle(choice.id) : setSelected(choice.id)} />
              <ChoiceContent choice={choice} />
            </label>
          ))}
        </fieldset>
      )}
      <ScreenActions>
        <button className="button primary" type="submit" form="step-response" disabled={!singleChoice && (question.multiple ? checked.length === 0 : !selected)}>
          {singleChoice?.label ?? submitLabel}
        </button>
        {question.optional && (
          <button className="button quiet" type="button" onClick={() => dispatch({ type: 'skip' })}>
            Skip this question
          </button>
        )}
      </ScreenActions>
    </form>
  )
}

function DemoControls({ fixture, dispatch }: { fixture: FixtureId; dispatch: Dispatch<DemoCommand> }) {
  const [draft, setDraft] = useState(fixture)
  const panel = useRef<HTMLDetailsElement>(null)

  return (
    <details className="demo-controls" ref={panel}>
      <summary>Demo controls</summary>
      <form onSubmit={(event) => {
        event.preventDefault()
        if (panel.current) panel.current.open = false
        dispatch({ type: 'fixture', fixture: draft })
      }}>
        <label htmlFor="demo-fixture">Fictional scenario</label>
        <select id="demo-fixture" value={draft} onChange={(event) => setDraft(event.target.value as FixtureId)}>
          {Object.entries(fixtures).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <button className="button secondary" type="submit">Apply scenario</button>
        <p>Scenarios suggest fictional answers for you to confirm or change.</p>
      </form>
    </details>
  )
}

function StepHeading({ title, heading }: {
  title: string
  heading: Ref<HTMLHeadingElement>
}) {
  return (
    <h1 id="flow-heading" tabIndex={-1} ref={heading}>
      {title}
    </h1>
  )
}

type Signals = ReturnType<typeof getSignals>
type Summary = ReturnType<typeof getIntakeSummary>

function IntakeDetails({ items }: { items: Summary }) {
  return (
    <dl className="intake-details">
      {items.map(({ label, value }) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  )
}

function AccessHelp({ barrier, destination, signals }: {
  barrier?: string | null
  destination?: Destination
  signals: Signals
}) {
  const help = barrier && barrierHelp[barrier]
  if (!help) return null
  return (
    <ContextSheet title={help.title}>
      <p>{barrier === 'first_step' && destination ? learningCopy(destination, signals) : help.body}</p>
    </ContextSheet>
  )
}

function OptionalProfile({ question, value, dispatch }: {
  question: Question
  value?: string
  dispatch: Dispatch<DemoCommand>
}) {
  return (
    <ContextSheet title={`${question.title} (Optional)`}>
      <fieldset className="choices inline-profile" aria-label={question.title}>
        {question.choices.map(({ id, label }) => (
          <label className="choice-card" key={id}>
            <input type="radio" name="barrier" checked={value === id}
              onChange={() => dispatch({ type: 'profile', choice: id })} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
    </ContextSheet>
  )
}

function CareOptions({ destination, signals, feedback, heading, dispatch }: {
  destination: Destination
  signals: Signals
  feedback?: Feedback
  heading: Ref<HTMLHeadingElement>
  dispatch: Dispatch<DemoCommand>
}) {
  const clinical = isReview(destination)
  const pathway = getCareCopy(destination, signals)
  const choose = (choice: string) => dispatch({ type: 'answer', choice })

  return (
    <>
      {clinical && <p className="guide-label">Clinical next step</p>}
      <StepHeading title={pathway.title} heading={heading} />
      {clinical && signals.preference === 'cbt' && (
        <p className="intro">You’re interested in self-guided CBT.</p>
      )}
      {clinical && signals.helpfulness === 'insufficient' && (
        <p className="intro">You shared that your current support helps and you still need more support.</p>
      )}
      <p className="intro">{pathway.description}</p>
      {isPathway(destination) && (
        <>
          <p className="intro">{pathways[destination].access}</p>
          <ContextSheet title="Access and time commitment">
            <p>{pathways[destination].access}</p>
            <p>{pathways[destination].commitment}</p>
          </ContextSheet>
        </>
      )}
      {destination === 'cbt' && signals.motivation === 'time' && (
        <p className="intro">You can explore a resource on your own schedule.</p>
      )}
      {destination === 'cbt' && signals.motivation === 'complementary' && (
        <p className="intro">You can explore a resource alongside care you already use.</p>
      )}
      <ScreenActions>
        {destination === 'cbt' && ['readiness', 'browsing'].includes(signals.motivation ?? '') ? (
          <>
            <button className="button primary" onClick={() => choose('learn')}>Learn what to expect</button>
            <button className="button secondary" onClick={() => choose('proceed')}>{pathway.cta}</button>
          </>
        ) : (
          <>
            <button className="button primary" onClick={() => choose('proceed')}>{pathway.cta}</button>
            <button className="button secondary" onClick={() => choose('learn')}>Learn what to expect</button>
          </>
        )}
        <button className="button quiet" onClick={() => dispatch({ type: 'defer' })}>Maybe later</button>
      </ScreenActions>
      <AccessHelp barrier={signals.motivation === 'cost' || signals.goal === 'benefits' || signals.intent === 'benefits' ? 'access_cost' : undefined}
        destination={destination} signals={signals} />
      <button className="button quiet compare-button" onClick={() => choose('compare')}>Compare support options</button>
      <ContextSheet title="Does this next step feel relevant? (Optional)">
        <fieldset className="choices" aria-label="Does this next step feel relevant?">
          {feedbackChoices.map(({ id, label: option }) => (
            <label className="choice-card" key={id}>
              <input type="radio" name="relevance" checked={feedback === id}
                onChange={() => dispatch({ type: 'feedback', choice: id })} />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>
      </ContextSheet>
    </>
  )
}

function CareHandoff({ destination, answer, signals, intake, heading, dispatch }: {
  destination: Destination
  answer?: Answer
  signals: Signals
  intake: Summary
  heading: Ref<HTMLHeadingElement>
  dispatch: Dispatch<DemoCommand>
}) {
  const pathway = getCareCopy(destination, signals)
  const question = {
    section: 'Simulated Marvin experience',
    title: pathway.handoffTitle,
    prompt: pathway.handoffIntro,
    choices: getHandoffChoices(destination, signals),
  }

  return (
    <>
      <p className="guide-label">{question.section}</p>
      <StepHeading title={question.title} heading={heading} />
      <p className="intro" id="question-prompt">{question.prompt}</p>
      {destination !== 'cbt' && intake.length > 0 && (
        <ContextSheet title="What you could bring up">
          <IntakeDetails items={intake} />
        </ContextSheet>
      )}
      <QuestionControls key={destination} question={question} answer={answer} dispatch={dispatch}
        submitLabel={destination === 'therapy' ? 'Simulate booking'
          : destination === 'existing_therapy' ? 'Simulate the follow-up' : 'Simulate this inquiry'} />
      <button className="button quiet compare-button" onClick={() => dispatch({ type: 'answer', choice: 'compare' })}>
        Compare support options
      </button>
    </>
  )
}

function App() {
  const [demo, send] = useReducer(reduceDemo, undefined, () => initialDemo(crypto.randomUUID()))
  const state = demo.flow
  const atHome = demo.surface === 'home'
  const dispatch: Dispatch<DemoCommand> = (action) => send({
    action,
    at: new Date().toISOString(),
    nextSessionId: action.type === 'fixture' ? crypto.randomUUID() : undefined,
  })
  const { step, answer, feedback } = currentVisit(state)
  const heading = useRef<HTMLHeadingElement>(null)
  const screen = useRef<HTMLElement>(null)
  const screenKey = `${demo.fixture}:${demo.surface}:${state.cursor}:${step}`
  const previousScreen = useRef(screenKey)
  const choose = (choice: string) => dispatch({ type: 'answer', choice })

  useEffect(() => {
    if (previousScreen.current === screenKey) return
    previousScreen.current = screenKey
    if (screen.current) screen.current.scrollTop = 0
    heading.current?.focus({ preventScroll: true })
  }, [screenKey])

  const signals = getSignals(state)
  const question = getQuestion(state)
  const confirmed = getConfirmedAnswer(state)
  const suggested = confirmed === undefined ? getFixture(demo.fixture).answers[step as IntakeStep] : undefined
  const destination = getDestination(state)
  const learning = step === 'learn' ? destination : undefined
  const assessment = state.assessment
  const guidedComparison = signals.goal === 'orientation'
  const accessHelper = signals.intent === 'benefits' || signals.goal === 'benefits' ? 'access_cost' : undefined
  const assessmentSummary = step === 'assessment_submit' ? getIntakeSummary(state) : []
  const finalChoice = destination && getHandoffChoices(destination, signals).find(({ id }) => id === signals.finalAction)

  const hasNavigation = !atHome && step !== 'urgent'
  return (
    <MobileShell
      onBack={hasNavigation && state.cursor > 0 ? () => dispatch({ type: 'back' }) : undefined}
      onSaveExit={hasNavigation ? () => dispatch({ type: 'account', visit: 'save_exit' }) : undefined}
      presenter={<>
        <DemoControls fixture={demo.fixture} dispatch={dispatch} />
        <AnalyticsInspector demo={demo} />
      </>}
    >
      <main className="screen-scroll" ref={screen}>
        <div key={screenKey} className="screen-enter">
        {atHome ? (
          <section className="flow-content" aria-labelledby="flow-heading">
            <div className="companion-avatar"><GuideIllustration /></div>
            <StepHeading title="Your member home" heading={heading} />
            <p className="intro">{demo.saved ? 'Your care discovery progress is saved for this demo session.' : 'Explore care options whenever it’s useful to you.'}</p>
            {state.recordedRelationships.includes('marvin') && <p className="intro">Your sample account has a current Marvin therapist.</p>}
            {assessment.status === 'pending' && <p className="intro">Your submitted sample assessment is still pending.</p>}
            {(assessment.status === 'result_available' || assessment.status === 're_review_needed') && (
              <p className="intro">Your sample assessment finding is kept separately from discovery progress.</p>
            )}
            <ScreenActions>
              {demo.saved ? (
                <>
                  <button className="button primary" onClick={() => dispatch({ type: 'account', visit: 'resume' })}>Continue where I left off</button>
                  <button className="button secondary" onClick={() => dispatch({ type: 'account', visit: 'restart' })}>Start fresh</button>
                </>
              ) : (
                <button className="button primary" onClick={() => dispatch({ type: 'account', visit: 'enter_discovery' })}>Explore care options</button>
              )}
            </ScreenActions>
          </section>
        ) : step === 'welcome' ? (
          <section className="welcome" aria-labelledby="welcome-heading">
            <div className="stage"><GuideIllustration /></div>
            <div className="welcome-content">
              <h1 id="welcome-heading" tabIndex={-1} ref={heading}>Explore your support options</h1>
              <p className="intro">Hi, I’m Marvin. I can help you understand the options and find a next step that feels manageable.</p>
              <ScreenActions>
                {entryChoices.map(({ id, label }, index) => (
                  <button key={id} className={index === 0 ? 'button primary' : 'button secondary'}
                    onClick={() => choose(id)}>{label}</button>
                ))}
              </ScreenActions>
            </div>
          </section>
        ) : (
          <section className="flow" aria-labelledby="flow-heading">
            <div className="flow-content">
              {step !== 'urgent' && (
                <div className="companion-avatar"><GuideIllustration /></div>
              )}
              {question && (
                <>
                  <StepHeading title={question.title} heading={heading} />
                  <p className="intro" id="question-prompt">{question.prompt}</p>
                  <QuestionControls key={`${demo.fixture}:${state.cursor}:${step}`} question={question} answer={confirmed === undefined ? suggested : confirmed} dispatch={dispatch} />
                </>
              )}

              {step === 'assessment_intro' && (
                <>
                  <StepHeading title="Before you take this step" heading={heading} />
                  <p className="intro">This demo uses fictional answers to show how a simulated assessment and clinician review could work.</p>
                  <ScreenActions>
                    <button className="button primary" onClick={() => choose('start_assessment')}>
                      {assessment.status === 'in_progress' ? 'Resume sample assessment'
                        : assessment.status === 'pending' ? 'Return to pending assessment'
                          : assessment.status === 'not_started' ? 'Start sample assessment' : 'Continue to assessment result'}
                    </button>
                    <button className="button quiet" onClick={() => choose('browse')}>Compare support options</button>
                  </ScreenActions>
                </>
              )}

              {step === 'assessment_submit' && (
                <>
                  <StepHeading title={(assessment.status === 're_review_needed' || (assessment.status === 'pending' && assessment.contextChanged)) ? 'Check your updated information'
                    : assessment.status === 'in_progress' ? 'Check what you’ll submit' : 'Review your submitted information'} heading={heading} />
                  {assessmentSummary.length > 0 ? <IntakeDetails items={assessmentSummary} />
                    : <p className="intro">You haven’t shared any assessment details.</p>}
                  <ScreenActions>
                    <button className="button primary" onClick={() => choose('submit_assessment')}>
                      {assessment.status === 'in_progress' ? 'Submit sample assessment'
                        : assessment.status === 'pending' ? 'Return to pending assessment' : 'Continue to assessment result'}
                    </button>
                  </ScreenActions>
                </>
              )}

              {step === 'assessment_pending' && assessment.status === 'pending' && (
                <>
                  <StepHeading title="Your sample assessment is pending" heading={heading} />
                  <p className="intro">The sample assessment was submitted for simulated clinician review.</p>
                  {assessment.contextChanged && <p className="intro">Your answers have changed since submission. The original submission stays on file, and the updated information will need review.</p>}
                  {assessment.checked && <p role="status">There’s no clinician-reviewed result available in this scenario yet.</p>}
                  <ScreenActions>
                    <button className="button primary" onClick={() => choose('check_assessment')}>Check simulated review</button>
                    <button className="button quiet" onClick={() => choose('browse')}>Compare support options</button>
                  </ScreenActions>
                </>
              )}

              {step === 'assessment_result' && (assessment.status === 'result_available' || assessment.status === 're_review_needed') && (
                <>
                  <StepHeading title={assessment.status === 're_review_needed' ? 'Updated intake needs review' : 'Your sample assessment result'} heading={heading} />
                  <section className="intake-panel" aria-labelledby="assessment-heading">
                    <h2 id="assessment-heading">{assessment.status === 're_review_needed' ? 'Original fictional clinician finding' : 'Fictional clinician-reviewed finding'}</h2>
                    <p>{assessment.finding === 'psychiatric_review'
                      ? 'Further clinician review to consider psychiatric assessment.'
                      : 'The sample record has no recommendation for additional clinical review.'}</p>
                  </section>
                  {assessment.status === 'result_available' && <p className="intro">The selected demo scenario supplies this finding.</p>}
                  {assessment.status === 're_review_needed' && (
                    <p className="intro">A clinician would need to review the updated information. The original sample finding stays as recorded.</p>
                  )}
                  <ScreenActions>
                    <button className="button primary" onClick={() => choose('continue')}>Continue to next step</button>
                  </ScreenActions>
                </>
              )}

              {step === 'urgent' && (
                <>
                  <StepHeading title="Get urgent support" heading={heading} />
                  <div className="resource-card">
                    <p>If you’re in immediate danger in the U.S., call <strong>911</strong>.</p>
                    <p>For crisis support, call or text <strong>988</strong>.</p>
                  </div>
                  <p className="intro">This demo does not monitor messages or contact emergency services.</p>
                </>
              )}

              {step === 'comparison' && (
                <>
                  <StepHeading title={guidedComparison ? 'Start with what feels useful' : 'Compare your support options'} heading={heading} />
                  <p className="intro">{guidedComparison
                    ? 'Here are the options and what each next step would involve.'
                    : 'Choose any option to see how it works.'}</p>
                  <div className="comparison-options">
                    {pathwayChoices.map((choice) => (
                      <button className="alternative-option" key={choice.id} onClick={() => choose(choice.id)}>
                        <span className={`pathway-icon pathway-${choice.id}`} aria-hidden="true" />
                        <ChoiceContent choice={{ ...choice, ...comparisonCopy[choice.id] }} />
                        <i className="row-chevron" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                  <AccessHelp barrier={accessHelper} signals={signals} />
                  <ScreenActions>
                    <button className="button primary" onClick={() => choose('guided')}>Help me decide</button>
                  </ScreenActions>
                </>
              )}

              {step === 'options' && destination && (
                <CareOptions destination={destination} signals={signals} feedback={feedback} heading={heading} dispatch={dispatch} />
              )}

              {learning && (
                <>
                  <StepHeading title={learning === 'review' ? 'What a clinician review involves' : getCareCopy(learning, signals).name}
                    heading={heading} />
                  <p className="intro">{learningCopy(learning, signals)}</p>
                  <ScreenActions>
                    <button className="button primary" onClick={() => choose('proceed')}>{getCareCopy(learning, signals).cta}</button>
                    <button className="button quiet" onClick={() => dispatch({ type: 'defer' })}>Maybe later</button>
                  </ScreenActions>
                  <OptionalProfile question={getBarriers(learning, signals.impact)} value={signals.barrier} dispatch={dispatch} />
                  <AccessHelp barrier={signals.barrier} destination={learning} signals={signals} />
                </>
              )}

              {step === 'deferred' && destination && (
                <>
                  <StepHeading title="Come back when you’re ready" heading={heading} />
                  <p className="intro">You can keep exploring or return to this next step in this session.</p>
                  <ScreenActions>
                    <button className="button primary" onClick={() => choose('return')}>Return to this option</button>
                    <button className="button secondary" onClick={() => choose('compare')}>Compare support options</button>
                    <button className="button quiet" onClick={() => choose('finish')}>Finish for now</button>
                  </ScreenActions>
                  <OptionalProfile question={getBarriers(destination, signals.impact)} value={signals.barrier} dispatch={dispatch} />
                  <AccessHelp barrier={signals.barrier} destination={destination} signals={signals} />
                </>
              )}

              {step === 'finished' && (
                <>
                  <StepHeading title="You can come back anytime" heading={heading} />
                  <p className="intro">Use Back to return to your options in this session.</p>
                </>
              )}

              {step === 'handoff' && destination && (
                <CareHandoff destination={destination} answer={answer} signals={signals} heading={heading} dispatch={dispatch}
                  intake={getIntakeSummary(state, ['concerns', 'impact', 'helpfulness', 'medication'])} />
              )}

              {step === 'complete' && (
                <>
                  <p className="guide-label">{destination === 'cbt' ? 'Resource preview complete' : 'Access simulation complete'}</p>
                  <StepHeading title="You’ve finished the preview" heading={heading} />
                  {destination === 'therapy' && finalChoice && (
                    <p className="intro">Simulated appointment: {finalChoice.label}</p>
                  )}
                  {destination === 'medication_management' && finalChoice && (
                    <p className="intro">Simulated inquiry: {finalChoice.label}. This preview did not send a request.</p>
                  )}
                  {destination === 'existing_therapy' && (
                    <p className="intro">The current-therapist follow-up was simulated within this preview.</p>
                  )}
                  {isReview(destination) && (
                    <p className="intro">The clinician review request was simulated within this preview.</p>
                  )}
                  <p className="intro">Go back to revisit the preview, or close to return to your member home.</p>
                </>
              )}
            </div>
          </section>
        )}
        </div>
      </main>
    </MobileShell>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
