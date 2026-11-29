import { Check } from 'lucide-react'
import { Bar, Button, Count, Phone, Stage, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './fitts.css'

// Fitts's Law: the Stridewear cart on a phone, told twice.
// Before: the phone is framed from the top, where "Complete purchase" is a
// tiny link in the top-right corner. The thumb taps, misses, taps again,
// misses, and hits it on the third try. A chip counts the taps.
// After: the phone is framed from the bottom, where the thumb rests. The
// purchase button is big, full width and fixed to the bottom edge. One tap,
// and the order is placed. The chip says: 1 tap.
// Real strings: Your cart (2), the two items and prices, the buy control,
// Total $103.00, Apply coupon, the chip. The rest is placeholder.

type S = {
  scene: Scene; returning: boolean
  bTaps: number; bHit: boolean
  aTaps: number; aDone: boolean
}

const ITEMS = [
  { art: '👟', name: 'Stride Runner V2', meta: '$89.00 · Size 42' },
  { art: '🧦', name: 'Crew socks 3-pack', meta: '$14.00 · One size' },
]

const REST = { x: 560, y: 300 }
const taps = (n: number) => `${Math.round(n)} ${Math.round(n) === 1 ? 'tap' : 'taps'}`
const initial: S = { scene: 'before', returning: false, bTaps: 0, bHit: false, aTaps: 0, aDone: false }
const poster: S = { scene: 'after', returning: false, bTaps: 0, bHit: false, aTaps: 1, aDone: true }

async function script(a: Act<S>) {
  // BEFORE: the thumb reaches for the tiny link in the far corner
  await a.wait(900)
  const link = a.rect('b-buy')
  await a.click({ x: link.x + link.width * 0.35, y: link.y + link.height + 10 })
  a.put({ bTaps: 1 })
  await a.wait(650)
  await a.click({ x: link.x - 9, y: link.y + link.height * 0.5 + 5 })
  a.put({ bTaps: 2 })
  await a.wait(650)
  await a.click({ at: 'b-buy', x: 0.6, y: 0.5 })
  a.put({ bTaps: 3, bHit: true })
  await a.wait(1900)

  // To AFTER
  a.mark('after')
  a.put({ scene: 'after' })
  await a.wait(1300)
  await a.snap({ bTaps: 0, bHit: false }, 'pane-before')
  await a.wait(300)
  await a.click({ at: 'a-buy', x: 0.5, y: 0.55 })
  a.put({ aTaps: 1, aDone: true })
  await a.wait(2600)

  await loopBack(a, {}, { aTaps: 0, aDone: false })
}

function Recs() {
  return (
    <div className="fit-recs">
      <Bar w={130} h={9} r={4.5} tone={3} />
      <div className="fit-recs__row">
        {[0, 1, 2].map((i) => (
          <div key={i} className="fit-rec">
            <span className="fit-rec__art" />
            <Bar w={[70, 54, 64][i]!} h={7} r={3.5} tone={2} />
            <Bar w={36} h={7} r={3.5} tone={1} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Fitts() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, style: 'touch', ripple: true }} tokens={SITE_TOKENS} className="law fit">
      {(s) => (
        <LawFrame
          law="Fitts's Law"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'The buy button is tiny and far from the thumb. Taps miss.',
            after: 'A big buy button right where the thumb rests. One tap.',
          }}
          before={
            <>
              <Phone width={320} className="fit-phone fit-phone--top">
                <div className="fit-app">
                  <div className="fit-head">
                    <span className="fit-title">Your cart (2)</span>
                    <span className="fit-tiny-buy" data-target="b-buy" data-hit={s.bHit || undefined}>Complete purchase</span>
                  </div>
                  {ITEMS.map((it) => (
                    <div key={it.name} className="fit-item">
                      <span className="fit-art">{it.art}</span>
                      <span className="fit-text">
                        <span className="fit-name">{it.name}</span>
                        <span className="fit-meta">{it.meta}</span>
                        <span className="fit-links">delete item · apply coupon · save for later</span>
                      </span>
                      <span className="fit-qty fit-qty--tiny"><span>−</span><b>1</b><span>+</span></span>
                    </div>
                  ))}
                  <div className="fit-total"><span>Total</span><span>$103.00</span></div>
                  <div className="fit-note">Free returns within 30 days.</div>
                  <Recs />
                </div>
              </Phone>
              <div className="fit-chip fit-chip--bad fit-chip--top" data-on={s.bTaps > 0 || undefined}>
                <Count value={Math.max(1, s.bTaps)} format={taps} />
              </div>
            </>
          }
          after={
            <>
              <Phone width={320} className="fit-phone fit-phone--bottom">
                <div className="fit-app">
                  <div className="fit-head"><span className="fit-title">Your cart (2)</span></div>
                  <div className="fit-ship">
                    <Bar w={120} h={9} r={4.5} tone={3} />
                    <Bar w={250} h={7} r={3.5} tone={1} />
                    <Bar w={190} h={7} r={3.5} tone={1} />
                  </div>
                  {ITEMS.map((it) => (
                    <div key={it.name} className="fit-item fit-item--big">
                      <span className="fit-art">{it.art}</span>
                      <span className="fit-text">
                        <span className="fit-name">{it.name}</span>
                        <span className="fit-meta">{it.meta}</span>
                        <span className="fit-qty fit-qty--big"><span>−</span><b>1</b><span>+</span></span>
                      </span>
                    </div>
                  ))}
                  <div className="fit-coupon">🏷️ Apply coupon</div>
                  <div className="fit-remove">Remove an item…</div>
                  <div className="fit-dock">
                    <div className="fit-total fit-total--dock"><span>Total</span><span>$103.00</span></div>
                    <Button variant="primary" size="large" className="fit-big-buy" data-target="a-buy"
                      icon={s.aDone ? <Check size={20} strokeWidth={2.5} /> : undefined}>
                      {s.aDone ? 'Order placed' : 'Complete purchase — $103.00'}
                    </Button>
                  </div>
                </div>
              </Phone>
              <div className="fit-chip fit-chip--good fit-chip--bottom" data-on={s.aTaps > 0 || undefined}>
                <Count value={Math.max(1, s.aTaps)} format={taps} />
              </div>
            </>
          }
        />
      )}
    </Stage>
    </LawVideo>
  )
}
