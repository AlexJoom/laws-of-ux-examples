import { Stage, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './pragnanz.css'

// Law of Prägnanz: BeanLedger's June dashboard for a coffee roaster, told twice.
// Before: color blends, three numbers in three fonts, badges, and a tilted
// "3D" pie with nine slices. The owner wants to know: does Cold Brew Kit sell
// more than Gift Box? The cursor goes from one slice to the other and back;
// a chip says it: hard to tell.
// After: the same numbers, plain. Three matching tiles, then four flat bars
// that grow in. The cursor touches Cold Brew, then Gift Box: the answer is
// plain at once.
// Real strings: the title, the three key numbers, the product names and
// percentages (the clutter is the point of Before), the chips.

type S = {
  scene: Scene; returning: boolean
  bAsk: boolean
  aBars: boolean; aAnswer: boolean
}

const MIX: [string, number, string][] = [
  ['Espresso Blend', 32, '#7c3aed'], ['Filter Roast', 24, '#db2777'], ['Cold Brew Kit', 18, '#f59e0b'],
  ['Gift Box', 12, '#10b981'], ['Decaf Blend', 5, '#3b82f6'], ['Ceramic Mugs', 3, '#ef4444'],
  ['Hand Grinder', 2.5, '#a3e635'], ['Subscription Add-on', 2, '#14b8a6'], ['Stickers', 1.5, '#64748b'],
]
const KEYS = [
  { label: 'Revenue', value: '€48,250', sub: '▲ +12% vs May' },
  { label: 'New customers', value: '312', sub: '▲ +8% vs May' },
  { label: 'Churn', value: '2.4%', sub: '▼ −0.3 pts vs May' },
]

// The pie: slices start at the top and run clockwise; the disc is squashed
// to 62% of its height to look tilted
const PIE = 150
const conic = (() => {
  let at = 0
  return `conic-gradient(${MIX.map(([, p, c]) => { const s = `${c} ${at}% ${at + p}%`; at += p; return s }).join(', ')})`
})()
function sliceMark(name: string) {
  let at = 0
  for (const [n, p] of MIX) {
    if (n === name) break
    at += p
  }
  const p = MIX.find(([n]) => n === name)![1]
  const a = ((at + p / 2) / 100) * Math.PI * 2
  const r = PIE * 0.3
  return { left: PIE / 2 + r * Math.sin(a), top: PIE / 2 - 24 - r * Math.cos(a) * 0.62 }
}

const initial: S = { scene: 'before', returning: false, bAsk: false, aBars: false, aAnswer: false }
const poster: S = { scene: 'after', returning: false, bAsk: false, aBars: true, aAnswer: true }

const REST = { x: 560, y: 450 }

async function script(a: Act<S>) {
  // BEFORE: which slice is bigger?
  await a.wait(900)
  await a.move({ at: 'b-slice-Cold Brew Kit', x: 0.5, y: 0.5 }, { duration: 900 })
  await a.wait(450)
  await a.move({ at: 'b-slice-Gift Box', x: 0.5, y: 0.5 }, { duration: 500 })
  a.put({ bAsk: true })
  await a.wait(450)
  await a.move({ at: 'b-slice-Cold Brew Kit', x: 0.5, y: 0.5 }, { duration: 500 })
  await a.wait(400)
  await a.move({ at: 'b-slice-Gift Box', x: 0.5, y: 0.5 }, { duration: 500 })
  await a.wait(1500)

  // To AFTER
  a.mark('after')
  await a.move(REST, { duration: 600 })
  a.put({ scene: 'after' })
  await a.wait(1100)
  await a.snap({ bAsk: false }, 'pane-before')
  a.put({ aBars: true })
  await a.wait(1100)
  await a.move({ at: 'a-bar-Cold Brew Kit', x: 0.6, y: 0.5 }, { duration: 650 })
  await a.wait(300)
  await a.move({ at: 'a-bar-Gift Box', x: 0.6, y: 0.5 }, { duration: 300 })
  a.put({ aAnswer: true })
  await a.wait(500)
  await a.move(REST, { duration: 800 })
  await a.wait(1600)

  await loopBack(a, {}, { aBars: false, aAnswer: false })
}

function Chip({ tone, on, children }: { tone: 'bad' | 'good'; on: boolean; children: React.ReactNode }) {
  return <div className={`prag-chip prag-chip--${tone}`} data-on={on || undefined}>{children}</div>
}

export default function Pragnanz() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law prag">
      {(s) => (
        <LawFrame
          law="Law of Prägnanz"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'Nine tilted pie slices. Which product sells more? Hard to say.',
            after: 'The same numbers as plain bars. The answer is clear at a glance.',
          }}
          before={
            <Window url="app.beanledger.io/dashboard" className="law-win">
              <div className="law-content prag-b">
                <div className="prag-b-frame">
                  <div className="prag-b-head">
                    <span className="prag-b-title">June Performance Command Center</span>
                    <span className="prag-b-badge">LIVE</span>
                    <span className="prag-b-badge prag-b-badge--2">TRENDING</span>
                    <span className="prag-b-badge prag-b-badge--3">PRO</span>
                  </div>
                  <div className="prag-b-metrics">
                    {KEYS.map((k, i) => (
                      <div key={k.label} className={`prag-b-metric prag-b-m${i + 1}`}>
                        <span className="prag-b-lbl">{k.label}</span>
                        <span className="prag-b-val">{k.value}</span>
                        <span className="prag-b-sub">{k.sub}</span>
                      </div>
                    ))}
                  </div>
                  <div className="prag-b-charthead">
                    <span className="prag-b-charttitle">SALES MIX BY PRODUCT</span>
                    <Chip tone="bad" on={s.bAsk}>Cold Brew or Gift Box: which is bigger?</Chip>
                  </div>
                  <div className="prag-b-chart">
                    <div className="prag-b-pie3d">
                      <div className="prag-b-pie" style={{ background: conic }} />
                      {['Cold Brew Kit', 'Gift Box'].map((n) => (
                        <span key={n} className="prag-b-mark" style={sliceMark(n)} data-target={`b-slice-${n}`} />
                      ))}
                    </div>
                    <ul className="prag-b-legend">
                      {MIX.map(([n, p, c]) => (
                        <li key={n}><i style={{ background: c }} />{n} — {p}%</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </Window>
          }
          after={
            <Window url="app.beanledger.io/dashboard" className="law-win">
              <div className="law-content">
                <div className="prag-a-titlerow">
                  <div className="prag-a-title">June overview</div>
                  <Chip tone="good" on={s.aAnswer}>Cold Brew sells more. Clear at once.</Chip>
                </div>
                <div className="prag-a-tiles">
                  {KEYS.map((k) => (
                    <div key={k.label} className="prag-a-tile">
                      <span className="prag-a-lbl">{k.label}</span>
                      <span className="prag-a-val">{k.value}</span>
                      <span className="prag-a-sub">{k.sub}</span>
                    </div>
                  ))}
                </div>
                <div className="prag-a-charttitle">Sales mix — top products</div>
                <div className="prag-a-bars" data-on={s.aBars || undefined}>
                  {MIX.slice(0, 4).map(([n, p], i) => (
                    <div key={n} className="prag-a-row" data-target={`a-bar-${n}`}>
                      <span className="prag-a-name">{n}</span>
                      <span className="prag-a-track">
                        <span className="prag-a-bar" style={{ width: `${(p / 32) * 100}%`, transitionDelay: `${i * 80}ms` }} />
                      </span>
                      <span className="prag-a-num">{p}%</span>
                    </div>
                  ))}
                </div>
                <div className="prag-a-note">Five smaller products make up the other 14%</div>
              </div>
            </Window>
          }
        />
      )}
    </Stage>
    </LawVideo>
  )
}
