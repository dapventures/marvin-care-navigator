import { useEffect, useReducer, useRef, useState, type Dispatch, type Ref } from 'react'
import { createRoot } from 'react-dom/client'
import { feedbackChoices, handoffChoices, pathways, type Feedback, type PathwayId, type Recommendation } from './care'
import { entryChoices, type Question } from './guide'
import {
  currentVisit, getAcknowledgment, getHandoff, getHandoffChoice, getProgress,
  getQuestion, getRecommendation, initialFlow, transition,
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

function CareOptions({ recommendation, feedback, heading, dispatch }: {
  recommendation: Recommendation
  feedback: Feedback | undefined
  heading: Ref<HTMLHeadingElement>
  dispatch: Dispatch<FlowAction>
}) {
  const { primary, alternatives, reason } = recommendation
  const pathway = pathways[primary]

  return (
    <>
      <p className="guide-label">Marvin’s suggestion · {pathway.name}</p>
      <h1 id="flow-heading" tabIndex={-1} ref={heading} aria-describedby="guide-note">{pathway.title}</h1>
      <p className="intro">{reason}</p>
      <div className="flow-actions">
        <button className="button primary" onClick={() => dispatch({ type: 'answer', choice: primary })}>
          {pathway.cta}
        </button>
      </div>
      <section className="outcome-section" aria-labelledby="other-options">
        <h2 id="other-options">Other ways to get support</h2>
        <div className="alternative-options">
          {alternatives.map((id) => (
            <button className="alternative-option" key={id}
              onClick={() => dispatch({ type: 'answer', choice: id })}>
              <span className="choice-label">{pathways[id].cta}</span>
              <span className="choice-detail">{pathways[id].alternative}</span>
            </button>
          ))}
        </div>
      </section>
      <fieldset className="outcome-section relevance">
        <legend>Does this suggestion feel relevant? <span>(Optional)</span></legend>
        <div className="relevance-choices">
          {feedbackChoices.map(({ id, label }) => (
            <label className="choice-card" key={id}>
              <input type="radio" name="relevance" checked={feedback === id}
                onChange={() => dispatch({ type: 'feedback', choice: id })} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </>
  )
}

function CareHandoff({ pathwayId, answer, heading, dispatch }: {
  pathwayId: PathwayId
  answer: string | null | undefined
  heading: Ref<HTMLHeadingElement>
  dispatch: Dispatch<FlowAction>
}) {
  const pathway = pathways[pathwayId]
  const question = {
    section: 'Simulated handoff',
    title: pathway.handoffTitle,
    prompt: pathway.handoffIntro,
    choices: handoffChoices[pathwayId],
  }

  return (
    <>
      <p className="guide-label">Simulated Marvin experience</p>
      <h1 id="flow-heading" tabIndex={-1} ref={heading}>{question.title}</h1>
      <p className="intro" id="question-prompt">{question.prompt}</p>
      {pathway.handoffDetails.length > 0 && (
        <ul className="handoff-details">
          {pathway.handoffDetails.map((detail) => <li key={detail}>{detail}</li>)}
        </ul>
      )}
      <QuestionControls key={pathwayId} question={question} answer={answer} dispatch={dispatch}
        submitLabel="Simulate booking" />
    </>
  )
}

function App() {
  const [state, dispatch] = useReducer(transition, undefined, initialFlow)
  const { step, answer, feedback } = currentVisit(state)
  const heading = useRef<HTMLHeadingElement>(null)
  const previousStep = useRef(step)

  useEffect(() => {
    if (previousStep.current !== step) {
      heading.current?.focus()
      previousStep.current = step
    }
  }, [step])

  const progress = getProgress(state)
  const recommendation = step === 'options' ? getRecommendation(state) : undefined
  const acknowledgment = recommendation?.acknowledgment ?? getAcknowledgment(state)
  const pathway = getHandoff(state)
  const sampleAppointment = step === 'complete' && pathway === 'therapy' ? getHandoffChoice(state) : undefined
  const question = getQuestion(step)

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
              <h1 id="welcome-heading" tabIndex={-1} ref={heading}>Let’s find the right support for you.</h1>
              <p className="intro">
                Hi, I’m Marvin. Let’s follow a fictional healthcare worker as they get to know their mental health support options.
              </p>
              <div className="actions">
                {entryChoices.map((choice, index) => (
                  <button key={choice.id} className={index === 0 ? 'button primary' : 'button secondary'}
                    onClick={() => dispatch({ type: 'answer', choice: choice.id })}>
                    {choice.label}
                  </button>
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
              <div className="flow-nav">
                <button className="button quiet" onClick={() => dispatch({ type: 'back' })}>Back</button>
                <button className="button quiet" onClick={() => dispatch({ type: 'reset' })}>Start over</button>
              </div>

              {question && (
                <>
                  <div className="progress">
                    <p>Step {progress.step} of {progress.estimated && 'up to '}{progress.total}
                      <span aria-hidden="true"> · </span><span>{question.section}</span>
                    </p>
                    <div className="progress-track" aria-hidden="true">
                      {Array.from({ length: progress.total }, (_, index) => (
                        <span key={index} className={index < progress.step ? 'progress-filled' : ''} />
                      ))}
                    </div>
                  </div>
                  <h1 id="flow-heading" tabIndex={-1} ref={heading} aria-describedby={acknowledgment ? 'guide-note' : undefined}>
                    {question.title}
                  </h1>
                  <p className="intro" id="question-prompt">{question.prompt}</p>
                  <QuestionControls key={step} question={question} answer={answer} dispatch={dispatch} />
                </>
              )}

              {step === 'urgent' && (
                <>
                  <p className="guide-label">Fictional safety gate</p>
                  <h1 id="flow-heading" tabIndex={-1} ref={heading}>This story pauses here.</h1>
                  <p className="intro">The preset urgent-support flag ends this sample journey. This demo does not monitor or contact anyone.</p>
                  <div className="resource-card">
                    <h2>U.S. urgent support</h2>
                    <p>If you’re in immediate danger, call <strong>911</strong>.</p>
                    <p>For crisis support, call or text <strong>988</strong>.</p>
                  </div>
                </>
              )}

              {recommendation && (
                <CareOptions recommendation={recommendation} feedback={feedback} heading={heading} dispatch={dispatch} />
              )}

              {step === 'handoff' && pathway && (
                <CareHandoff pathwayId={pathway} answer={answer} heading={heading} dispatch={dispatch} />
              )}

              {step === 'complete' && (
                <>
                  <p className="guide-label">Simulation complete</p>
                  <h1 id="flow-heading" tabIndex={-1} ref={heading}>You’ve finished the preview.</h1>
                  {sampleAppointment && <p className="intro">Simulated appointment: {sampleAppointment.label}</p>}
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
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
