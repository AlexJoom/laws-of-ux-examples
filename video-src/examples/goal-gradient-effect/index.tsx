import { Check, Coffee, Gift } from 'lucide-react'
import { Bar, Button, Count, Field, Roll, Stage, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './gg.css'

// Goal-Gradient Effect: Beanhouse Coffee's rewards and checkout, told twice.
// Both versions are exactly as far from the goal: 8 more coffees for the free
// one, and the same checkout. A neutral chip says so on both sides.
// Before: progress is words. "You have 2 stamps. Collect 10..." and
// "Step 2 of 6". The customer clicks Continue and only a number changes.
// After: a stamp card with 12 slots, 4 already stamped (2 were a gift), and a
// checkout bar already a third full. Continue fills the bar to two thirds and
// the button counts down to "1 short step left".
// Real strings: the title, the rewards line, the step line, the address, the
// button, the chip.

type S = {
  scene: Scene; returning: boolean
  bStep: number
  aStep: number
}

const REST = { x: 560, y: 450 }
const initial: S = { scene: 'before', returning: false, bStep: 2, aStep: 0 }
const poster: S = { scene: 'after', returning: false, bStep: 2, aStep: 0 }

async function script(a: Act<S>) {
  // BEFORE: Continue, and only a number in a sentence moves
  await a.wait(1900)
  await a.click({ at: 'b-continue', x: 0.8, y: 0.6 })
  a.put({ bStep: 3 })
  await a.wait(600)
  await a.move(REST, { duration: 700 })
  await a.wait(1700)

  // To AFTER
  a.mark('after')
  a.put({ scene: 'after' })
  await a.wait(1600)
  await a.snap({ bStep: 2 }, 'pane-before')
  await a.click({ at: 'a-continue', x: 0.85, y: 0.6 })
  a.put({ aStep: 1 })
  await a.wait(800)
  await a.move(REST, { duration: 700 })
  await a.wait(2300)

  await loopBack(a, {}, { aStep: 0 })
}

function Head() {
  return (
    <div className="gg-titlerow">
      <div className="gg-title"><Coffee size={18} strokeWidth={2.25} /> Beanhouse Rewards</div>
      <div className="gg-chip">8 coffees to the free one</div>
    </div>
  )
}

function Stamps() {
  return (
    <div className="gg-card">
      <div className="gg-slots">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="gg-slot" data-on={i < 4 || undefined} data-gift={i < 2 || undefined}>
            {i < 4 ? <Coffee size={16} strokeWidth={2.25} /> : i === 11 ? <Gift size={16} strokeWidth={2} /> : null}
          </span>
        ))}
      </div>
      <div className="gg-card__text"><b>4 of 12 stamped</b> — the first two were on us.</div>
    </div>
  )
}

export default function GoalGradient() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law gg">
      {(s) => (
        <LawFrame
          law="Goal-Gradient Effect"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'Progress is only numbers in a sentence. The goal feels far.',
            after: 'Same distance to go, but the card shows a third already done.',
          }}
          before={
            <Window url="order.beanhouse.coffee/account" className="law-win">
              <div className="law-content">
                <Head />
                <div className="gg-plain">You have 2 stamps. Collect 10 for a free coffee.</div>
                <div className="gg-checkout">
                  <div className="gg-co-title">Checkout</div>
                  <div className="gg-step"><Roll>{`Step ${s.bStep} of 6`}</Roll></div>
                  <div className="gg-form">
                    <Field value="14 Harbour Street" className="gg-field" />
                    <Button variant="primary" data-target="b-continue" data-cursor="pointer">Continue</Button>
                  </div>
                </div>
                <div className="gg-filler">
                  <Bar w={110} h={8} r={4} tone={3} />
                  <Bar w={300} h={6} r={3} tone={1} />
                  <Bar w={240} h={6} r={3} tone={1} />
                </div>
              </div>
            </Window>
          }
          after={
            <Window url="order.beanhouse.coffee/account" className="law-win">
              <div className="law-content">
                <Head />
                <Stamps />
                <div className="gg-checkout">
                  <div className="gg-co-title">Checkout</div>
                  <div className="gg-progress">
                    <div className="gg-progress__row">
                      <span>Delivery details</span>
                      <span className="gg-pct"><Count value={s.aStep ? 66 : 33} format={(n) => `${Math.round(n)}%`} /> done</span>
                    </div>
                    <div className="gg-track"><span className="gg-fill" style={{ width: s.aStep ? '66%' : '33%' }} /></div>
                    <div className="gg-skip"><Check size={14} strokeWidth={2.75} /> Account found — payment step skipped</div>
                  </div>
                  <div className="gg-form">
                    <Field value="14 Harbour Street" className="gg-field" />
                    <Button variant="primary" data-target="a-continue" data-cursor="pointer">
                      {s.aStep ? 'Continue — 1 short step left' : 'Continue — 2 short steps left'}
                    </Button>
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
