import { useEffect, useReducer, useRef, useState, type Dispatch, type Ref } from 'react'
import { createRoot } from 'react-dom/client'
import { initialDemo, reduceDemo } from './analytics'
import { AnalyticsInspector } from './AnalyticsInspector'
import {
  barrierHelp, feedbackChoices, getBarriers, getCareCopy, getHandoffChoices, isPathway, isReview, learningCopy, pathwayChoices, pathways,
  type Destination, type Feedback,
} from './care'
import { cbtReason, entryChoices, fixtures, hasUnmetSupport, type Choice, type Answer, type FixtureId, type Question } from './guide'
import {
  canSkipOptionalContext, currentVisit, getActionKind, getAssessment, getDefaultAnswer, getDestination, getIntakeSummary,
  getLearningPathway, getQuestion, getSignals,
  type FlowAction,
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

function QuestionControls({ question, answer, dispatch, submitLabel = 'Continue', skipContext }: {
  question: Question
  answer: Answer | undefined
  dispatch: Dispatch<FlowAction>
  submitLabel?: string
  skipContext?: boolean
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
    <form onSubmit={(event) => {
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
      <div className="flow-actions">
        <button className="button primary" type="submit" disabled={!singleChoice && (question.multiple ? checked.length === 0 : !selected)}>
          {singleChoice?.label ?? submitLabel}
        </button>
        {skipContext && (
          <button className="button quiet" type="button" onClick={() => dispatch({ type: 'skip_context' })}>
            Skip optional context
          </button>
        )}
        {question.optional && (
          <button className="button quiet" type="button" onClick={() => dispatch({ type: 'skip' })}>
            Skip this question
          </button>
        )}
      </div>
    </form>
  )
}

function DemoControls({ fixture, dispatch }: { fixture: FixtureId; dispatch: Dispatch<FlowAction> }) {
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
    <details className="access-help">
      <summary>{help.title}</summary>
      <p>{barrier === 'first_step' && destination ? learningCopy(destination, signals) : help.body}</p>
    </details>
  )
}

function OptionalProfile({ question, field, value, dispatch }: {
  question: Question
  field: 'barrier' | 'cbtReason'
  value?: string
  dispatch: Dispatch<FlowAction>
}) {
  return (
    <details className="access-help">
      <summary>{question.title} (Optional)</summary>
      <fieldset className="choices inline-profile" aria-label={question.title}>
        {question.choices.map(({ id, label }) => (
          <label className="choice-card" key={id}>
            <input type="radio" name={field} checked={value === id}
              onChange={() => dispatch({ type: 'profile', field, choice: id })} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
    </details>
  )
}

function CareOptions({ destination, signals, feedback, heading, dispatch }: {
  destination: Destination
  signals: Signals
  feedback?: Feedback
  heading: Ref<HTMLHeadingElement>
  dispatch: Dispatch<FlowAction>
}) {
  const clinical = isReview(destination)
  const pathway = getCareCopy(destination, signals)
  const choose = (choice: string) => dispatch({ type: 'answer', choice })

  return (
    <>
      <p className="guide-label">{clinical ? 'Clinical next step' : destination === 'existing_therapy' ? 'Current support' : signals.preference ? 'Your selected pathway' : 'Care pathway'}</p>
      <StepHeading title={pathway.title} heading={heading} />
      {clinical && (signals.preference === 'cbt' || (!signals.preference && signals.goal === 'resource')) && (
        <p className="intro">You’re interested in self-guided CBT.</p>
      )}
      {clinical && signals.helpfulness === 'insufficient' && (
        <p className="intro">You shared that your current support helps and you still need more support.</p>
      )}
      {clinical && signals.medication === 'unsure' && (
        <p className="intro">You’re still unsure about discussing medication.</p>
      )}
      {destination === 'existing_therapy' && hasUnmetSupport(signals.helpfulness) && (
        <p className="intro">You indicated that your current support is falling short or your needs have changed.</p>
      )}
      <p className="intro">{pathway.description}</p>
      {isPathway(destination) && <p className="intro">{pathways[destination].access}</p>}
      {destination === 'existing_therapy' && <p className="intro">A benefits check can confirm coverage and any copay.</p>}
      {destination === 'review' && signals.reReview && (
        <p className="intro">The updated intake also needs review. The existing sample result stays as recorded.</p>
      )}
      <div className="flow-actions outcome-actions">
        <button className="button primary" onClick={() => choose('proceed')}>{pathway.cta}</button>
        <button className="button secondary" onClick={() => choose('learn')}>Learn what to expect</button>
      </div>
      <button className="button quiet" onClick={() => dispatch({ type: 'defer' })}
        disabled={signals.readiness === 'browsing'}>Maybe later</button>
      {signals.readiness === 'browsing' && (
        <>
          <p role="status">You can keep exploring the options whenever you’re ready.</p>
          <OptionalProfile field="barrier" question={getBarriers(destination, signals.impact)}
            value={signals.barrier} dispatch={dispatch} />
        </>
      )}
      {destination === 'cbt' && (
        <OptionalProfile field="cbtReason" question={cbtReason} value={signals.cbtReason} dispatch={dispatch} />
      )}
      <AccessHelp barrier={signals.goalDetail === 'access_cost' || signals.goal === 'benefits' || signals.intent === 'benefits' ? 'access_cost' : signals.barrier} destination={destination} signals={signals} />
      <button className="button quiet compare-button" onClick={() => choose('compare')}>Compare support options</button>
      <fieldset className="outcome-section relevance">
        <legend>Does this next step feel relevant? <span>(Optional)</span></legend>
        <div className="relevance-choices">
          {feedbackChoices.map(({ id, label: option }) => (
            <label className="choice-card" key={id}>
              <input type="radio" name="relevance" checked={feedback === id}
                onChange={() => dispatch({ type: 'feedback', choice: id })} />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </>
  )
}

function CareHandoff({ destination, answer, signals, intake, heading, dispatch }: {
  destination: Destination
  answer?: Answer
  signals: Signals
  intake: Summary
  heading: Ref<HTMLHeadingElement>
  dispatch: Dispatch<FlowAction>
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
        <details className="access-help">
          <summary>What you could bring up</summary>
          <IntakeDetails items={intake} />
        </details>
      )}
      <QuestionControls key={destination} question={question} answer={answer} dispatch={dispatch}
        submitLabel={destination === 'therapy' ? 'Simulate booking'
          : destination === 'existing_therapy' ? 'Simulate the follow-up' : 'Simulate a referral inquiry'} />
    </>
  )
}

function App() {
  const [demo, send] = useReducer(reduceDemo, undefined, () => initialDemo(crypto.randomUUID()))
  const state = demo.flow
  const dispatch: Dispatch<FlowAction> = (action) => send({
    action,
    at: new Date().toISOString(),
    nextSessionId: action.type === 'fixture' || action.type === 'reset' ? crypto.randomUUID() : undefined,
  })
  const { step, answer, feedback } = currentVisit(state)
  const heading = useRef<HTMLHeadingElement>(null)
  const previous = useRef(state.history[0])
  const fixture = useRef(state.fixture)
  const choose = (choice: string) => dispatch({ type: 'answer', choice })

  useEffect(() => {
    if (previous.current !== currentVisit(state) || fixture.current !== state.fixture) {
      if (previous.current.step !== step || fixture.current !== state.fixture || state.cursor === 0) {
        heading.current?.focus()
      }
      previous.current = currentVisit(state)
      fixture.current = state.fixture
    }
  }, [step, state])

  const signals = getSignals(state)
  const question = getQuestion(state)
  const destination = getDestination(state)
  const learning = step === 'learn' ? getLearningPathway(state) : undefined
  const assessment = step === 'assessment' ? getAssessment(state) : undefined
  const guidedComparison = Boolean(signals.goal) && signals.goal !== 'benefits'
  const accessHelper = signals.intent === 'benefits' || signals.goal === 'benefits' || signals.goalDetail === 'access_cost'
    ? 'access_cost' : signals.barrier
  const finalChoice = destination && getHandoffChoices(destination, signals).find(({ id }) => id === signals.finalAction)

  return (
    <>
      <header className="site-header">
        <div className="header-content">
          <div className="wordmark">
            <span className="wordmark-icon" aria-hidden="true">✦</span>
            <span>Marvin <span className="wordmark-product">Care Navigator</span></span>
          </div>
          <span className="demo-label">Fictional demo</span>
        </div>
      </header>

      <main className={step === 'welcome' ? 'page' : 'page flow-page'}>
        {step === 'welcome' ? (
          <section className="welcome" aria-labelledby="welcome-heading">
            <div className="stage"><GuideIllustration /></div>
            <div className="welcome-content">
              <p className="guide-label"><span aria-hidden="true">✦</span> Meet your Marvin guide</p>
              <h1 id="welcome-heading" tabIndex={-1} ref={heading}>Explore your support options</h1>
              <p className="intro">Hi, I’m Marvin. I can help you understand the options and find a next step that feels manageable.</p>
              <div className="actions">
                {entryChoices.map(({ id, label }, index) => (
                  <button key={id} className={index === 0 ? 'button primary' : 'button secondary'}
                    onClick={() => choose(id)}>{label}</button>
                ))}
              </div>
            </div>
          </section>
        ) : (
          <section className="flow" aria-labelledby="flow-heading">
            <div className="guide-panel">
              <GuideIllustration />
              <div>
                <p className="guide-label">Your Marvin guide</p>
              </div>
            </div>
            <div className="flow-content">
              {step !== 'urgent' && (
                <div className="flow-nav">
                  <button className="button quiet" onClick={() => dispatch({ type: 'back' })}>Back</button>
                  <button className="button quiet" onClick={() => dispatch({ type: 'reset' })}>Start over</button>
                </div>
              )}

              {question && (
                <>
                  <p className="guide-label">{question.section}</p>
                  <StepHeading title={question.title} heading={heading} />
                  <p className="intro" id="question-prompt">{question.prompt}</p>
                  <QuestionControls key={step} question={question} answer={getDefaultAnswer(state)} dispatch={dispatch}
                    skipContext={canSkipOptionalContext(state)} />
                </>
              )}

              {assessment && (
                <>
                  <p className="guide-label">Your options</p>
                  <StepHeading title="Review your intake summary" heading={heading} />
                  {signals.intent && (
                    <section className="intake-panel" aria-labelledby="intake-heading">
                      <h2 id="intake-heading">What you shared</h2>
                      <IntakeDetails items={getIntakeSummary(state)} />
                    </section>
                  )}
                  <section className="intake-panel" aria-labelledby="assessment-heading">
                    <h2 id="assessment-heading">Fictional assessment record</h2>
                    <p>{assessment.note}</p>
                    <h3>Clinician-reviewed result</h3>
                    <p>{assessment.status === 'psychiatric_review'
                      ? 'Further clinician review to consider psychiatric assessment.'
                      : assessment.status === 'reviewed_no_followup'
                        ? 'The sample record has no recommendation for additional clinical review.'
                        : 'Clinical status is unknown in this sample. A clinician-reviewed result is unavailable.'}</p>
                  </section>
                  {assessment.changed && (
                    <div className="intake-panel">
                      <h2>Updated intake needs review</h2>
                      <p>Your reported context differs from the sample record. A clinician would review the updated information. The sample result stays as recorded.</p>
                    </div>
                  )}
                  <div className="flow-actions">
                    <button className="button primary" onClick={() => choose('continue')}>Continue to care options</button>
                  </div>
                </>
              )}

              {step === 'urgent' && (
                <>
                  <p className="guide-label">Urgent support</p>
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
                    ? 'Marvin can walk you through a tool you can try on your own, what a first conversation could look like, or how to ask about medication access.'
                    : 'Choose any option to see how it works.'}</p>
                  <div className="comparison-options">
                    {pathwayChoices.map((choice) => (
                      <button className="alternative-option" key={choice.id} onClick={() => choose(choice.id)}>
                        <ChoiceContent choice={choice} />
                      </button>
                    ))}
                  </div>
                  <AccessHelp barrier={accessHelper} signals={signals} />
                </>
              )}

              {step === 'options' && destination && (
                <CareOptions destination={destination} signals={signals} feedback={feedback} heading={heading} dispatch={dispatch} />
              )}

              {learning && (
                <>
                  <p className="guide-label">What to expect</p>
                  <StepHeading title={learning === 'review' ? 'What a clinician review involves' : getCareCopy(learning, signals).name}
                    heading={heading} />
                  <p className="intro">{learningCopy(learning, signals)}</p>
                  <div className="flow-actions">
                    {learning !== destination
                      ? <button className="button primary" onClick={() => choose('return_priority')}>Return to your next step</button>
                      : <button className="button primary" onClick={() => choose('proceed')}>
                          {getCareCopy(learning, signals).cta}
                        </button>}
                  </div>
                  <OptionalProfile field="barrier" question={getBarriers(learning, signals.impact)}
                    value={signals.barrier} dispatch={dispatch} />
                  <AccessHelp barrier={signals.barrier} destination={learning} signals={signals} />
                </>
              )}

              {step === 'handoff' && destination && (
                <CareHandoff destination={destination} answer={answer} signals={signals} heading={heading} dispatch={dispatch}
                  intake={getIntakeSummary(state, ['concerns', 'duration', 'frequency', 'impact', 'helpfulness', 'medication'])} />
              )}

              {step === 'complete' && (
                <>
                  <p className="guide-label">{getActionKind(state) === 'education' ? 'Resource preview complete' : 'Access simulation complete'}</p>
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
                  <p className="intro">Go back to revisit the preview, or start another fictional journey.</p>
                </>
              )}
            </div>
          </section>
        )}
        <footer className="site-footer">
          <p>Independent case study prototype. Please use fictional information only.</p>
        </footer>
      </main>
      <aside className="demo-dock" aria-label="Demo settings">
        <DemoControls fixture={state.fixture} dispatch={dispatch} />
        <AnalyticsInspector demo={demo} />
      </aside>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
