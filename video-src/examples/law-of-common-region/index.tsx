import { Count, Row, Stage, Toggle, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './region.css'

// Law of Common Region: TaskHub's twelve notification switches, told twice.
// Before: one flat list. The user wants to turn off Reminders, so the cursor
// reads down the list row by row (each row lights as it passes) and a chip
// counts the rows read: 10. Then the switch goes off.
// After: the same twelve switches in four boxed cards. The cursor goes to the
// Push card, finds Reminders on its second row and turns it off: 2 rows read.
// Real strings: the title, the twelve settings, the four card titles, the chip.

type S = {
  scene: Scene; returning: boolean
  bRead: number; bOff: boolean
  aRead: number; aOff: boolean
}

// The flat list, in the page's order, with each switch as the page sets it
const FLAT: [string, boolean][] = [
  ['Email digest', true], ['Push for mentions', true], ['SMS alerts', false], ['Marketing emails', false],
  ['Weekly report', true], ['Sound', true], ['Badge count', true], ['Security alerts', true],
  ['Product updates', false], ['Reminders', true], ['Team activity', false], ['Quiet hours', false],
]
const ON = Object.fromEntries(FLAT)
const GROUPS: { title: string; rows: string[] }[][] = [
  [
    { title: 'Email', rows: ['Email digest', 'Weekly report', 'Marketing emails', 'Product updates'] },
    { title: 'SMS & Sound', rows: ['SMS alerts', 'Sound', 'Quiet hours'] },
  ],
  [
    { title: 'Push', rows: ['Push for mentions', 'Reminders', 'Team activity', 'Badge count'] },
    { title: 'Security', rows: ['Security alerts'] },
  ],
]
const TARGET = 'Reminders'

const initial: S = { scene: 'before', returning: false, bRead: 0, bOff: false, aRead: 0, aOff: false }
const poster: S = { scene: 'before', returning: false, bRead: 10, bOff: true, aRead: 0, aOff: false }

const REST = { x: 618, y: 300 }

async function script(a: Act<S>) {
  // BEFORE: read down the list, one row at a time
  await a.wait(700)
  for (let i = 0; i < 10; i++) {
    await a.move({ at: `b-row-${i}`, x: 0.62, y: 0.5 }, { duration: i === 0 ? 650 : 260 })
    a.put({ bRead: i + 1 })
    await a.wait(i === 0 ? 150 : 60)
  }
  await a.wait(250)
  await a.click({ at: 'b-toggle', x: 0.5, y: 0.5 })
  a.put({ bOff: true })
  await a.wait(1700)

  // To AFTER
  a.mark('after')
  await a.move(REST, { duration: 600 })
  a.put({ scene: 'after' })
  await a.wait(1300)
  await a.snap({ bRead: 0, bOff: false }, 'pane-before')
  // Straight to the Push box: its title, then the second row
  await a.move({ at: 'a-title-Push', x: 0.9, y: 0.5 }, { duration: 750 })
  await a.wait(250)
  await a.move({ at: 'a-row-Push for mentions', x: 0.55, y: 0.5 }, { duration: 300 })
  a.put({ aRead: 1 })
  await a.wait(150)
  await a.move({ at: `a-row-${TARGET}`, x: 0.55, y: 0.5 }, { duration: 260 })
  a.put({ aRead: 2 })
  await a.wait(250)
  await a.click({ at: 'a-toggle', x: 0.5, y: 0.5 })
  a.put({ aOff: true })
  await a.move(REST, { duration: 800 })
  await a.wait(1800)

  await loopBack(a, {}, { aRead: 0, aOff: false })
}

function Chip({ tone, read }: { tone: 'bad' | 'good'; read: number }) {
  return (
    <div className={`reg-chip reg-chip--${tone}`} data-on={read > 0 || undefined}>
      Rows read: <Count value={read} format={(n) => `${Math.round(n)}`} />
    </div>
  )
}

function Title({ chip }: { chip: React.ReactNode }) {
  return (
    <div className="reg-titlerow">
      <div className="reg-title">Notifications</div>
      {chip}
    </div>
  )
}

export default function CommonRegion() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law reg">
      {(s) => (
        <LawFrame
          law="Law of Common Region"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: '12 switches in one long list. Finding one means reading them all.',
            after: 'The same 12 switches in 4 boxes. The user goes straight to Push.',
          }}
          before={
            <Window url="taskhub.app/settings/notifications" className="law-win">
              <div className="law-content">
                <Title chip={<Chip tone="bad" read={s.bRead} />} />
                <div className="reg-flat">
                  {FLAT.map(([name, on], i) => (
                    <Row key={name} pad={7} title={name} data-target={`b-row-${i}`}>
                      <Toggle
                        on={name === TARGET ? !s.bOff : on}
                        {...(name === TARGET ? { 'data-target': 'b-toggle', 'data-cursor': 'pointer' } : {})}
                      />
                    </Row>
                  ))}
                </div>
              </div>
            </Window>
          }
          after={
            <Window url="taskhub.app/settings/notifications" className="law-win">
              <div className="law-content">
                <Title chip={<Chip tone="good" read={s.aRead} />} />
                <div className="reg-cols">
                  {GROUPS.map((col, c) => (
                    <div key={c} className="reg-col">
                      {col.map((g) => (
                        <div key={g.title} className="reg-card">
                          <div className="reg-card__title" data-target={`a-title-${g.title}`}>{g.title}</div>
                          {g.rows.map((name) => (
                            <Row key={name} pad={7} title={name} data-target={`a-row-${name}`}>
                              <Toggle
                                on={name === TARGET ? !s.aOff : ON[name]!}
                                {...(name === TARGET ? { 'data-target': 'a-toggle', 'data-cursor': 'pointer' } : {})}
                              />
                            </Row>
                          ))}
                        </div>
                      ))}
                    </div>
                  ))}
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
