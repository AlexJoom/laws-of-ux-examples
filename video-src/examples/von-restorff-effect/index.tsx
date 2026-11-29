import { TriangleAlert } from 'lucide-react'
import { Bar, Button, Spinner, Stage, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './restorff.css'

// Von Restorff Effect: Streamora's "Manage your subscription" page, twice.
// Before: five identical gray buttons. The cursor drifts down the list and
// rests on the fifth, "Delete account forever", which looks exactly like
// "Billing history"; a chip says one click deletes everything.
// After: one solid "Change plan" button stands out and the cursor goes
// straight to it; "Delete account…" sits apart in a red Danger zone.
// Real strings: the title, the buttons, the plan card, the danger zone, the chips.

type S = {
  scene: Scene; returning: boolean
  bWarn: boolean
  aBusy: boolean; aChip: boolean
}

const initial: S = { scene: 'before', returning: false, bWarn: false, aBusy: false, aChip: false }
const poster: S = { ...initial, scene: 'after', aChip: true }

const REST = { x: 560, y: 450 }
const BEFORE = ['Change plan', 'Update card', 'Billing history', 'Pause subscription', 'Delete account forever']

async function script(a: Act<S>) {
  // BEFORE: drifting down five look-alike buttons
  await a.wait(700)
  for (let i = 0; i < 4; i++) {
    await a.move({ at: `b-${i}`, x: 0.92, y: 0.62 }, { duration: i === 0 ? 700 : 420 })
    await a.wait(260)
  }
  await a.move({ at: 'b-4', x: 0.92, y: 0.62 }, { duration: 420 })
  a.put({ bWarn: true })
  await a.wait(2200)

  // To AFTER
  a.mark('after')
  await a.move(REST, { duration: 600 })
  a.put({ scene: 'after' })
  await a.wait(1300)
  await a.snap({ bWarn: false }, 'pane-before')
  await a.click({ at: 'a-0', x: 0.92, y: 0.62 })
  a.put({ aBusy: true, aChip: true })
  await a.move(REST, { duration: 700 })
  await a.wait(2400)

  await loopBack(a, {}, { aBusy: false, aChip: false })
}

function PlanCard() {
  return (
    <div className="vr-plan">
      <span className="vr-plan__k">Your plan</span>
      <span className="vr-plan__name">Standard</span>
      <span className="vr-plan__price">$12.99 / month</span>
      <span className="vr-plan__bars">
        <Bar w={150} h={7} r={3.5} tone={1} />
        <Bar w={110} h={7} r={3.5} tone={1} />
      </span>
    </div>
  )
}

export default function VonRestorff() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law vr">
      {(s) => (
        <LawFrame
          law="Von Restorff Effect"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: '“Delete account forever” looks just like every other button.',
            after: 'The main button stands out. Delete is set apart in red.',
          }}
          before={
            <Window url="streamora.tv/account/plan" className="law-win">
              <div className="law-content">
                <div className="vr-title">Manage your subscription</div>
                <div className="vr-grid">
                  <div className="vr-col">
                    {BEFORE.map((label, i) => (
                      <Button key={label} size="large" className="vr-btn" data-target={`b-${i}`} data-cursor="pointer">{label}</Button>
                    ))}
                  </div>
                  <div className="vr-side">
                    <PlanCard />
                  </div>
                  <div className="vr-chip vr-chip--bad vr-chip--row5" data-on={s.bWarn || undefined}>
                    <TriangleAlert size={16} strokeWidth={2.2} /> One click, no undo
                  </div>
                </div>
              </div>
            </Window>
          }
          after={
            <Window url="streamora.tv/account/plan" className="law-win">
              <div className="law-content">
                <div className="vr-title">Manage your subscription</div>
                <div className="vr-grid">
                  <div className="vr-col">
                    <Button variant="primary" size="large" className="vr-btn" data-target="a-0" data-cursor="pointer"
                      icon={s.aBusy ? <Spinner size={16} /> : undefined}>
                      {s.aBusy ? 'Opening plans…' : 'Change plan'}
                    </Button>
                    {['Update card', 'Billing history', 'Pause subscription'].map((label) => (
                      <Button key={label} size="large" className="vr-btn">{label}</Button>
                    ))}
                  </div>
                  <div className="vr-side">
                    <PlanCard />
                    <div className="vr-chip vr-chip--good" data-on={s.aChip || undefined}>Main action found at once</div>
                  </div>
                </div>
                <div className="vr-danger">
                  <span className="vr-danger__k">Danger zone</span>
                  <div className="vr-danger__row">
                    <Button size="large" className="vr-btn vr-btn--danger" icon={<TriangleAlert size={18} strokeWidth={2} />}>Delete account…</Button>
                    <span className="vr-danger__d">Removes your profile and history for good. We'll ask you to confirm.</span>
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
