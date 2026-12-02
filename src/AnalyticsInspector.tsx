import { categoryLabels, type DemoState } from './analytics'
import { fixtures, type FixtureId } from './guide'

export function AnalyticsInspector({ demo }: { demo: DemoState }) {
  return (
    <details className="demo-controls analytics-inspector">
      <summary>Analytics inspector</summary>
      <div className="analytics-panel">
        <p>Events stay in this browser tab. Starting over or changing the demo case clears the previous run.</p>
        <p className="analytics-session">Run {demo.sessionId}</p>
        <dl className="analytics-counts">
          {Object.entries(categoryLabels).map(([key, label]) => (
            <div key={key}>
              <dt>{label}</dt>
              <dd>{demo.events.filter(({ category }) => category === key).length}</dd>
            </div>
          ))}
          <div><dt>Actual revenue events</dt><dd>0</dd></div>
        </dl>
        <h2>By scenario</h2>
        <p>Latest run per scenario in this tab. Question count stops at the first action. The assessment and optional inline questions are excluded.</p>
        <dl className="analytics-runs">
          {Object.entries(fixtures).map(([id, { label }]) => {
            const metrics = demo.metrics[id as FixtureId]
            return (
              <div key={id}>
                <dt>{label}</dt>
                <dd>{metrics
                  ? `${metrics.questions} ${metrics.questions === 1 ? 'question' : 'questions'} · ${metrics.firstActionMs === undefined
                    ? 'No action yet' : `${(metrics.firstActionMs / 1000).toFixed(1)} s to first demo action`}`
                  : 'No run yet'}</dd>
              </div>
            )
          })}
        </dl>
        <h2>Event log</h2>
        {demo.events.length === 0
          ? <p>Start a demo journey to see events here.</p>
          : (
            <ol className="analytics-events">
              {demo.events.map(({ name, step, scope, at, ...data }, index) => (
                <li key={index}>
                  <strong>{name}</strong>
                  <span>{step} · {scope} · <time dateTime={at}>{new Date(at).toLocaleTimeString()}</time></span>
                  {Object.values(data).some((value) => value !== undefined) && (
                    <code>{JSON.stringify(data)}</code>
                  )}
                </li>
              ))}
            </ol>
          )}
      </div>
    </details>
  )
}
