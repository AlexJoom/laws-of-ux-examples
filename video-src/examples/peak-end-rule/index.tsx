import { Check, Frown, Laugh, Mail, Meh, Smile, Star, TriangleAlert, X, type LucideIcon } from 'lucide-react'
import { Button, Collapse, Popover, Stage, States, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './peak.css'

// Peak-End Rule: the last screen of Maria's loan application at Meridian
// Bank, told twice. A strip of faces above the window is her journey; the
// first five steps are the same in both versions, only the end changes.
// Before: a cold receipt ("Submission recorded", 5-10 business days), then a
// rejection warning, a credit-card ad and a survey pop-up pile on. The last
// face turns sour.
// After: "You're all set, Maria!", three next steps with real dates and one
// promise to email her. The last face turns happy.
// No cursor: nothing is clicked; the system decides how it ends.
// Real strings: the step names, the two end screens' titles, the warning,
// the ad, the survey, the three steps and their dates, the promise.

type S = {
  scene: Scene; returning: boolean
  bWarn: boolean; bAd: boolean; bSurvey: boolean; bEnd: boolean
  aSteps: number; aPromise: boolean; aEnd: boolean
}

const initial: S = { scene: 'before', returning: false, bWarn: false, bAd: false, bSurvey: false, bEnd: false, aSteps: 0, aPromise: false, aEnd: false }
const poster: S = { ...initial, scene: 'after', aSteps: 3, aPromise: true, aEnd: true }

async function script(a: Act<S>) {
  // BEFORE: the end piles up
  await a.wait(1000)
  a.put({ bWarn: true })
  await a.wait(800)
  a.put({ bAd: true })
  await a.wait(1000)
  a.put({ bSurvey: true })
  await a.wait(700)
  a.put({ bEnd: true })
  await a.wait(2200)

  // To AFTER
  a.mark('after')
  a.put({ scene: 'after' })
  await a.wait(1200)
  await a.snap({ bWarn: false, bAd: false, bSurvey: false, bEnd: false }, 'pane-before')
  a.put({ aSteps: 1 })
  await a.wait(450)
  a.put({ aSteps: 2 })
  await a.wait(450)
  a.put({ aSteps: 3 })
  await a.wait(600)
  a.put({ aPromise: true })
  await a.wait(500)
  a.put({ aEnd: true })
  await a.wait(2400)

  await loopBack(a, {}, { aSteps: 0, aPromise: false, aEnd: false })
}

type Mood = 'good' | 'meh' | 'bad'
const FACE: Record<Mood, LucideIcon> = { good: Smile, meh: Meh, bad: Frown }
const JOURNEY: { label: string; mood: Mood }[] = [
  { label: 'Start', mood: 'good' }, { label: 'Details', mood: 'good' }, { label: 'Income', mood: 'meh' },
  { label: 'Documents', mood: 'good' }, { label: 'Review', mood: 'good' },
]

function Journey({ end, good }: { end: boolean; good: boolean }) {
  return (
    <div className="pe-strip">
      {JOURNEY.map((j) => {
        const F = FACE[j.mood]
        return (
          <div key={j.label} className="pe-step">
            <span className="pe-face" data-mood={j.mood}><F size={20} strokeWidth={2} /></span>
            <span className="pe-step-label">{j.label}</span>
          </div>
        )
      })}
      <div className="pe-step pe-step--end">
        <States value={end ? 'on' : 'wait'} states={{
          wait: <span className="pe-face" data-mood="wait">?</span>,
          on: good
            ? <span className="pe-face pe-face--big" data-mood="good"><Laugh size={22} strokeWidth={2} /></span>
            : <span className="pe-face pe-face--big" data-mood="bad"><Frown size={22} strokeWidth={2} /></span>,
        }} />
        <span className="pe-step-label pe-step-label--end">The end</span>
      </div>
    </div>
  )
}

const STEPS = [
  { t: 'We check your documents', d: 'Today' },
  { t: 'A specialist reviews your application', d: 'By Mon, Jul 27' },
  { t: 'You get our decision', d: 'By Wed, Jul 29' },
]

export default function PeakEnd() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      tokens={SITE_TOKENS} className="law pe">
      {(s) => (
        <LawFrame
          law="Peak-End Rule"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: '10 good minutes end with a warning, an ad and a survey.',
            after: 'Same process. Now it ends with her name and clear dates.',
          }}
          before={
            <Window url="meridianbank.com/loans/apply/complete" className="law-win">
              <div className="law-content pe-content">
                <Journey end={s.bEnd} good={false} />
                <div className="pe-title">Submission recorded</div>
                <div className="pe-body">Application #4471-B has been recorded. Allow 5–10 business days for processing.</div>
                <Collapse open={s.bWarn} reveal="drop">
                  <div className="pe-warn"><TriangleAlert size={16} strokeWidth={2} /> Incomplete documents will result in rejection.</div>
                </Collapse>
                <Collapse open={s.bAd} reveal="drop">
                  <div className="pe-ad">
                    <div>
                      <div className="pe-ad-title">Limited offer: Meridian Platinum Card</div>
                      <div className="pe-ad-sub">Get 1.5% cashback. Apply before July 31!</div>
                    </div>
                    <Button variant="primary" size="small">Apply now</Button>
                  </div>
                </Collapse>
                <Popover show={s.bSurvey} origin="bottom" className="pe-survey">
                  <span className="pe-x"><X size={14} strokeWidth={2} /></span>
                  <div className="pe-survey-title">Quick survey! How would you rate your experience today?</div>
                  <div className="pe-stars">{[0, 1, 2, 3, 4].map((i) => <Star key={i} size={20} strokeWidth={1.75} />)}</div>
                  <Button variant="primary" size="small">Submit rating</Button>
                </Popover>
              </div>
            </Window>
          }
          after={
            <Window url="meridianbank.com/loans/apply/complete" className="law-win">
              <div className="law-content pe-content">
                <Journey end={s.aEnd} good />
                <div className="pe-hero">
                  <span className="pe-ok"><Check size={20} strokeWidth={2.75} /></span>
                  <div>
                    <div className="pe-title pe-title--big">You're all set, Maria!</div>
                    <div className="pe-body">Your application is complete. Nothing more to do today.</div>
                  </div>
                </div>
                <div className="pe-steps">
                  {STEPS.map((st, i) => (
                    <Collapse key={st.t} open={s.aSteps > i} reveal="drop">
                      <div className="pe-row">
                        <span className="pe-num">{i + 1}</span>
                        <span className="pe-row-t">{st.t}</span>
                        <span className="pe-row-d">{st.d}</span>
                      </div>
                    </Collapse>
                  ))}
                </div>
                <Collapse open={s.aPromise} reveal="drop">
                  <div className="pe-promise"><Mail size={16} strokeWidth={2} /> We'll email you by Wed, Jul 29. Promise.</div>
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
