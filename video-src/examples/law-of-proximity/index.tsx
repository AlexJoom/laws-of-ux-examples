import { Field, Icon, Stage, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './proximity.css'

// Law of Proximity: the same shipping form, told twice.
// Before: every label sits exactly halfway between two boxes (each label is
// really under its own box). The shopper looks for the postal code box,
// hesitates between the box above "Postal code" and the box below it, picks
// the one below, types 10115, and gets an error: that box was City.
// After: each label sits right on top of its box, with clear space between
// pairs. The cursor goes straight to the right box; the code is accepted.
// Real strings: the title, the four labels, the typed values, the chip.

type S = {
  scene: Scene; returning: boolean
  bFocus: boolean; bCity: string; bError: boolean
  aFocus: boolean; aPostal: string; aValid: boolean
}

const LABELS = ['Full name', 'Street address', 'Postal code', 'City'] as const
const FILLED = ['Anna Weber', 'Lindenstraße 12']
const CODE = '10115'

const initial: S = { scene: 'before', returning: false, bFocus: false, bCity: '', bError: false, aFocus: false, aPostal: '', aValid: false }
const poster: S = { scene: 'before', returning: false, bFocus: false, bCity: CODE, bError: true, aFocus: false, aPostal: '', aValid: false }

const REST = { x: 560, y: 452 }

async function script(a: Act<S>) {
  // BEFORE: which box is "Postal code"?
  await a.wait(800)
  // The eye lands on the label, then wavers: the box above, or the box below?
  await a.move({ at: 'b-label-2', x: 1.15, y: 0.5 }, { duration: 900 })
  await a.wait(350)
  await a.move({ at: 'b-box-2', x: 0.55, y: 0.5 }, { duration: 450 })
  await a.wait(450)
  await a.click({ at: 'b-box-3', x: 0.55, y: 0.55 })
  a.put({ bFocus: true })
  await a.wait(250)
  await a.type('bCity', CODE, { interval: 90 })
  await a.wait(350)
  a.put({ bError: true, bFocus: false })
  await a.wait(1900)

  // To AFTER
  a.mark('after')
  await a.move(REST, { duration: 600 })
  a.put({ scene: 'after' })
  await a.wait(1300)
  await a.snap({ bFocus: false, bCity: '', bError: false }, 'pane-before')
  await a.click({ at: 'a-box-2', x: 0.55, y: 0.55 })
  a.put({ aFocus: true })
  await a.wait(250)
  await a.type('aPostal', CODE, { interval: 90 })
  await a.wait(300)
  a.put({ aValid: true, aFocus: false })
  await a.move(REST, { duration: 700 })
  await a.wait(2000)

  await loopBack(a, {}, { aFocus: false, aPostal: '', aValid: false })
}

function Chip({ tone, on, children }: { tone: 'bad' | 'good'; on: boolean; children: React.ReactNode }) {
  return <div className={`prox-chip prox-chip--${tone}`} data-on={on || undefined}>{children}</div>
}

export default function Proximity() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law prox">
      {(s) => (
        <LawFrame
          law="Law of Proximity"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'Labels float between boxes. The shopper types in the wrong one.',
            after: 'Each label sits right on its box. The shopper gets it right.',
          }}
          before={
            <Window url="shop.example.com/checkout/shipping" className="law-win">
              <div className="law-content">
                <div className="prox-titlerow">
                  <div className="prox-title">Shipping details</div>
                  <Chip tone="bad" on={s.bError}>Error: “{CODE}” is not a city</Chip>
                </div>
                {/* Each label is under its own box, exactly as far from the next box */}
                <div className="prox-form prox-form--before">
                  {LABELS.map((l, i) => [
                    <Field
                      key={`box-${l}`}
                      value={i < 2 ? FILLED[i]! : i === 3 ? s.bCity : ''}
                      focused={i === 3 && s.bFocus}
                      status={i === 3 && s.bError ? 'error' : undefined}
                      box={{ 'data-target': `b-box-${i}`, 'data-cursor': 'ibeam' }}
                    />,
                    <div key={l} className="prox-label" data-target={`b-label-${i}`}>{l}</div>,
                  ])}
                  <div className="prox-check prox-check--far">
                    <span className="prox-box" />
                    <span>Billing address is the same as shipping</span>
                  </div>
                </div>
              </div>
            </Window>
          }
          after={
            <Window url="shop.example.com/checkout/shipping" className="law-win">
              <div className="law-content">
                <div className="prox-titlerow">
                  <div className="prox-title">Shipping details</div>
                  <Chip tone="good" on={s.aValid}>Right box, first try</Chip>
                </div>
                <div className="prox-form prox-form--after">
                  {LABELS.map((l, i) => (
                    <div key={l} className="prox-pair">
                      <div className="prox-label">{l}</div>
                      <Field
                        value={i < 2 ? FILLED[i]! : i === 2 ? s.aPostal : ''}
                        focused={i === 2 && s.aFocus}
                        trailing={i === 2 ? <span className="prox-ok" data-on={s.aValid || undefined}><Icon name="check" size={16} stroke={2} /></span> : undefined}
                        box={{ 'data-target': `a-box-${i}`, 'data-cursor': 'ibeam' }}
                      />
                    </div>
                  ))}
                  <div className="prox-check">
                    <span className="prox-box" />
                    <span>Billing address is the same as shipping</span>
                  </div>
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
