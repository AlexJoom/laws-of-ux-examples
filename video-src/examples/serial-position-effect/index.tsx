import { CircleHelp, ClipboardList, Croissant, House, Pizza, Salad, ShoppingCart, Soup, Tag, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Bar, Button, Phone, Row, Stage, States, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './serial.css'

// Serial Position Effect: Snackly, a food-delivery app, told twice.
// Before: the bottom bar reads [Promos · Orders · Home · Cart · Help].
// The thumb goes to the last spot by habit and lands on Help, then has to
// find Cart in the middle: two taps. After: the same five buttons as
// [Home · Promos · Orders · Help · Cart]; Cart is last and the thumb finds
// it on the first tap. The dish list also moves the signature dish first.
// Real strings: the tab labels, the section title, the dishes and prices,
// the cart line, the chip.

type Tab = 'home' | 'help' | 'cart'
type Chip = 'none' | 'miss' | 'found2' | 'found1'
type S = {
  scene: Scene; returning: boolean
  bTab: Tab; bChip: Chip
  aTab: Tab; aChip: Chip
}

const initial: S = { scene: 'before', returning: false, bTab: 'home', bChip: 'none', aTab: 'home', aChip: 'none' }
const poster: S = { ...initial, scene: 'after', aTab: 'cart', aChip: 'found1' }

const REST = { x: 590, y: 300 }

async function script(a: Act<S>) {
  // BEFORE: the thumb goes to the end by habit and finds Help
  await a.wait(1000)
  await a.click({ at: 'b-help', x: 0.5, y: 0.4 })
  a.put({ bTab: 'help', bChip: 'miss' })
  await a.wait(1500)
  await a.click({ at: 'b-cart', x: 0.5, y: 0.4 })
  a.put({ bTab: 'cart', bChip: 'found2' })
  await a.wait(2200)

  // To AFTER
  a.mark('after')
  a.put({ scene: 'after' })
  await a.wait(1400)
  await a.snap({ bTab: 'home', bChip: 'none' }, 'pane-before')
  await a.click({ at: 'a-cart', x: 0.5, y: 0.4 })
  a.put({ aTab: 'cart', aChip: 'found1' })
  await a.move(REST, { duration: 400 })
  await a.wait(2800)

  await loopBack(a, {}, { aTab: 'home', aChip: 'none' })
}

const TABS: Record<string, { label: string; icon: ReactNode }> = {
  promos: { label: 'Promos', icon: <Tag size={26} strokeWidth={1.8} /> },
  orders: { label: 'Orders', icon: <ClipboardList size={26} strokeWidth={1.8} /> },
  home: { label: 'Home', icon: <House size={26} strokeWidth={1.8} /> },
  cart: { label: 'Cart', icon: <ShoppingCart size={26} strokeWidth={1.8} /> },
  help: { label: 'Help', icon: <CircleHelp size={26} strokeWidth={1.8} /> },
}

function TabBar({ order, tab, prefix }: { order: string[]; tab: Tab; prefix: string }) {
  return (
    <nav className="spe-tabs">
      {order.map((k) => (
        <span key={k} className="spe-tab" data-on={k === tab || undefined} data-target={`${prefix}-${k}`} data-cursor="pointer">
          <span className="spe-tab__icon">
            {TABS[k]!.icon}
            {k === 'cart' && <span className="spe-badge">1</span>}
          </span>
          <span className="spe-tab__label">{TABS[k]!.label}</span>
        </span>
      ))}
    </nav>
  )
}

const Dish = ({ emoji: Food, name, price, star }: { emoji: LucideIcon; name: string; price: string; star?: boolean }) => (
  <Row
    className="spe-dish"
    lead={<span className="spe-thumb"><Food size={26} strokeWidth={1.8} /></span>}
    title={<span className="spe-dish__name">{name}</span>}
    subtitle={star ? <span className="spe-star">Signature dish</span> : <Bar w={90} h={7} r={3.5} tone={1} />}
    meta={<span className="spe-price">{price}</span>}
  />
)

const CHIPS: Record<Chip, ReactNode> = {
  none: <span />,
  miss: <span className="spe-chip spe-chip--bad">That's Help, not Cart</span>,
  found2: <span className="spe-chip spe-chip--bad">Cart found on tap 2</span>,
  found1: <span className="spe-chip spe-chip--good">Cart found on tap 1</span>,
}

function App({ prefix, order, dishes, tab, chip }: { prefix: string; order: string[]; dishes: ReactNode; tab: Tab; chip: Chip }) {
  return (
    <div className="spe-app">
      <div className="spe-top">
        <div className="spe-brand">Snackly</div>
        <Bar w={190} h={9} r={4.5} tone={2} />
        <div className="spe-promo" />
      </div>
      <div className="spe-body">
        <div className="spe-head">
          <States value={tab} align="start" states={{ home: <span className="spe-h">Popular dishes</span>, help: <span className="spe-h">Help center</span>, cart: <span className="spe-h">Your cart</span> }} />
        </div>
        <div className="spe-pages">
          <div className="spe-page" data-on={tab === 'home' || undefined}>{dishes}</div>
          <div className="spe-page" data-on={tab === 'help' || undefined}>
            {[150, 120, 170].map((w, i) => (
              <Row key={i} className="spe-dish" lead={<span className="spe-thumb spe-thumb--plain" />} title={<Bar w={w} h={10} r={5} tone={2} />} subtitle={<Bar w={w - 50} h={7} r={3.5} tone={1} />} />
            ))}
          </div>
          <div className="spe-page" data-on={tab === 'cart' || undefined}>
            <Dish emoji={Pizza} name="Truffle burrata pizza" price="$16.40" star />
            <div className="spe-checkout"><Button variant="primary" size="large">Checkout · $16.40</Button></div>
          </div>
        </div>
      </div>
      <span className="spe-chipslot" data-on={chip !== 'none' || undefined}>
        <States value={chip} align="end" states={CHIPS} />
      </span>
      <TabBar order={order} tab={tab} prefix={prefix} />
    </div>
  )
}

export default function SerialPosition() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, style: 'touch', ripple: true }} tokens={SITE_TOKENS} className="law spe">
      {(s) => (
        <LawFrame
          law="Serial Position Effect"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'Cart hides in the middle. Thumbs reach for the end and miss.',
            after: 'Cart is now last, where thumbs find it on the first try.',
          }}
          before={
            <Phone width={560} className="spe-phone">
              <App prefix="b" order={['promos', 'orders', 'home', 'cart', 'help']} tab={s.bTab} chip={s.bChip}
                dishes={<>
                  <Dish emoji={Salad} name="Caesar side salad" price="$5.90" />
                  <Dish emoji={Croissant} name="Garlic bread" price="$4.20" />
                  <Dish emoji={Soup} name="Penne arrabbiata" price="$11.50" />
                </>} />
            </Phone>
          }
          after={
            <Phone width={560} className="spe-phone">
              <App prefix="a" order={['home', 'promos', 'orders', 'help', 'cart']} tab={s.aTab} chip={s.aChip}
                dishes={<>
                  <Dish emoji={Pizza} name="Truffle burrata pizza" price="$16.40" star />
                  <Dish emoji={Pizza} name="Margherita" price="$10.90" />
                  <Dish emoji={Soup} name="Penne arrabbiata" price="$11.50" />
                </>} />
            </Phone>
          }
        />
      )}
    </Stage>
    </LawVideo>
  )
}
