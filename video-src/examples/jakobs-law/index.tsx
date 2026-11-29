import { Bar, Button, Count, Field, Icon, Stage, Window, type Act } from '../../kit'
import { ShoppingCart } from 'lucide-react'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './jakob.css'

// Jakob's Law: the same Inkwell Books product page, told twice.
// Before: a "creative" layout. The shopper looks where every other shop puts
// things: the top-right corner for the cart, beside the title for the price.
// Nothing there. A timer counts the hunt. The price is "below, scroll down";
// the buy action is a grey "add to bag" link; the cart is "My Satchel".
// After: the usual shop layout. Logo top-left, a search bar, the cart top
// right, the price beside the title and a big Add to cart button. One click.
// Real strings: logo, title, author line, price, buttons, cart, timer chip.

type S = {
  scene: Scene; returning: boolean
  bWait: number; bBag: number
  aDone: boolean; aCart: number
}

const initial: S = { scene: 'before', returning: false, bWait: 0, bBag: 2, aDone: false, aCart: 2 }
const poster: S = { scene: 'before', returning: false, bWait: 4, bBag: 2, aDone: false, aCart: 2 }

const REST = { x: 560, y: 452 }

async function script(a: Act<S>) {
  // BEFORE: the hunt
  await a.wait(700)
  // The cart is top-right on every other shop
  await a.move({ at: 'b-corner', x: 0.5, y: 0.5 }, { duration: 900 })
  a.put({ bWait: 1 })
  await a.wait(600)
  // The price sits beside the title on every other shop
  await a.move({ at: 'b-price-spot', x: 0.5, y: 0.5 }, { duration: 650 })
  a.put({ bWait: 2 })
  await a.wait(600)
  await a.move({ at: 'b-hint', x: 0.92, y: 0.5 }, { duration: 500 })
  a.put({ bWait: 3 })
  await a.wait(600)
  await a.click({ at: 'b-add', x: 0.8, y: 0.6 })
  a.put({ bWait: 4, bBag: 3 })
  await a.wait(1700)

  // To AFTER
  a.mark('after')
  await a.move(REST, { duration: 600 })
  a.put({ scene: 'after' })
  await a.wait(1300)
  await a.snap({ bWait: 0, bBag: 2 }, 'pane-before')
  await a.click({ at: 'a-add', x: 0.82, y: 0.62 })
  a.put({ aDone: true, aCart: 3 })
  await a.move(REST, { duration: 800 })
  await a.wait(2000)

  await loopBack(a, {}, { aDone: false, aCart: 2 })
}

function Cover() {
  return (
    <div className="jak-cover">
      <span>The Silent Harbour</span>
      <small>M. Aleiferi</small>
    </div>
  )
}

function Meta() {
  return (
    <>
      <div className="jak-title">The Silent Harbour</div>
      <div className="jak-meta">by Marina Aleiferi · Hardcover · 384 pages</div>
      <div className="jak-stars">★★★★☆ <span>(1,207 reviews)</span></div>
    </>
  )
}

function Blurb() {
  return (
    <div className="jak-blurb">
      <Bar w={250} h={7} r={3.5} tone={2} />
      <Bar w={200} h={7} r={3.5} tone={2} />
    </div>
  )
}

export default function Jakob() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law jak">
      {(s) => (
        <LawFrame
          law="Jakob's Law"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'The shop moved price and cart. Shoppers must hunt for them.',
            after: 'The same shop, laid out like every other. One click to buy.',
          }}
          before={
            <Window url="inkwellbooks.com/product/the-silent-harbour" className="law-win">
              <div className="law-content">
                <div className="jak-bhead">
                  <span className="jak-bsearch"><Icon name="search" size={16} /></span>
                  <nav className="jak-bnav"><span>Fiction</span><span>Non-fiction</span><span>Children</span><span>Gifts</span></nav>
                  <div className="jak-logo">INKWELL BOOKS</div>
                  <span className="jak-spot jak-spot--corner" data-target="b-corner" />
                </div>
                <div className="jak-chiprow">
                  <div className="jak-chip jak-chip--bad" data-on={s.bWait > 0 || undefined}>
                    Looking for price and cart… <Count value={s.bWait} format={(n) => `${Math.round(n)} s`} />
                  </div>
                </div>
                <div className="jak-product">
                  <Cover />
                  <div className="jak-info">
                    <div className="jak-titlerow"><Meta /><span className="jak-spot jak-spot--price" data-target="b-price-spot" /></div>
                    <Blurb />
                    <span className="jak-addlink" data-target="b-add" data-cursor="pointer">add to bag</span>
                    <span className="jak-hint" data-target="b-hint">↓ scroll down for pricing &amp; availability ↓</span>
                    <span className="jak-satchel">My Satchel (<Count value={s.bBag} />)</span>
                  </div>
                </div>
              </div>
            </Window>
          }
          after={
            <Window url="inkwellbooks.com/product/the-silent-harbour" className="law-win">
              <div className="law-content">
                <div className="jak-ahead">
                  <div className="jak-logo">INKWELL BOOKS</div>
                  <Field value="" placeholder="Search books" className="jak-search" leading={<Icon name="search" size={14} />} />
                  <span className="jak-cart">
                    <ShoppingCart size={20} strokeWidth={1.75} absoluteStrokeWidth />
                    <span className="jak-count"><Count value={s.aCart} /></span>
                  </span>
                </div>
                <div className="jak-chiprow">
                  <span className="jak-crumbs">Home › Fiction › Mystery › The Silent Harbour</span>
                  <div className="jak-chip jak-chip--good" data-on={s.aDone || undefined}>Found and added in 1 s</div>
                </div>
                <div className="jak-product">
                  <Cover />
                  <div className="jak-info">
                    <Meta />
                    <div className="jak-price">€18.90</div>
                    <div className="jak-stock">✓ In stock — ships tomorrow</div>
                    <Button variant="primary" size="large" className="jak-add" data-target="a-add" data-cursor="pointer">
                      {s.aDone ? 'Added to cart' : 'Add to cart'}
                    </Button>
                    <Blurb />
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
