import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { guidePreviews, type GuidePreview } from './guide'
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

function App() {
  const [preview, setPreview] = useState<GuidePreview | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const previousPreview = useRef(preview)
  const title = preview ? guidePreviews[preview].title : 'Let’s find the right support for you.'

  useEffect(() => {
    if (previousPreview.current !== preview) {
      heading.current?.focus()
      previousPreview.current = preview
    }
  }, [preview])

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

      <main className="page">
        <section className="welcome" aria-labelledby="welcome-heading">
          <div className="stage"><GuideIllustration /></div>
          <div className="welcome-content">
            <p className="guide-label">
              <span aria-hidden="true">✦</span> {preview ? 'Marvin guide preview' : 'Meet your Marvin guide'}
            </p>
            <h1 id="welcome-heading" tabIndex={-1} ref={heading}>{title}</h1>
            <p className="intro">
              {preview
                ? guidePreviews[preview].message
                : 'Hi, I’m Marvin. I can help you get to know your mental health support options and find a place to start.'}
            </p>
            <div className="actions">
              {preview ? (
                <button className="button primary" onClick={() => setPreview(null)}>Back to welcome</button>
              ) : (
                <>
                  <button className="button primary" onClick={() => setPreview('guided')}>Preview the guided start</button>
                  <button className="button secondary" onClick={() => setPreview('explore')}>Explore a sample journey</button>
                </>
              )}
            </div>
          </div>
        </section>
        <footer className="site-footer">
          <p>Independent case study prototype. Please use fictional information only.</p>
        </footer>
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
