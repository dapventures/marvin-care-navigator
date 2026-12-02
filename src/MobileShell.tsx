import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const ActionsTarget = createContext<HTMLDivElement | null>(null)

export function ScreenActions({ children }: { children: ReactNode }) {
  const target = useContext(ActionsTarget)
  return target ? createPortal(children, target) : null
}

export function MobileShell({ children, presenter, onBack, onSaveExit }: {
  children: ReactNode
  presenter: ReactNode
  onBack?: () => void
  onSaveExit?: () => void
}) {
  const [actions, setActions] = useState<HTMLDivElement | null>(null)
  const [presenting, setPresenting] = useState(false)
  const launcher = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!presenting) return
    closeButton.current?.focus()
    const query = window.matchMedia('(max-width: 45rem), (hover: none) and (pointer: coarse)')
    const restorePhone = () => { if (!query.matches) setPresenting(false) }
    query.addEventListener('change', restorePhone)
    return () => query.removeEventListener('change', restorePhone)
  }, [presenting])

  function closePresenter() {
    setPresenting(false)
    requestAnimationFrame(() => launcher.current?.focus())
  }

  return (
    <div className="presentation">
      <div className="handset" inert={presenting}>
        <div className="phone-screen">
          <div className="device-status" aria-hidden="true">
            <span>9:41</span>
            <div className="dynamic-island" />
            <div className="status-icons"><i className="signal" /><i className="wifi" /><i className="battery" /></div>
          </div>
          <header className="app-header">
            {onBack && (
              <button className="nav-control nav-back" aria-label="Back" onClick={onBack}>
                <i className="back-chevron" aria-hidden="true" /> <span>Back</span>
              </button>
            )}
            <div className="wordmark">
              <span className="wordmark-icon" aria-hidden="true">✦</span>
              Marvin
            </div>
            {onSaveExit && (
              <ContextSheet title="Leave care discovery?" closeControl>
                <p>Save your confirmed progress and return to your member home. Any submitted assessment stays on file in this demo session.</p>
                <button className="button primary sheet-action" onClick={onSaveExit}>Save and exit</button>
              </ContextSheet>
            )}
          </header>
          <ActionsTarget.Provider value={actions}>
            {children}
          </ActionsTarget.Provider>
          <footer className="app-footer">
            <div className="screen-actions" ref={setActions} />
            <div className="app-caption">
              <p className="demo-notice"><strong>Fictional demo</strong><span aria-hidden="true">·</span> Use sample information only</p>
              <button className="mobile-presenter-trigger nav-control" ref={launcher}
                aria-controls="presenter-tools" aria-expanded={presenting} onClick={() => setPresenting(true)}>Presenter tools</button>
            </div>
          </footer>
          <div className="device-home" aria-hidden="true"><span /></div>
        </div>
      </div>
      <aside className={`demo-dock${presenting ? ' presenter-open' : ''}`} id="presenter-tools" aria-label="Presenter tools"
        onSubmitCapture={() => setPresenting(false)}
        onKeyDown={(event) => { if (presenting && event.key === 'Escape') closePresenter() }}>
        <div className="presenter-heading">
          <div>
            <p>Marvin Care Navigator</p>
            <h2>Presenter tools</h2>
          </div>
          <button className="mobile-presenter-close nav-control" ref={closeButton} onClick={closePresenter}>Done</button>
        </div>
        <div className="presenter-panels">{presenter}</div>
      </aside>
    </div>
  )
}

export function ContextSheet({ title, children, closeControl = false }: { title: string; children: ReactNode; closeControl?: boolean }) {
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)

  function open() {
    const sheet = dialog.current
    const screen = sheet?.closest('.phone-screen')
    if (!sheet || !screen) return
    const { left, bottom, width, height } = screen.getBoundingClientRect()
    sheet.style.setProperty('--sheet-left', `${left}px`)
    sheet.style.setProperty('--sheet-bottom', `${Math.max(0, window.innerHeight - bottom)}px`)
    sheet.style.setProperty('--sheet-width', `${width}px`)
    sheet.style.setProperty('--sheet-height', `${height}px`)
    sheet.showModal()
  }

  return (
    <div className={closeControl ? 'nav-close' : 'context-row'}>
      {closeControl
        ? <button className="nav-control" onClick={open} aria-haspopup="dialog" aria-label="Close care discovery">
            <i className="close-icon" aria-hidden="true" />
          </button>
        : <button className="context-trigger" onClick={open} aria-haspopup="dialog">
            <span>{title}</span><i className="row-chevron" aria-hidden="true" />
          </button>}

      <dialog className="context-sheet" ref={dialog} aria-labelledby={id}>
        <div className="sheet-grabber" aria-hidden="true" />
        <div className="sheet-header">
          <h2 id={id}>{title}</h2>
          <form method="dialog"><button className="nav-control" autoFocus>{closeControl ? 'Keep exploring' : 'Done'}</button></form>
        </div>
        <div className="sheet-content">{children}</div>
      </dialog>
    </div>
  )
}
