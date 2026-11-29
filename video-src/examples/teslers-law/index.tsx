import { Plane } from 'lucide-react'
import { Button, Field, Menu, Popover, Stage, States, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './tesler.css'

// Tesler's Law: the same flight search on Velocair, told twice.
// Before: the traveler types "athens" in "Origin airport code", presses
// Search, and the form refuses it: it wants the 3-letter code.
// After: the traveler types "ath" in "From", the form suggests
// "Athens, Greece  ATH", one tap fills it in, and Search works.
// The work (finding the code) did not go away; the software does it now.
// Real strings: the title, the field labels, the typed text, the error,
// the two suggestions, the button, the chips.

type S = {
  scene: Scene; returning: boolean
  bFrom: string; bFocus: boolean; bError: boolean
  aFrom: string; aFocus: boolean; aMenu: boolean; aHover: number; aPicked: boolean
}

const initial: S = {
  scene: 'before', returning: false,
  bFrom: '', bFocus: false, bError: false,
  aFrom: '', aFocus: false, aMenu: false, aHover: -1, aPicked: false,
}
const poster: S = { ...initial, scene: 'after', aFrom: 'ath', aFocus: true, aMenu: true, aHover: 0 }

const REST = { x: 560, y: 450 }

async function script(a: Act<S>) {
  // BEFORE: a city name, refused
  await a.wait(700)
  await a.click({ at: 'b-from', x: 0.7, y: 0.5 })
  a.put({ bFocus: true })
  await a.wait(250)
  await a.type('bFrom', 'athens', { interval: 70 })
  await a.wait(400)
  await a.click({ at: 'b-search', x: 0.93, y: 0.7 })
  a.put({ bFocus: false, bError: true })
  await a.wait(2300)

  // To AFTER
  a.mark('after')
  await a.move(REST, { duration: 500 })
  a.put({ scene: 'after' })
  await a.wait(1300)
  await a.snap({ bFrom: '', bFocus: false, bError: false }, 'pane-before')
  await a.click({ at: 'a-from', x: 0.7, y: 0.5 })
  a.put({ aFocus: true })
  await a.wait(250)
  await a.type('aFrom', 'ath', { interval: 90 })
  a.put({ aMenu: true })
  await a.wait(900)
  await a.move({ at: 'a-opt', x: 0.8, y: 0.5 })
  a.put({ aHover: 0 })
  await a.wait(200)
  await a.click({ at: 'a-opt', x: 0.8, y: 0.5 })
  a.put({ aFrom: 'Athens, Greece (ATH)', aPicked: true, aFocus: false })
  await a.wait(150)
  a.put({ aMenu: false })
  await a.move(REST, { duration: 700 })
  await a.wait(2000)

  await loopBack(a, {}, { aFrom: '', aFocus: false, aMenu: false, aHover: -1, aPicked: false })
}

function Second({ label, placeholder, value }: { label: string; placeholder?: string; value?: string }) {
  return <Field label={label} value={value ?? ''} placeholder={placeholder} className="tes-field" />
}

export default function Tesler() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law tes">
      {(s) => (
        <LawFrame
          law="Tesler's Law"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'Customers type “athens”. The form demands a 3-letter code.',
            after: 'Customers type “ath”. The form finds the airport for them.',
          }}
          before={
            <Window url="velocair.com/booking" className="law-win">
              <div className="law-content">
                <div className="tes-titlerow">
                  <div className="tes-title">Flight search</div>
                  <div className="tes-chip tes-chip--bad" data-on={s.bError || undefined}>City names not accepted</div>
                </div>
                <div className="tes-group">
                  <Field label="Origin airport code" value={s.bFrom} focused={s.bFocus} status={s.bError ? 'error' : undefined}
                    className="tes-field" box={{ 'data-target': 'b-from' }} />
                  <div className="tes-lane" data-tone={s.bError ? 'error' : undefined}>
                    <States value={s.bError ? 'error' : 'hint'} align="start" states={{
                      hint: <span className="tes-msg">Official 3-letter code only</span>,
                      error: <span className="tes-msg tes-msg--error">Use the 3-letter airport code, like ATH.</span>,
                    }} />
                  </div>
                </div>
                <div className="tes-group">
                  <Second label="Destination airport code" placeholder="e.g. LHR" />
                  <div className="tes-lane" />
                </div>
                <div className="tes-row">
                  <Second label="Departure date" placeholder="DD/MM/YYYY" />
                  <Second label="Fare class" placeholder="Y, B, M, K, T…" />
                </div>
                <div className="tes-actions">
                  <Button variant="primary" size="large" data-target="b-search" data-cursor="pointer">Search flights</Button>
                </div>
              </div>
            </Window>
          }
          after={
            <Window url="velocair.com/booking" className="law-win">
              <div className="law-content">
                <div className="tes-titlerow">
                  <div className="tes-title">Flight search</div>
                  <div className="tes-chip tes-chip--good" data-on={s.aPicked || undefined}>Airport found for you</div>
                </div>
                <div className="tes-group tes-anchor">
                  <Field label="From" value={s.aFrom} focused={s.aFocus} status={s.aPicked ? 'valid' : undefined}
                    placeholder="City or airport" className="tes-field" box={{ 'data-target': 'a-from' }} />
                  <div className="tes-lane">
                    <span className="tes-msg">Type a city. We'll find the airport.</span>
                  </div>
                  <Popover show={s.aMenu} className="tes-pop">
                    <Menu value={s.aHover} items={[
                      <span className="tes-opt" data-target="a-opt" data-cursor="pointer">
                        <Plane size={16} strokeWidth={1.75} className="tes-opt__icon" />
                        <span className="tes-opt__name">Athens, Greece</span>
                        <span className="tes-opt__code">ATH</span>
                      </span>,
                      <span className="tes-opt">
                        <Plane size={16} strokeWidth={1.75} className="tes-opt__icon" />
                        <span className="tes-opt__name">Athens, GA, USA</span>
                        <span className="tes-opt__code">AHN</span>
                      </span>,
                    ]} />
                  </Popover>
                </div>
                <div className="tes-group">
                  <Second label="To" value="London (all airports)" />
                  <div className="tes-lane" />
                </div>
                <div className="tes-row">
                  <Second label="Departure" value="12 Oct" />
                  <Second label="Fare" value="Economy Light" />
                </div>
                <div className="tes-actions">
                  <Button variant="primary" size="large" data-target="a-search" data-cursor="pointer">Search flights</Button>
                </div>
              </div>
            </Window>
          }
        />
      )}
    </Stage>
    </LawVideo>
  )
}
