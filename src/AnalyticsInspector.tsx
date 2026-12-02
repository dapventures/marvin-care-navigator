import { categoryLabels, type DemoState } from './analytics'
import { fixtures, type FixtureId } from './fixtures'

function elapsedLabel(ms: number | undefined) {
  return ms === undefined ? 'Not reached' : `${(ms / 1000).toFixed(1)} s`
}

export function AnalyticsInspector({ demo }: { demo: DemoState }) {
  return (
    <details className="demo-controls analytics-inspector">
      <summary>Analytics inspector</summary>
      <div className="analytics-panel">
        <p>Events stay in this browser tab. Changing the demo account opens its own event log. Start fresh keeps lifecycle events visible and begins a new journey.</p>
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
        <h2>Journey actions</h2>
        <dl className="analytics-counts">
          {([
            ['journey_exited', 'Save and exit'], ['action_deferred', 'Explicit deferral'], ['journey_resumed', 'Resume'],
            ['journey_restarted', 'Start fresh'], ['pathway_activated', 'Simulated pathway activation'],
          ] as const).map(([key, label]) => (
            <div key={key}><dt>{label}</dt><dd>{demo.events.filter(({ name }) => name === key).length}</dd></div>
          ))}
        </dl>
        <h2>By scenario</h2>
        <p>Latest run per scenario in this tab. Question count stops at the first care interaction. Only standalone questions count.</p>
        <dl className="analytics-runs">
          {Object.entries(fixtures).map(([id, { label }]) => {
            const metrics = demo.metrics[id as FixtureId]
            return (
              <div key={id}>
                <dt>{label}</dt>
                {metrics ? (
                  <dd>
                    <span>{metrics.questions} {metrics.questions === 1 ? 'question' : 'questions'} before interaction</span>
                    <span>Time to first useful care information · {elapsedLabel(metrics.usefulCareInfoMs)}</span>
                    <span>Time to first interaction · {elapsedLabel(metrics.firstInteractionMs)}</span>
                    <span>Time to assessment completion · {elapsedLabel(metrics.assessmentCompletedMs)}</span>
                    <span>Time to pathway activation · {elapsedLabel(metrics.pathwayActivationMs)}</span>
                  </dd>
                ) : <dd>No run yet</dd>}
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
