import type { ReactNode } from 'react'
import { Avatar, Button, Check, Count, Meter, Roll, Stage, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './zeigarnik.css'

// Zeigarnik Effect: Dana's Craftfolio profile settings, twice, same data.
// Before: a plain settings page. Two fields show only a dash; nothing says
// the profile is unfinished. The cursor reads down the rows; a chip names
// what the page hides.
// After: a "Profile strength 70%" card with a checklist (three done, two
// open) and one next step. Dana clicks "Add portfolio item": the item
// ticks, the bar fills to 85% and the button offers the last step.
// Real strings: name and role, the five fields, the card, the checklist,
// the button.

type S = {
  scene: Scene; returning: boolean
  bChip: boolean
  aDone: boolean
}

const initial: S = { scene: 'before', returning: false, bChip: false, aDone: false }
const poster: S = { ...initial, scene: 'after', aDone: true }

const REST = { x: 560, y: 450 }

async function script(a: Act<S>) {
  // BEFORE: everything looks filled in
  await a.wait(800)
  await a.move({ at: 'b-portfolio', x: 0.5, y: 0.6 }, { duration: 800 })
  await a.wait(400)
  await a.move({ at: 'b-id', x: 0.5, y: 0.6 }, { duration: 450 })
  a.put({ bChip: true })
  await a.wait(2300)
  await a.move(REST, { duration: 700 })
  await a.wait(500)

  // To AFTER
  a.mark('after')
  a.put({ scene: 'after' })
  await a.wait(1400)
  await a.snap({ bChip: false }, 'pane-before')
  await a.click({ at: 'a-add', x: 0.9, y: 0.65 })
  a.put({ aDone: true })
  await a.move(REST, { duration: 800 })
  await a.wait(2900)

  await loopBack(a, {}, { aDone: false })
}

function Profile({ prefix, open }: { prefix: string; open: { portfolio: string; id: string; muted: boolean } }) {
  const rows = [
    { k: 'Photo', v: '✓ Uploaded' },
    { k: 'Skills', v: 'Figma, Prototyping' },
    { k: 'Hourly rate', v: '€55 / hr' },
    { k: 'Portfolio', v: open.portfolio, t: `${prefix}-portfolio`, empty: true },
    { k: 'ID check', v: open.id, t: `${prefix}-id`, empty: true },
  ]
  return (
    <div className="zg-fields">
      {rows.map((r) => (
        <div key={r.k} className="zg-field">
          <span className="zg-field__k">{r.k}</span>
          <span className="zg-field__v" data-target={r.t} data-empty={(r.empty && open.muted) || undefined}><Roll variant="fade">{r.v}</Roll></span>
        </div>
      ))}
    </div>
  )
}

function Head({ chip }: { chip?: ReactNode }) {
  return (
    <div className="zg-head">
      <span className="zg-who">
        <span className="zg-name">Dana Petridis</span>
        <span className="zg-role">UX / UI Designer · Athens</span>
      </span>
      {chip}
      <Avatar name="Dana Petridis" size={48} />
    </div>
  )
}

const ITEMS = ['Photo added', 'Skills listed', 'Hourly rate set', 'Add a portfolio item', 'Verify your ID']

export default function Zeigarnik() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law zg">
      {(s) => (
        <LawFrame
          law="Zeigarnik Effect"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: "Dana's profile is missing two parts, but the page looks done.",
            after: 'A progress bar shows what is left, so Dana wants to finish it.',
          }}
          before={
            <Window url="craftfolio.com/settings/profile" className="law-win">
              <div className="law-content">
                <Head chip={<span className="zg-chip zg-chip--bad" data-on={s.bChip || undefined}>2 parts missing. No hint.</span>} />
                <div className="zg-grid">
                  <Profile prefix="b" open={{ portfolio: '—', id: '—', muted: true }} />
                  <div className="zg-card">
                    <span className="zg-card__t">Account</span>
                    <span className="zg-line">Free plan</span>
                    <span className="zg-line zg-line--soft">Member since March 2026</span>
                    <Button size="large" className="zg-btn">Edit profile</Button>
                  </div>
                </div>
              </div>
            </Window>
          }
          after={
            <Window url="craftfolio.com/settings/profile" className="law-win">
              <div className="law-content">
                <Head />
                <div className="zg-grid">
                  <Profile prefix="a" open={{ portfolio: s.aDone ? '1 item added' : 'Not added yet', id: 'Not verified', muted: false }} />
                  <div className="zg-card">
                    <span className="zg-card__t">Profile strength</span>
                    <span className="zg-pct">
                      <Count value={s.aDone ? 85 : 70} format={(n) => `${Math.round(n)}%`} />
                    </span>
                    <Meter value={s.aDone ? 0.85 : 0.7} className="zg-meter" />
                    <div className="zg-list">
                      {ITEMS.map((t, i) => {
                        const on = i < 3 || (i === 3 && s.aDone)
                        return (
                          <span key={t} className="zg-item" data-on={on || undefined}>
                            <Check on={on} size={16} />
                            <span>{t}</span>
                          </span>
                        )
                      })}
                    </div>
                    <Button variant="primary" size="large" className="zg-btn" data-target="a-add" data-cursor="pointer">
                      <Roll variant="fade">{s.aDone ? 'Verify your ID (1 min)' : 'Add portfolio item (2 min)'}</Roll>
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
