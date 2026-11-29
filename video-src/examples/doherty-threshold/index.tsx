import { Bar, Button, Collapse, Count, Field, Spinner, Stage, States, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './doherty.css'

// Doherty Threshold: the same 3-second search, told twice.
// Before: Search is clicked and nothing changes; a timer beside the window
// counts the silence; the customer clicks again; then all results drop in.
// After: the button reacts on the click (spinner, "Searching…"), placeholder
// rows hold the results' place, and the real rows fill in top to bottom over
// the same 3 seconds. The timer says what changed: a reaction in 0.1 s.
// Real strings: the title, the query, the button, the three results, the timers.

type S = {
  scene: Scene; returning: boolean
  bWait: number; bDone: boolean
  aBusy: boolean; aRows: number; aStatus: boolean
}

const RESULTS = [
  { t: 'How to reset your password', d: 'Account settings → Security → Reset password.' },
  { t: 'Password requirements', d: 'At least 12 characters. Passphrases welcome.' },
  { t: 'Resetting two-step login', d: 'Lost your phone? Contact IT to set it up again.' },
]

const initial: S = { scene: 'before', returning: false, bWait: 0, bDone: false, aBusy: false, aRows: 0, aStatus: false }
const poster: S = { scene: 'after', returning: false, bWait: 0, bDone: false, aBusy: true, aRows: 1, aStatus: true }

async function script(a: Act<S>) {
  // BEFORE: the silent wait
  await a.wait(900)
  await a.click('b-search')
  await a.wait(1000)
  a.put({ bWait: 1 })
  await a.wait(400)
  // The customer, unsure, clicks again
  await a.click('b-search')
  await a.wait(450)
  a.put({ bWait: 2 })
  await a.wait(1000)
  a.put({ bWait: 3, bDone: true })
  await a.wait(1600)

  // To AFTER
  a.mark('after')
  await a.move({ x: 500, y: 430 }, { duration: 500 })
  a.put({ scene: 'after' })
  await a.wait(1300)
  await a.snap({ bWait: 0, bDone: false }, 'pane-before')
  await a.click('a-search')
  a.put({ aBusy: true, aStatus: true })
  await a.wait(1000)
  a.put({ aRows: 1 })
  await a.wait(900)
  a.put({ aRows: 2 })
  await a.wait(900)
  a.put({ aRows: 3, aBusy: false })
  await a.move({ x: 500, y: 430 }, { duration: 700 })
  await a.wait(1800)

  // Back to BEFORE, still moving forward; After is reset out of view
  await loopBack(a, {}, { aBusy: false, aRows: 0, aStatus: false })
}

function Results({ rows }: { rows: number }) {
  return (
    <div className="doh-results">
      {RESULTS.map((r, i) => (
        <div key={r.t} className="doh-row" data-ready={i < rows || undefined}>
          <span className="doh-sk">
            <Bar w={[190, 150, 170][i]!} h={9} r={4.5} tone={2} />
            <Bar w={[260, 230, 280][i]!} h={7} r={3.5} tone={1} />
          </span>
          <span className="doh-real">
            <span className="doh-t">{r.t}</span>
            <span className="doh-d">{r.d}</span>
          </span>
        </div>
      ))}
    </div>
  )
}

function Search({ prefix, busy }: { prefix: string; busy?: boolean }) {
  return (
    <div className="doh-bar">
      <Field value="reset password" className="doh-field" />
      <Button variant="primary" size="large" data-target={`${prefix}-search`} data-cursor="pointer">
        {busy ? 'Searching…' : 'Search'}
      </Button>
    </div>
  )
}

export default function Doherty() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: { x: 500, y: 430 }, ripple: true }} tokens={SITE_TOKENS} className="law doh">
      {(s) => (
        <LawFrame
          law="Doherty Threshold"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'The customer clicks Search. Nothing happens for 3 seconds.',
            after: 'The same 3-second search. Now the screen reacts at once.',
          }}
          before={
            <Window url="helpdesk.acme.com/search" className="law-win">
              <div className="law-content">
                <div className="doh-titlerow">
                  <div className="doh-title">Knowledge base</div>
                  <div className="doh-timer doh-timer--bad" data-on={s.bWait > 0 || undefined}>
                    Waiting… <Count value={s.bWait} format={(n) => `${Math.round(n)} s`} />
                  </div>
                </div>
                <Search prefix="b" />
                <Collapse open={s.bDone} reveal="drop">
                  <Results rows={3} />
                </Collapse>
              </div>
            </Window>
          }
          after={
            <Window url="helpdesk.acme.com/search" className="law-win">
              <div className="law-content">
                <div className="doh-titlerow">
                  <div className="doh-title">Knowledge base</div>
                  <div className="doh-timer doh-timer--good" data-on={s.aStatus || undefined}>First reaction: 0.1 s</div>
                </div>
                <Search prefix="a" busy={s.aBusy} />
                <div className="doh-status" data-on={s.aStatus || undefined}>
                  <span className="doh-spin" data-on={s.aBusy || undefined}><Spinner size={14} /></span>
                  <States value={s.aRows < 3 ? 'busy' : 'done'} align="start" states={{ busy: 'Searching 1,240 articles…', done: '3 results' }} />
                </div>
                <Collapse open={s.aStatus} reveal="drop">
                  <Results rows={s.aRows} />
                </Collapse>
              </div>
            </Window>
          }
        />
      )}
    </Stage>
    </LawVideo>
  )
}
