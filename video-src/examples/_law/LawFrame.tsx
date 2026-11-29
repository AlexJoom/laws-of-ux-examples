import { createContext, useContext, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { States } from '../../kit'
import './law.css'

// The shared frame for every law video: a 640 x 640 square (it works on the
// site, on phones and in a LinkedIn feed), recorded as one picture.
//
//   LawVideo      the square. Top 150px: the caption band. Below: the Stage
//                 (640 x 490), which holds the product.
//   LawFrame      goes inside the Stage's render. It writes the band (law
//                 name, a Before / After tag and one plain-words caption)
//                 through a portal, and slides the product from its Before
//                 version to its After version as one solid object.
//
// The band sits outside the Stage on purpose: the Stage is the product shot
// and keeps the framing rules (pinned, bottom bleed: a 40px gutter on the
// left, right and top, the window running off the bottom).
//
// Resetting a version: do it while it is out of view, scoped to its pane so
// the other pane keeps its slide: await a.snap({ ... }, 'pane-before').
// End every script with loopBack(), which returns to Before moving forward.
//
// Captions are short: a business reader watching with the sound off reads
// them in one glance. Before says what goes wrong; After says what changed.

export type Scene = 'before' | 'after'

export const SITE_TOKENS = {
  '--ss-accent': '#4f46e5',
  // Text colors of the website. In CSS use var(--ss-text-strong) for main
  // text and var(--ss-text) for secondary text. (--ss-ink-* are bar fills,
  // never text.)
  '--ss-text-strong': '#1c2130',
  '--ss-text': '#5b6478',
} as Record<string, string>

/** Stage size inside the square. */
export const STAGE = { width: 640, height: 490 } as const

const Head = createContext<HTMLElement | null>(null)

export function LawVideo({ children }: { children: ReactNode }) {
  const [head, setHead] = useState<HTMLElement | null>(null)
  return (
    <div className="law-video">
      <div className="law-head" ref={setHead} />
      <Head.Provider value={head}>{children}</Head.Provider>
    </div>
  )
}

export function LawFrame({ law, scene, returning, before, after, captions }: {
  law: string
  scene: Scene
  /** True while the loop goes back to Before: the screens keep sliding the
   * same way (After leaves to the left, Before comes in from the right), so
   * the loop never plays backwards. See loopBack() for the steps. */
  returning?: boolean
  before: ReactNode
  after: ReactNode
  captions: { before: ReactNode; after: ReactNode }
}) {
  const head = useContext(Head)
  const band = (
    <>
      <div className="law-top">
        <States
          value={scene}
          align="start"
          states={{
            before: <span className="law-tag law-tag--bad">✗ Before</span>,
            after: <span className="law-tag law-tag--good">✓ After</span>,
          }}
        />
        <span className="law-name">{law}</span>
      </div>
      <States
        value={scene}
        align="start"
        className="law-cap"
        states={{
          before: <span className="law-cap__text">{captions.before}</span>,
          after: <span className="law-cap__text">{captions.after}</span>,
        }}
      />
    </>
  )
  return (
    <>
      {head && createPortal(band, head)}
      <div className="law-panes" data-returning={returning || undefined}>
        <div className="law-pane law-pane--before" data-target="pane-before" data-on={scene === 'before' || undefined}>{before}</div>
        <div className="law-pane law-pane--after" data-target="pane-after" data-on={scene === 'after' || undefined}>{after}</div>
      </div>
    </>
  )
}

/** The end of every script: Before comes back in from the right (the loop
 * keeps moving forward), then After is reset out of view. Your state needs
 * `scene` and `returning`; pass the After pane's reset values. */
export async function loopBack<S extends { scene: Scene; returning: boolean }>(
  a: { snap: (p: Partial<S>, scope?: string) => Promise<void>; put: (p: Partial<S>) => void; wait: (ms: number) => Promise<void>; mark: (n: string) => void },
  resetBefore: Partial<S>,
  resetAfter: Partial<S>,
) {
  a.mark('return')
  await a.snap({ returning: true, ...resetBefore } as Partial<S>, 'pane-before')
  a.put({ scene: 'before' } as Partial<S>)
  await a.wait(1100)
  await a.snap({ returning: false, ...resetAfter } as Partial<S>, 'pane-after')
  a.mark('loop')
}
