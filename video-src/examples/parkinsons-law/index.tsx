import { Check, ChevronDown, Paperclip, Timer } from 'lucide-react'
import { Button, Field, Stage, States, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './parkinson.css'

// Parkinson's Law: the same expense report in Ledgerly, told twice.
// Before: a big open text box and fifteen "(optional)" fields with no hint of
// how long it takes. The employee scrolls down a form that keeps going and
// clicks the biggest button, "Save draft". A chip says the report is still
// not submitted.
// After: "Takes about 2 minutes" and four fields. The amount is typed, the
// date is already filled in, the category is a pick list, the receipt is
// attached in one click, and "Submit report" sends it.
// Real strings: titles and subtitles, the field labels, the typed amount,
// the date and category, the receipt, the buttons, the chips.

type S = {
  scene: Scene; returning: boolean
  bDown: number; bSaved: boolean
  aAmount: string; aFocus: boolean; aReceipt: boolean; aSent: boolean
}

const initial: S = { scene: 'before', returning: false, bDown: 0, bSaved: false, aAmount: '', aFocus: false, aReceipt: false, aSent: false }
const poster: S = { ...initial, scene: 'after', aAmount: '€42.50', aReceipt: true, aSent: true }

const REST = { x: 560, y: 455 }

const OPTIONAL = [
  'Amount', 'Currency', 'Date of expense', 'Vendor name', 'Vendor VAT number', 'Category code', 'Cost center',
  'Project code', 'Attendees', 'Business purpose', 'Payment method', 'Mileage', 'Per-diem days', 'Approver',
]

async function script(a: Act<S>) {
  // BEFORE: a form with no end, and the easy way out
  await a.wait(500)
  await a.move({ x: 430, y: 300 }, { duration: 700 })
  a.put({ bDown: 1 })
  await a.wait(1200)
  a.put({ bDown: 2 })
  await a.wait(1400)
  await a.click({ at: 'b-draft', x: 0.8, y: 0.65 })
  a.put({ bSaved: true })
  await a.move(REST, { duration: 700 })
  await a.wait(1300)

  // To AFTER
  a.mark('after')
  a.put({ scene: 'after' })
  await a.wait(1100)
  await a.snap({ bDown: 0, bSaved: false }, 'pane-before')
  await a.click({ at: 'a-amount', x: 0.8, y: 0.5 })
  a.put({ aFocus: true })
  await a.type('aAmount', '€42.50', { interval: 70 })
  await a.wait(250)
  await a.click({ at: 'a-receipt', x: 0.78, y: 0.6 })
  a.put({ aFocus: false, aReceipt: true })
  await a.wait(500)
  await a.click({ at: 'a-submit', x: 0.85, y: 0.6 })
  a.put({ aSent: true })
  await a.move(REST, { duration: 700 })
  await a.wait(1600)

  await loopBack(a, {}, { aAmount: '', aFocus: false, aReceipt: false, aSent: false })
}

const opt = (label: string) => <>{label} <span className="park-opt">(optional)</span></>

export default function Parkinson() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law park">
      {(s) => (
        <LawFrame
          law="Parkinson's Law"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'A form with no clear end. People save a draft and put it off.',
            after: 'Four fields and a 2-minute promise. The report goes in now.',
          }}
          before={
            <Window url="ledgerly.app/expenses/new" className="law-win">
              <div className="law-content park-clip" data-down={s.bDown || undefined}>
                <div className="park-long" data-down={s.bDown || undefined}>
                  <div className="park-title">New expense report</div>
                  <div className="park-sub">Please provide as much detail as possible for the finance team.</div>
                  <div className="park-label">Describe your expenses</div>
                  <div className="park-textarea" />
                  <div className="park-grid">
                    {OPTIONAL.map((l) => <Field key={l} label={opt(l)} value="" />)}
                  </div>
                  <div className="park-label">Additional notes <span className="park-opt">(optional)</span></div>
                  <div className="park-textarea park-textarea--short" />
                  <div className="park-actions">
                    <Button variant="primary" className="park-draft" data-target="b-draft"
                      icon={s.bSaved ? <Check size={16} strokeWidth={2.25} /> : undefined}>
                      {s.bSaved ? 'Draft saved' : 'Save draft'}
                    </Button>
                    <span className="park-weak">submit for approval</span>
                    <span className="park-chip park-chip--bad" data-on={s.bSaved || undefined}>Not submitted</span>
                  </div>
                </div>
              </div>
            </Window>
          }
          after={
            <Window url="ledgerly.app/expenses/new" className="law-win">
              <div className="law-content">
                <div className="park-titlerow">
                  <div>
                    <div className="park-title">New expense report</div>
                    <div className="park-sub">Just the four things finance needs.</div>
                  </div>
                  <span className="park-chip park-chip--good" data-on><Timer size={14} strokeWidth={2.25} /> Takes about 2 minutes</span>
                </div>
                <div className="park-two">
                  <Field label="Amount" value={s.aAmount} focused={s.aFocus} box={{ 'data-target': 'a-amount' }} />
                  <Field label="Date of expense" value="Today, 29 Nov" />
                </div>
                <Field className="park-cat" label="Category" value="Meals & client entertainment"
                  trailing={<ChevronDown size={16} strokeWidth={2} className="park-chev" />} />
                <div className="park-label">Receipt</div>
                <div className="park-drop" data-target="a-receipt" data-cursor="pointer" data-done={s.aReceipt || undefined}>
                  <States value={s.aReceipt ? 'done' : 'empty'} align="start" states={{
                    empty: <span className="park-drop-text"><Paperclip size={16} strokeWidth={2} /> Add a photo of the receipt</span>,
                    done: <span className="park-drop-text park-drop-text--done"><Check size={16} strokeWidth={2.5} /> receipt-dinner.jpg</span>,
                  }} />
                </div>
                <div className="park-actions">
                  <Button variant="primary" className="park-submit" data-target="a-submit" data-done={s.aSent || undefined}
                    icon={s.aSent ? <Check size={16} strokeWidth={2.25} /> : undefined}>
                    {s.aSent ? 'Report submitted' : 'Submit report'}
                  </Button>
                  <span className="park-autosave">Autosaved just now</span>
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
