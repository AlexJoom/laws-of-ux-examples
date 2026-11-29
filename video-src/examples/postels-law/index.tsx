import { Bar, Button, Field, Stage, States, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './postel.css'

// Postel's Law: the same phone number at the same checkout, told twice.
// Before: the customer types "+30 210 555 0199" the way it is written on
// their card and presses Continue; the field turns red and the line under it
// shouts INVALID FORMAT. A chip says the order is stuck.
// After: the same number, the same button; the field accepts it with a tick
// and the line under it shows the tidy version it will save
// (+302105550199). The chip says the order moves on.
// Real strings: the title, the step, the item and price, the field label,
// the typed number, the hint/error/confirmation, the button, the chip.

type S = {
  scene: Scene; returning: boolean
  bPhone: string; bFocus: boolean; bError: boolean
  aPhone: string; aFocus: boolean; aOk: boolean
}

const NUMBER = '+30 210 555 0199'

const initial: S = { scene: 'before', returning: false, bPhone: '', bFocus: false, bError: false, aPhone: '', aFocus: false, aOk: false }
const poster: S = { ...initial, scene: 'after', aPhone: NUMBER, aOk: true }

const REST = { x: 520, y: 455 }

async function script(a: Act<S>) {
  // BEFORE: the number is typed as people write it, and refused
  await a.wait(500)
  await a.click({ at: 'b-phone', x: 0.8, y: 0.5 })
  a.put({ bFocus: true })
  await a.type('bPhone', NUMBER, { interval: 50 })
  await a.wait(350)
  await a.click({ at: 'b-continue', x: 0.85, y: 0.6 })
  a.put({ bFocus: false, bError: true })
  await a.move(REST, { duration: 700 })
  await a.wait(1300)

  // To AFTER
  a.mark('after')
  a.put({ scene: 'after' })
  await a.wait(1100)
  await a.snap({ bPhone: '', bFocus: false, bError: false }, 'pane-before')
  await a.click({ at: 'a-phone', x: 0.8, y: 0.5 })
  a.put({ aFocus: true })
  await a.type('aPhone', NUMBER, { interval: 50 })
  await a.wait(350)
  await a.click({ at: 'a-continue', x: 0.85, y: 0.6 })
  a.put({ aFocus: false, aOk: true })
  await a.move(REST, { duration: 700 })
  await a.wait(1600)

  await loopBack(a, {}, { aPhone: '', aFocus: false, aOk: false })
}

function Checkout({ prefix, phone, focus, status, chip, lane }: {
  prefix: string; phone: string; focus: boolean; status?: 'valid' | 'error'
  chip: React.ReactNode; lane: React.ReactNode
}) {
  return (
    <div className="law-content">
      <div className="pos-titlerow">
        <div>
          <div className="pos-title">Delivery details</div>
          <div className="pos-step">Step 2 of 3</div>
        </div>
        {chip}
      </div>
      <div className="pos-item">
        <span className="pos-thumb" />
        <span className="pos-item-name">Linen throw blanket × 1</span>
        <span className="pos-price">€64.00</span>
      </div>
      <Field label="Delivery address" value="12 Ermou St, Athens" className="pos-quiet" />
      <div className="pos-group">
        <Field label="Mobile phone" value={phone} focused={focus} status={status} box={{ 'data-target': `${prefix}-phone` }} />
        <div className="pos-lane">{lane}</div>
      </div>
      <Button variant="primary" size="large" className="pos-btn" data-target={`${prefix}-continue`}>Continue to payment</Button>
      <div className="pos-next">
        <Bar w={64} h={8} r={4} tone={2} />
        <div className="pos-next-row"><Bar w={28} h={18} r={4} tone={1} /><Bar w={150} h={7} r={3.5} tone={1} /></div>
        <div className="pos-next-row"><Bar w={28} h={18} r={4} tone={1} /><Bar w={120} h={7} r={3.5} tone={1} /></div>
      </div>
    </div>
  )
}

export default function Postel() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law pos">
      {(s) => (
        <LawFrame
          law="Postel's Law"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'A customer types their phone number. The form rejects it.',
            after: 'Same number. The form accepts it and tidies it up itself.',
          }}
          before={
            <Window url="fernvalegoods.com/checkout" className="law-win">
              <Checkout
                prefix="b" phone={s.bPhone} focus={s.bFocus} status={s.bError ? 'error' : undefined}
                chip={<div className="pos-chip pos-chip--bad" data-on={s.bError || undefined}>Order stuck</div>}
                lane={
                  <States value={s.bError ? 'error' : 'hint'} align="start" states={{
                    hint: <span className="pos-msg">Format: 10 digits, no spaces, no symbols, no country code.</span>,
                    error: <span className="pos-msg pos-msg--bad">INVALID FORMAT. Digits only, no spaces or symbols.</span>,
                  }} />
                }
              />
            </Window>
          }
          after={
            <Window url="fernvalegoods.com/checkout" className="law-win">
              <Checkout
                prefix="a" phone={s.aPhone} focus={s.aFocus} status={s.aOk ? 'valid' : undefined}
                chip={<div className="pos-chip pos-chip--good" data-on={s.aOk || undefined}>On to payment</div>}
                lane={
                  <States value={s.aOk ? 'ok' : 'hint'} align="start" states={{
                    hint: <span className="pos-msg">Any format works. We'll tidy it up.</span>,
                    ok: <span className="pos-msg pos-msg--good">✓ We'll use <b>+302105550199</b></span>,
                  }} />
                }
              />
            </Window>
          }
        />
      )}
    </Stage>
    </LawVideo>
  )
}
