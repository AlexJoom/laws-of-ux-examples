import type { LucideIcon } from 'lucide-react'
import {
  Archive, BellRing, Banknote, ChartColumn, ChevronDown, Coins, Copy, FileDown, FilePlus, FileText, HardDrive,
  KeyRound, Landmark, LayoutTemplate, Package, Percent, Repeat, ScrollText, Sheet, Split, Tag, Trash2, Undo2, Upload, Webhook,
} from 'lucide-react'
import { Badge, Bar, Button, Count, Stage, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './pareto.css'

// Pareto Principle: Ledgerly's dashboard, the same features arranged twice.
// Before: a wall of 24 equal buttons. The cursor hunts across it for
// "New invoice" (the action nearly every visit needs) while a chip counts
// the seconds, and finds it in the fourth row.
// After: one big "New invoice" button, two plain ones beside it and the
// other 21 under "More (21)". The cursor goes straight to it; the chip says
// it took 1 second. A note under the toolbar gives the reason: these 3
// actions cover 90% of daily visits.
// Real strings: the logo, the 24 tile labels (the wall is the subject), the
// chip, the after toolbar, the note, the recent invoices.

type S = {
  scene: Scene; returning: boolean
  bSecs: number; bFound: boolean
  aFound: boolean
}

type Tool = { label: string; icon: LucideIcon }

// New invoice sits in the fourth row, where the hunt ends
const TOOLS: Tool[] = [
  { label: 'Duplicate', icon: Copy }, { label: 'Export PDF', icon: FileDown }, { label: 'Export CSV', icon: Sheet }, { label: 'Import', icon: Upload },
  { label: 'Archive', icon: Archive }, { label: 'Record payment', icon: Banknote }, { label: 'Split', icon: Split }, { label: 'Templates', icon: LayoutTemplate },
  { label: 'Recurring', icon: Repeat }, { label: 'Tax settings', icon: Landmark }, { label: 'Currencies', icon: Coins }, { label: 'Reminders', icon: BellRing },
  { label: 'Late fees', icon: Percent }, { label: 'Credit notes', icon: Undo2 }, { label: 'New invoice', icon: FilePlus }, { label: 'Estimates', icon: FileText },
  { label: 'Orders', icon: Package }, { label: 'Reports', icon: ChartColumn }, { label: 'Audit log', icon: ScrollText }, { label: 'Backup', icon: HardDrive },
  { label: 'API keys', icon: KeyRound }, { label: 'Webhooks', icon: Webhook }, { label: 'Labels', icon: Tag }, { label: 'Trash', icon: Trash2 },
]

const initial: S = { scene: 'before', returning: false, bSecs: 0, bFound: false, aFound: false }
const poster: S = { ...initial, scene: 'after', aFound: true }

const REST = { x: 560, y: 455 }
const tile = (i: number) => ({ at: `b-t${i}`, x: 0.7, y: 0.75 })

async function script(a: Act<S>) {
  // BEFORE: the hunt across the wall
  await a.wait(500)
  a.put({ bSecs: 1 })
  await a.move(tile(1), { duration: 650 })
  await a.wait(250)
  a.put({ bSecs: 2 })
  await a.move(tile(7), { duration: 550 })
  await a.wait(250)
  await a.move(tile(9), { duration: 550 })
  a.put({ bSecs: 3 })
  await a.wait(250)
  await a.move(tile(19), { duration: 550 })
  await a.wait(250)
  a.put({ bSecs: 4 })
  await a.click(tile(14))
  a.put({ bFound: true })
  await a.move(REST, { duration: 700 })
  await a.wait(1200)

  // To AFTER
  a.mark('after')
  a.put({ scene: 'after' })
  await a.wait(1200)
  await a.snap({ bSecs: 0, bFound: false }, 'pane-before')
  await a.click({ at: 'a-new', x: 0.8, y: 0.7 })
  a.put({ aFound: true })
  await a.move(REST, { duration: 800 })
  await a.wait(2000)

  await loopBack(a, {}, { aFound: false })
}

function AppBar({ chip }: { chip: React.ReactNode }) {
  return (
    <div className="par-appbar">
      <div className="par-logo">Ledger<span>ly</span></div>
      {chip}
    </div>
  )
}

const RECENT = [
  { id: 'INV-1042 · Kestrel & Co.', amount: '$1,850.00', status: 'Due', tone: 'warning' as const },
  { id: 'INV-1041 · Bluenote Café', amount: '$420.00', status: 'Paid', tone: 'success' as const },
  { id: 'INV-1040 · Harbor Yoga', amount: '$960.00', status: 'Overdue', tone: 'danger' as const },
]

export default function Pareto() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law par">
      {(s) => (
        <LawFrame
          law="Pareto Principle"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'The button used every day hides among 24 that look the same.',
            after: 'The 3 daily buttons stand out. The other 21 sit under More.',
          }}
          before={
            <Window url="app.ledgerly.io/dashboard" className="law-win">
              <div className="law-content">
                <AppBar chip={
                  <div className="par-chip par-chip--bad" data-on>
                    Searching: <Count value={s.bSecs} format={(n) => `${Math.round(n)} s`} />
                  </div>
                } />
                <div className="par-wall">
                  {TOOLS.map((t, i) => (
                    <span key={t.label} className="par-tile" data-target={`b-t${i}`} data-cursor="pointer"
                      data-hit={(i === 14 && s.bFound) || undefined}>
                      <t.icon size={16} strokeWidth={1.75} />
                      <span>{t.label}</span>
                    </span>
                  ))}
                </div>
                <div className="par-filler"><Bar w={110} h={8} r={4} tone={2} /></div>
              </div>
            </Window>
          }
          after={
            <Window url="app.ledgerly.io/dashboard" className="law-win">
              <div className="law-content">
                <AppBar chip={<div className="par-chip par-chip--good" data-on={s.aFound || undefined}>Found in 1 s</div>} />
                <div className="par-toolbar">
                  <Button variant="primary" className="par-main" data-target="a-new" icon={<FilePlus size={16} strokeWidth={2} />}>New invoice</Button>
                  <Button className="par-sec">Record payment</Button>
                  <Button className="par-sec">Send reminder</Button>
                  <Button variant="ghost" className="par-sec par-more" trailingIcon={<ChevronDown size={14} strokeWidth={2} />}>More (21)</Button>
                </div>
                <div className="par-note">These 3 actions cover 90% of daily visits.</div>
                <div className="par-recent">
                  <div className="par-recent-title">Recent invoices</div>
                  {RECENT.map((r) => (
                    <div key={r.id} className="par-row">
                      <span className="par-row-id">{r.id}</span>
                      <span className="par-row-amt">{r.amount}</span>
                      <Badge tone={r.tone}>{r.status}</Badge>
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
