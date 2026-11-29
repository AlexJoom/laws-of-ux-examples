import { Bar, Button, Field, Icon, Stage, States, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './miller.css'

// Miller's Law: the same 16-character gift-card code, typed twice.
// Before: the code goes in as one long run; one character is mistyped
// (B for 8) and Apply answers "Invalid code". Nobody can see where.
// After: the same code splits into groups of four as it is typed; the
// field confirms it, and Apply turns to Applied.
// Real strings: the title, the field label, the code, the hint or error,
// the button, the chip, "Order summary".

type S = {
  scene: Scene; returning: boolean
  bCode: string; bFocus: boolean; bError: boolean; bChip: boolean
  aCode: string; aFocus: boolean; aDone: boolean; aApplied: boolean; aChip: boolean
}

const TYPO = 'GH7KP2M9XQ4WLBRT' // B where the card says 8
const CODE = 'GH7KP2M9XQ4WL8RT'
const group = (raw: string) => raw.replace(/(.{4})(?=.)/g, '$1-')

const initial: S = {
  scene: 'before', returning: false,
  bCode: '', bFocus: false, bError: false, bChip: false,
  aCode: '', aFocus: false, aDone: false, aApplied: false, aChip: false,
}
const poster: S = { ...initial, scene: 'after', aCode: CODE, aDone: true, aApplied: true, aChip: true }

const REST = { x: 520, y: 448 }

async function script(a: Act<S>) {
  // BEFORE: one long run, one typo, a vague error
  await a.wait(700)
  await a.click({ at: 'b-code', x: 0.12, y: 0.5 })
  a.put({ bFocus: true, bChip: true })
  await a.type('bCode', TYPO, { interval: 75 })
  await a.wait(350)
  await a.click({ at: 'b-apply', x: 0.75, y: 0.6 })
  a.put({ bError: true, bFocus: false })
  await a.move(REST, { duration: 700 })
  await a.wait(1700)

  // To AFTER
  a.mark('after')
  a.put({ scene: 'after' })
  await a.wait(1300)
  await a.snap({ bCode: '', bError: false, bChip: false }, 'pane-before')
  await a.click({ at: 'a-code', x: 0.12, y: 0.5 })
  a.put({ aFocus: true, aChip: true })
  await a.type('aCode', CODE, { interval: 75 })
  a.put({ aDone: true })
  await a.wait(500)
  await a.click({ at: 'a-apply', x: 0.75, y: 0.6 })
  a.put({ aApplied: true, aFocus: false })
  await a.move(REST, { duration: 700 })
  await a.wait(1800)

  await loopBack(a, {}, { aCode: '', aFocus: false, aDone: false, aApplied: false, aChip: false })
}

function Summary({ grouped }: { grouped?: boolean }) {
  return (
    <div className="mil-sum">
      <div className="mil-sum__head">Order summary</div>
      {grouped ? (
        <div className="mil-sum__rows">
          {[[150, 44], [70, 36], [118, 36], [130, 44]].map(([l, r], i) => (
            <div key={i} className="mil-sum__row">
              <Bar w={l!} h={7} r={3.5} tone={2} />
              <Bar w={r!} h={7} r={3.5} tone={2} />
            </div>
          ))}
          <div className="mil-sum__row mil-sum__row--total">
            <Bar w={110} h={9} r={4.5} tone={3} />
            <Bar w={52} h={9} r={4.5} tone={3} />
          </div>
        </div>
      ) : (
        <div className="mil-sum__para">
          {[462, 448, 470, 440, 300].map((w, i) => <Bar key={i} w={w} h={7} r={3.5} tone={2} />)}
        </div>
      )}
    </div>
  )
}

export default function Miller() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law mil">
      {(s) => (
        <LawFrame
          law="Miller's Law"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'A 16-character code in one long run. One typo, and it fails.',
            after: 'The same code in groups of four. Easy to type and to check.',
          }}
          before={
            <Window url="wraply.shop/checkout" className="law-win">
              <div className="law-content">
                <div className="mil-titlerow">
                  <div className="mil-title">Checkout — payment</div>
                  <div className="mil-chip mil-chip--bad" data-on={s.bChip || undefined}>16 characters, no breaks</div>
                </div>
                <div className="mil-row">
                  <Field label="Gift card" value={s.bCode} focused={s.bFocus} status={s.bError ? 'error' : undefined}
                    className="mil-field" box={{ 'data-target': 'b-code' }} />
                  <Button variant="primary" size="large" className="mil-apply" data-target="b-apply" data-cursor="pointer">Apply</Button>
                </div>
                <div className="mil-lane">
                  <States value={s.bError ? 'error' : 'hint'} align="start" states={{
                    hint: <span className="mil-msg">Enter your 16-character code exactly as printed.</span>,
                    error: <span className="mil-msg mil-msg--bad">Invalid code. Please check and re-enter it.</span>,
                  }} />
                </div>
                <Summary />
              </div>
            </Window>
          }
          after={
            <Window url="wraply.shop/checkout" className="law-win">
              <div className="law-content">
                <div className="mil-titlerow">
                  <div className="mil-title">Checkout — payment</div>
                  <div className="mil-chip mil-chip--good" data-on={s.aChip || undefined}>4 groups of 4</div>
                </div>
                <div className="mil-row">
                  <Field label="Gift card" value={group(s.aCode)} focused={s.aFocus} status={s.aDone ? 'valid' : undefined}
                    className="mil-field" box={{ 'data-target': 'a-code' }} />
                  <Button variant="primary" size="large" className="mil-apply" data-target="a-apply" data-cursor="pointer"
                    icon={s.aApplied ? <Icon name="check" size={14} stroke={2.2} /> : undefined}>
                    {s.aApplied ? 'Applied' : 'Apply'}
                  </Button>
                </div>
                <div className="mil-lane">
                  <States value={s.aDone ? 'done' : 'hint'} align="start" states={{
                    hint: <span className="mil-msg">Dashes are added for you. Just type.</span>,
                    done: <span className="mil-msg mil-msg--good">Code complete: 4 groups of 4</span>,
                  }} />
                </div>
                <Summary grouped />
              </div>
            </Window>
          }
        />
      )}
    </Stage>
    </LawVideo>
  )
}
