import { useEffect, useReducer, useRef, useState, type Dispatch, type Ref } from 'react'
import { createRoot } from 'react-dom/client'
import {
  barrierHelp, feedbackChoices, handoffChoices, learningCopy, pathwayChoices, pathways, review,
  type Destination, type Feedback,
} from './care'
import { entryChoices, fixtures, type FixtureId, type Question } from './guide'
import {
  currentVisit, getAcknowledgment, getDestination, getLearningPathway, getQuestion, getSignals,
  initialFlow, transition, type FlowAction, type FlowState,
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

function QuestionControls({ question, answer, dispatch, submitLabel = 'Continue' }: {
  question: Question
  answer: string | null | undefined
  dispatch: Dispatch<FlowAction>
  submitLabel?: string
}) {
  const [selected, setSelected] = useState(answer ?? '')
  const singleChoice = question.choices.length === 1 ? question.choices[0] : undefined

  return (
    <form onSubmit={(event) => {
      event.preventDefault()
      dispatch({ type: 'answer', choice: singleChoice?.id ?? selected })
    }}>
      {!singleChoice && (
        <fieldset className="choices" aria-labelledby="flow-heading" aria-describedby="question-prompt">
          {question.choices.map((choice) => (
            <label className="choice-card" key={choice.id}>
              <input type="radio" name="answer" value={choice.id}
                checked={selected === choice.id} onChange={() => setSelected(choice.id)} />
              <span>
                <span className="choice-label">{choice.label}</span>
                {choice.detail && <span className="choice-detail">{choice.detail}</span>}
              </span>
            </label>
          ))}
        </fieldset>
      )}
      <div className="flow-actions">
        <button className="button primary" type="submit" disabled={!singleChoice && !selected}>
          {singleChoice?.label ?? submitLabel}
        </button>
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

function StepHeading({ title, heading, described }: {
  title: string
  heading: Ref<HTMLHeadingElement>
  described?: boolean
}) {
  return (
    <h1 id="flow-heading" tabIndex={-1} ref={heading} aria-describedby={described ? 'guide-note' : undefined}>
      {title}
    </h1>
  )
}

function AccessHelp({ barrier, destination }: { barrier?: string | null; destination?: Destination }) {
  const help = barrier && barrierHelp[barrier]
  if (!help) return null
  return (
    <details className="access-help">
      <summary>{help.title}</summary>
      <p>{barrier === 'first_step' && destination ? learningCopy(destination) : help.body}</p>
    </details>
  )
}

function CareOptions({ destination, signals, feedback, heading, dispatch }: {
  destination: Destination
  signals: ReturnType<typeof getSignals>
  feedback?: Feedback
  heading: Ref<HTMLHeadingElement>
  dispatch: Dispatch<FlowAction>
}) {
  const clinical = destination === 'review'
  const pathway = destination === 'review' ? review : pathways[destination]
  const ready = signals.readiness === 'ready'
  const choose = (choice: string) => dispatch({ type: 'answer', choice })
  const label = ready ? pathway.cta : clinical ? 'See what a clinician review involves' : 'See how it works'

  return (
    <>
      <p className="guide-label">{clinical ? 'Clinical next step' : 'Your selected pathway'}</p>
      <StepHeading title={pathway.title}
        heading={heading} described={Boolean(signals.context && signals.context !== 'general')} />
      {clinical && signals.preference === 'cbt' && <p className="intro">You’d like to explore self-guided CBT.</p>}
      {clinical && signals.preference === undefined && signals.initialInterest === 'cbt' && (
        <p className="intro">This sample journey started with interest in self-guided CBT.</p>
      )}
      <p className="intro">{pathway.description}</p>
      <div className="flow-actions outcome-actions">
        <button className="button primary" onClick={() => choose(ready ? 'proceed' : 'learn')}>{label}</button>
        {!ready && <button className="button secondary" onClick={() => choose('proceed')}>{pathway.cta}</button>}
      </div>
      <AccessHelp barrier={signals.barrier} destination={destination} />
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

function CareHandoff({ destination, answer, heading, dispatch }: {
  destination: Destination
  answer?: string | null
  heading: Ref<HTMLHeadingElement>
  dispatch: Dispatch<FlowAction>
}) {
  const pathway = destination === 'review' ? review : pathways[destination]
  const question = {
    section: 'Simulated Marvin experience',
    title: pathway.handoffTitle,
    prompt: pathway.handoffIntro,
    choices: handoffChoices[destination],
  }

  return (
    <>
      <p className="guide-label">{question.section}</p>
      <StepHeading title={question.title} heading={heading} />
      <p className="intro" id="question-prompt">{question.prompt}</p>
      <QuestionControls key={destination} question={question} answer={answer} dispatch={dispatch}
        submitLabel={destination === 'therapy' ? 'Simulate booking' : 'Simulate a referral inquiry'} />
    </>
  )
}

function App() {
  const [state, dispatch] = useReducer(transition, undefined, () => initialFlow())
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
  const acknowledgment = getAcknowledgment(state)
  const finalChoice = destination && handoffChoices[destination].find(({ id }) => id === signals.finalAction)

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
                {acknowledgment && <p className="guide-note" id="guide-note">{acknowledgment}</p>}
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
                  <StepHeading title={question.title} heading={heading} described={Boolean(acknowledgment)} />
                  <p className="intro" id="question-prompt">{question.prompt}</p>
                  <QuestionControls key={step} question={question} answer={answer} dispatch={dispatch} />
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
                  <StepHeading title="Compare your support options" heading={heading} />
                  <p className="intro">Choose any option to see how it works.</p>
                  <div className="comparison-options">
                    {pathwayChoices.map(({ id, label, detail }) => (
                      <button className="alternative-option" key={id} onClick={() => choose(id)}>
                        <span className="choice-label">{label}</span>
                        <span className="choice-detail">{detail}</span>
                      </button>
                    ))}
                  </div>
                  <AccessHelp barrier={signals.barrier} />
                </>
              )}

              {step === 'options' && destination && (
                <CareOptions destination={destination} signals={signals} feedback={feedback} heading={heading} dispatch={dispatch} />
              )}

              {learning && (
                <>
                  <p className="guide-label">What to expect</p>
                  <StepHeading title={learning === 'review' ? 'What a clinician review involves' : pathways[learning].name}
                    heading={heading} />
                  <p className="intro">{learningCopy(learning)}</p>
                  <div className="flow-actions">
                    {destination === 'review' && learning !== 'review'
                      ? <button className="button primary" onClick={() => choose('return_review')}>Return to clinician review</button>
                      : <button className="button primary" onClick={() => choose('proceed')}>
                          {learning === 'review' ? review.cta : pathways[learning].cta}
                        </button>}
                  </div>
                </>
              )}

              {step === 'handoff' && destination && (
                <CareHandoff destination={destination} answer={answer} heading={heading} dispatch={dispatch} />
              )}

              {step === 'complete' && (
                <>
                  <p className="guide-label">Simulation complete</p>
                  <StepHeading title="You’ve finished the preview" heading={heading} />
                  {destination === 'therapy' && finalChoice && (
                    <p className="intro">Simulated appointment: {finalChoice.label}</p>
                  )}
                  {destination === 'medication_management' && finalChoice && (
                    <p className="intro">Simulated inquiry: {finalChoice.label}. This preview did not send a request.</p>
                  )}
                  {destination === 'review' && (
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
      </aside>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
