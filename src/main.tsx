import { useEffect, useReducer, useRef, useState, type Dispatch } from 'react'
import { createRoot } from 'react-dom/client'
import { entryChoices, type Question } from './guide'
import {
  currentVisit, getAcknowledgment, getProgress, getQuestion, initialFlow, transition,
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

function QuestionControls({ question, answer, dispatch }: {
  question: Question
  answer: string | null | undefined
  dispatch: Dispatch<FlowAction>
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
          {singleChoice?.label ?? 'Continue'}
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

function App() {
  const [state, dispatch] = useReducer(transition, undefined, initialFlow)
  const { step, answer } = currentVisit(state)
  const heading = useRef<HTMLHeadingElement>(null)
  const previousStep = useRef(step)

  useEffect(() => {
    if (previousStep.current !== step) {
      heading.current?.focus()
      previousStep.current = step
    }
  }, [step])

  const progress = getProgress(state)
  const acknowledgment = getAcknowledgment(state)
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

              {step === 'complete' && (
                <>
                  <p className="guide-label">Onboarding complete</p>
                  <h1 id="flow-heading" tabIndex={-1} ref={heading} aria-describedby={acknowledgment ? 'guide-note' : undefined}>
                    You’ve reached the end of this demo.
                  </h1>
                  <p className="intro">
                    Care options come after this preview. You can start over to try another fictional journey.
                  </p>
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
