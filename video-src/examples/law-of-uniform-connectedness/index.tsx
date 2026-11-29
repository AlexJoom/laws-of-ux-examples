import { Button, Field, Icon, Stage, States, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './connected.css'

// Law of Uniform Connectedness: a shop's checkout, same pieces twice.
// Before: four step boxes float apart with uneven gaps; the shopper clicks
// Continue and nothing in the steps says where they are now. The Search
// button sits far from its box; two price boxes sit apart with no label.
// After: one line runs through the steps and fills to the next one on
// Continue; the search box and its button share one edge; a dash and a
// label join the two prices.
// Real strings: the title, the four steps, the section heading, the
// button, the search line, the prices and their label, the chip.

type S = {
  scene: Scene; returning: boolean
  bStep: number; bChip: boolean
  aStep: number; aChip: boolean
}

const initial: S = { scene: 'before', returning: false, bStep: 2, bChip: false, aStep: 2, aChip: false }
const poster: S = { ...initial, scene: 'after', aStep: 3, aChip: true }

const REST = { x: 520, y: 462 }
const STEPS = ['Cart', 'Shipping', 'Payment', 'Confirm']

async function script(a: Act<S>) {
  // BEFORE: Continue, then the shopper looks for where they are
  await a.wait(800)
  await a.click({ at: 'b-continue', x: 0.8, y: 0.6 })
  a.put({ bStep: 3 })
  await a.wait(500)
  await a.move({ at: 'b-step-2', x: 0.5, y: 1.35 }, { duration: 800 })
  a.put({ bChip: true })
  await a.wait(500)
  await a.move({ at: 'b-step-1', x: 0.5, y: 1.6 }, { duration: 700 })
  await a.wait(500)
  await a.move(REST, { duration: 900 })
  await a.wait(1300)

  // To AFTER
  a.mark('after')
  a.put({ scene: 'after' })
  await a.wait(1300)
  await a.snap({ bStep: 2, bChip: false }, 'pane-before')
  await a.click({ at: 'a-continue', x: 0.8, y: 0.6 })
  a.put({ aStep: 3 })
  await a.wait(700)
  a.put({ aChip: true })
  await a.move(REST, { duration: 800 })
  await a.wait(2200)

  await loopBack(a, {}, { aStep: 2, aChip: false })
}

function Section({ prefix, step }: { prefix: string; step: number }) {
  return (
    <div className="conn-section">
      <States value={step === 2 ? 'ship' : 'pay'} align="start" states={{
        ship: <span className="conn-h">Shipping address</span>,
        pay: <span className="conn-h">Payment details</span>,
      }} />
      <Button variant="primary" size="large" className="conn-continue" data-target={`${prefix}-continue`} data-cursor="pointer">
        {step === 2 ? 'Continue to payment' : 'Continue to confirm'}
      </Button>
    </div>
  )
}

function Head({ chip }: { chip: { on: boolean; text: string; good?: boolean } }) {
  return (
    <div className="conn-titlerow">
      <div className="conn-title">Checkout</div>
      <div className={`conn-chip ${chip.good ? 'conn-chip--good' : 'conn-chip--bad'}`} data-on={chip.on || undefined}>{chip.text}</div>
    </div>
  )
}

export default function Connected() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law conn">
      {(s) => (
        <LawFrame
          law="Law of Uniform Connectedness"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'Loose pieces. Which step am I on? What are these two boxes?',
            after: 'A line joins the steps, a label joins the boxes. All clear.',
          }}
          before={
            <Window url="homegear.shop/checkout" className="law-win">
              <div className="law-content">
                <Head chip={{ on: s.bChip, text: 'Which step am I on?' }} />
                <div className="conn-b-steps">
                  {STEPS.map((t, i) => (
                    <div key={t} className="conn-b-step" data-target={`b-step-${i}`}>
                      <span className="conn-b-step__t">{t}</span>
                      <span className="conn-b-step__n">Step {i + 1}</span>
                    </div>
                  ))}
                </div>
                <Section prefix="b" step={s.bStep} />
                <div className="conn-extra">
                  <div className="conn-label">Add another item before you pay</div>
                  <div className="conn-b-search">
                    <Field value="" placeholder="Search products" className="conn-b-field" />
                    <span className="conn-b-link">Search</span>
                  </div>
                  <div className="conn-b-price">
                    <Field value="20" className="conn-price" />
                    <Field value="150" className="conn-price" />
                  </div>
                </div>
              </div>
            </Window>
          }
          after={
            <Window url="homegear.shop/checkout" className="law-win">
              <div className="law-content">
                <Head chip={{ on: s.aChip, text: `Step ${s.aStep} of 4`, good: true }} />
                <div className="conn-a-steps" style={{ ['--fill' as string]: (s.aStep - 1) / 3 }}>
                  <span className="conn-a-track"><span className="conn-a-fill" /></span>
                  {STEPS.map((t, i) => {
                    const n = i + 1
                    const st = n < s.aStep ? 'done' : n === s.aStep ? 'current' : 'todo'
                    return (
                      <div key={t} className="conn-a-step" data-state={st}>
                        <span className="conn-a-dot">
                          <span className="conn-a-num">{n}</span>
                          <span className="conn-a-tick"><Icon name="check" size={12} stroke={2.6} /></span>
                        </span>
                        <span className="conn-a-label">{t}</span>
                      </div>
                    )
                  })}
                </div>
                <Section prefix="a" step={s.aStep} />
                <div className="conn-extra">
                  <div className="conn-label">Add another item before you pay</div>
                  <div className="conn-a-search">
                    <Field value="" placeholder="Search products" className="conn-a-field" />
                    <Button variant="primary" size="large" className="conn-a-go">Search</Button>
                  </div>
                  <div className="conn-a-price">
                    <span className="conn-a-plabel">Price range (€)</span>
                    <Field value="20" className="conn-price" />
                    <span className="conn-dash">–</span>
                    <Field value="150" className="conn-price" />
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
