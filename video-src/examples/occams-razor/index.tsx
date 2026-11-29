import { Bar, Button, Field, Icon, Segmented, Stage, States, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './occams.css'

// Occam's Razor: two forms that do the same job, reserve a seat at a free
// webinar. Before: 14 fields. The visitor types a first name, scrolls, and
// the form keeps going (fax, company address, how did you hear about us),
// so they stall. After: 3 fields. Name, email, Register: done.
// Real strings: the title, the date line, the chip, the field labels (the
// labels are the story here), the typed name and email, the button.

type S = {
  scene: Scene; returning: boolean
  bFirst: string; bFocus: boolean; bScroll: number
  aName: string; aEmail: string; aFocus: '' | 'name' | 'email'; aDone: boolean
}

const initial: S = {
  scene: 'before', returning: false,
  bFirst: '', bFocus: false, bScroll: 0,
  aName: '', aEmail: '', aFocus: '', aDone: false,
}
const poster: S = { ...initial, scene: 'after', aName: 'Maya Chen', aEmail: 'maya@northwind.co', aDone: true }

const REST = { x: 520, y: 470 }

async function script(a: Act<S>) {
  // BEFORE: start, then the form keeps going
  await a.wait(700)
  await a.click({ at: 'b-first', x: 0.2, y: 0.5 })
  a.put({ bFocus: true })
  await a.type('bFirst', 'Maya', { interval: 70 })
  await a.wait(300)
  a.put({ bFocus: false })
  await a.move({ at: 'b-form', x: 0.5, y: 0.62 }, { duration: 600 })
  a.put({ bScroll: 130 })
  await a.wait(1500)
  a.put({ bScroll: 268 })
  await a.wait(1500)
  await a.move({ x: 470, y: 400 }, { duration: 900 })
  await a.wait(900)

  // To AFTER
  a.mark('after')
  a.put({ scene: 'after' })
  await a.wait(1300)
  await a.snap({ bFirst: '', bScroll: 0 }, 'pane-before')
  await a.click({ at: 'a-name', x: 0.2, y: 0.5 })
  a.put({ aFocus: 'name' })
  await a.type('aName', 'Maya Chen', { interval: 60 })
  await a.wait(200)
  await a.click({ at: 'a-email', x: 0.2, y: 0.5 })
  a.put({ aFocus: 'email' })
  await a.type('aEmail', 'maya@northwind.co', { interval: 50 })
  await a.wait(300)
  await a.click({ at: 'a-register', x: 0.8, y: 0.6 })
  a.put({ aDone: true, aFocus: '' })
  await a.move(REST, { duration: 700 })
  await a.wait(1800)

  await loopBack(a, {}, { aName: '', aEmail: '', aFocus: '', aDone: false })
}

const Req = () => <span className="occ-req">*</span>
const caret = <Icon name="chevron-down" size={14} />

const LONG: [string, boolean, boolean?][] = [
  // label, required, a menu
  ['Salutation', true, true], ['First name', true],
  ['Middle name', false], ['Last name', true],
  ['Business email', true], ['Company', true],
  ['Job title', true], ['Company size', true, true],
  ['Industry', true, true], ['Phone', true],
  ['Fax', false], ['Company address', false],
]

function Head({ chip, good }: { chip: string; good?: boolean }) {
  return (
    <>
      <div className="occ-titlerow">
        <div className="occ-title">Reserve your seat</div>
        <div className={`occ-chip ${good ? 'occ-chip--good' : 'occ-chip--bad'}`}>{chip}</div>
      </div>
      <div className="occ-sub">Live webinar · Sep 24, 16:00</div>
    </>
  )
}

export default function Occam() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law occ">
      {(s) => (
        <LawFrame
          law="Occam's Razor"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: '14 questions to join a free webinar. Most people give up.',
            after: 'Only the 3 questions that matter. Sign-up takes seconds.',
          }}
          before={
            <Window url="gridframe.io/webinar/scaling-dashboards" className="law-win">
              <div className="law-content">
                <Head chip="14 fields to complete" />
                <div className="occ-viewport" data-target="b-form">
                  <div className="occ-long" style={{ transform: `translateY(${-s.bScroll}px)` }}>
                    <div className="occ-grid">
                      {LONG.map(([label, req, menu]) => {
                        const first = label === 'First name'
                        return (
                          <Field key={label} label={<>{label}{req && <Req />}</>}
                            value={first ? s.bFirst : ''} focused={first && s.bFocus}
                            trailing={menu ? caret : undefined}
                            box={first ? { 'data-target': 'b-first' } : undefined} />
                        )
                      })}
                    </div>
                    <Field label={<>How did you hear about us?<Req /></>} value="" trailing={caret} className="occ-full" />
                    <div className="occ-checks">
                      {[230, 260, 200].map((w, i) => (
                        <div key={i} className="occ-check"><span className="occ-box" /><Bar w={w} h={7} r={3.5} tone={2} /></div>
                      ))}
                    </div>
                    <Button variant="primary" size="large" className="occ-submit">Submit registration</Button>
                  </div>
                </div>
              </div>
            </Window>
          }
          after={
            <Window url="gridframe.io/webinar/scaling-dashboards" className="law-win">
              <div className="law-content">
                <Head chip="3 fields to complete" good />
                <form className="occ-short">
                  <Field label="Your name" value={s.aName} focused={s.aFocus === 'name'} box={{ 'data-target': 'a-name' }} />
                  <div className="occ-group">
                    <Field label="Work email" value={s.aEmail} focused={s.aFocus === 'email'} box={{ 'data-target': 'a-email' }} />
                    <span className="occ-hint">We'll send the joining link here.</span>
                  </div>
                  <div className="occ-group occ-group--seats">
                    <span className="occ-label">Number of seats</span>
                    <Segmented items={['1', '2', '3', '4', '5+']} value={0} className="occ-seats" />
                  </div>
                  <Button variant="primary" size="large" className="occ-submit occ-register" data-target="a-register" data-cursor="pointer"
                    data-done={s.aDone || undefined}>
                    <States value={s.aDone ? 'done' : 'idle'} states={{
                      idle: "Register — it's free",
                      done: <span className="occ-done"><Icon name="check" size={14} stroke={2.2} />You're registered</span>,
                    }} />
                  </Button>
                </form>
              </div>
            </Window>
          }
        />
      )}
    </Stage>
    </LawVideo>
  )
}
