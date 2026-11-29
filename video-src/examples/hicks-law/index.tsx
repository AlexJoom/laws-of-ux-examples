import { Check } from 'lucide-react'
import { Bar, Button, Segmented, Stage, States, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './hick.css'

// Hick's Law: the CloudMetric pricing page, told twice.
// Before: six plans, six ways to pay, eight extras. The visitor's cursor
// goes from plan to plan, comparing; a chip counts what there is to compare
// (about 45 details), then says the visitor left ("I'll come back later").
// After: three plans, one marked "Most popular". The cursor goes straight to
// it and starts the free trial. The chip says only 12 details remain.
// Real strings: the title, the plan names and prices, the buttons, the chip.
// Plan features are placeholder lines: their number is the point.

type S = {
  scene: Scene; returning: boolean
  bChip: boolean; bLeft: boolean
  aChip: boolean; aDone: boolean
}

const OLD = [
  { n: 'Nano', p: '$5' }, { n: 'Micro', p: '$12' }, { n: 'Starter', p: '$29' },
  { n: 'Growth', p: '$59' }, { n: 'Scale', p: '$119' }, { n: 'Enterprise', p: '$—' },
]
const BILLING = ['Monthly', 'Annual', 'Biennial', 'Usage-based', 'Per-seat', 'Volume-tiered']
const ADDONS = ['Extra seats +$4', 'Audit log +$15', 'Data export +$9', 'White-label +$49', 'API boost +$19', 'Premium SLA +$99']
const LINES = [[92, 70, 84, 60, 76], [80, 88, 64, 78, 58], [86, 66, 90, 72, 62], [74, 92, 68, 82, 66], [90, 72, 80, 62, 86], [70, 84, 76, 88, 60]]

const NEW = [
  { n: 'Starter', p: '$29', u: '/mo', lines: [96, 78, 64, 88] },
  { n: 'Growth', p: '$59', u: '/mo', lines: [90, 82, 70, 94], top: true },
  { n: 'Enterprise', p: "Let's talk", u: '', lines: [100, 74, 86, 68] },
]

const REST = { x: 520, y: 450 }
const initial: S = { scene: 'before', returning: false, bChip: false, bLeft: false, aChip: false, aDone: false }
const poster: S = { scene: 'after', returning: false, bChip: false, bLeft: false, aChip: true, aDone: true }

async function script(a: Act<S>) {
  // BEFORE: the visitor compares plan after plan, then gives up
  await a.wait(700)
  await a.move({ at: 'b-plan-0', x: 0.78, y: 0.42 })
  a.put({ bChip: true })
  await a.wait(450)
  await a.move({ at: 'b-plan-3', x: 0.78, y: 0.42 })
  await a.wait(450)
  await a.move({ at: 'b-plan-1', x: 0.78, y: 0.42 })
  await a.wait(400)
  await a.move({ at: 'b-plan-4', x: 0.78, y: 0.42 })
  await a.wait(400)
  await a.move({ at: 'b-plan-2', x: 0.78, y: 0.42 })
  await a.wait(500)
  // ...and leaves without choosing
  await a.move(REST, { duration: 700 })
  a.put({ bLeft: true })
  await a.wait(1900)

  // To AFTER
  a.mark('after')
  a.put({ scene: 'after' })
  await a.wait(1200)
  await a.snap({ bChip: false, bLeft: false }, 'pane-before')
  a.put({ aChip: true })
  await a.wait(500)
  await a.click({ at: 'a-trial', x: 0.85, y: 0.6 })
  a.put({ aDone: true })
  await a.wait(700)
  await a.move(REST, { duration: 700 })
  await a.wait(1600)

  await loopBack(a, {}, { aChip: false, aDone: false })
}

export default function Hick() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law hick">
      {(s) => (
        <LawFrame
          law="Hick's Law"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'Six plans, six ways to pay, eight extras. The visitor leaves.',
            after: 'Three plans, one marked popular. The visitor picks in seconds.',
          }}
          before={
            <Window url="cloudmetric.io/pricing" className="law-win">
              <div className="law-content">
                <div className="hick-titlerow">
                  <div className="hick-title">Choose your plan</div>
                  <div className="hick-chip hick-chip--bad" data-on={s.bChip || undefined}>
                    <States value={s.bLeft ? 'left' : 'count'} align="center" states={{
                      count: '45 details to compare',
                      left: 'Left: “I’ll come back later”',
                    }} />
                  </div>
                </div>
                <Segmented className="hick-seg" items={BILLING} value={0} />
                <div className="hick-grid">
                  {OLD.map((p, i) => (
                    <div key={p.n} className="hick-old" data-target={`b-plan-${i}`}>
                      <div className="hick-old__head">
                        <span className="hick-old__name">{p.n}</span>
                        <span className="hick-old__price">{p.p}</span>
                      </div>
                      <div className="hick-lines">
                        {LINES[i]!.map((w, k) => <Bar key={k} w={w} h={5} r={2.5} tone={2} />)}
                      </div>
                      <Button size="small" className="hick-old__btn">{i === 5 ? 'Contact us' : 'Select'}</Button>
                    </div>
                  ))}
                </div>
                <div className="hick-addons">
                  <span className="hick-addons__label">Customize with add-ons:</span>
                  {ADDONS.map((t) => <span key={t} className="hick-addon">{t}</span>)}
                </div>
              </div>
            </Window>
          }
          after={
            <Window url="cloudmetric.io/pricing" className="law-win">
              <div className="law-content">
                <div className="hick-titlerow">
                  <div className="hick-title">Simple pricing that grows with you</div>
                  <div className="hick-chip hick-chip--good" data-on={s.aChip || undefined}>12 details to compare</div>
                </div>
                <div className="hick-row">
                  {NEW.map((p) => (
                    <div key={p.n} className="hick-new" data-top={p.top || undefined}>
                      <span className="hick-pop">{p.top ? 'Most popular' : ''}</span>
                      <span className="hick-new__name">{p.n}</span>
                      <span className="hick-new__price">{p.p}{p.u && <span className="hick-new__unit">{p.u}</span>}</span>
                      <div className="hick-lines hick-lines--new">
                        {p.lines.map((w, k) => <Bar key={k} w={w} h={6} r={3} tone={2} />)}
                      </div>
                      {p.top ? (
                        <Button variant="primary" className="hick-new__btn" data-target="a-trial" data-cursor="pointer"
                          icon={s.aDone ? <Check size={14} strokeWidth={2.5} /> : undefined}>
                          {s.aDone ? 'Trial started' : 'Start free trial'}
                        </Button>
                      ) : (
                        <Button className="hick-new__btn">{p.n === 'Enterprise' ? 'Contact sales' : 'Start free trial'}</Button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="hick-compare">Compare all features →</div>
                <div className="hick-faq">
                  <Bar w={150} h={8} r={4} tone={3} />
                  <Bar w={380} h={6} r={3} tone={1} />
                  <Bar w={320} h={6} r={3} tone={1} />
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
