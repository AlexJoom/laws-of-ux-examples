import { Bar, Stage, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './similarity.css'

// Law of Similarity: a news article with four "related stories".
// Before: all four boxes look the same, but two are paid ads with a tiny
// pale "sponsored" line. The reader clicks one, thinking it is a story:
// it was an ad. The links in the text also wear three different looks.
// After: the same page, the two ads tinted, dashed and tagged "Ad"; the
// links share one look. The reader passes the ad and opens a real story.
// Real strings: the headline, "Related stories", the four story titles,
// the sponsored / Ad labels, the chip.

type S = {
  scene: Scene; returning: boolean
  bTricked: boolean
  aOpened: boolean
}

const initial: S = { scene: 'before', returning: false, bTricked: false, aOpened: false }
const poster: S = { ...initial, scene: 'after', aOpened: true }

const REST = { x: 520, y: 470 }

const STORIES = [
  { t: 'Hybrid schedules are quietly reshaping city transit', ad: false, w: 150 },
  { t: 'Meet FlexDesk: the booking tool your office is missing', ad: true, w: 170 },
  { t: 'What 4-day-week pilots actually measured', ad: false, w: 160 },
  { t: 'This standing desk sells out every quarter', ad: true, w: 140 },
]

async function script(a: Act<S>) {
  // BEFORE: the reader picks a "story" and lands on an ad
  await a.wait(900)
  await a.move({ at: 'b-card-0', x: 0.6, y: 0.75 }, { duration: 800 })
  await a.wait(500)
  await a.click({ at: 'b-card-1', x: 0.7, y: 0.75 })
  a.put({ bTricked: true })
  await a.move(REST, { duration: 800 })
  await a.wait(2000)

  // To AFTER
  a.mark('after')
  a.put({ scene: 'after' })
  await a.wait(1300)
  await a.snap({ bTricked: false }, 'pane-before')
  await a.move({ at: 'a-card-1', x: 0.6, y: 0.8 }, { duration: 800 })
  await a.wait(600)
  await a.click({ at: 'a-card-2', x: 0.7, y: 0.75 })
  a.put({ aOpened: true })
  await a.move(REST, { duration: 800 })
  await a.wait(2000)

  await loopBack(a, {}, { aOpened: false })
}

// One line of the article body: plain text bars with a link bar in it
function Line({ parts }: { parts: (number | [number, string])[] }) {
  return (
    <div className="sim-line">
      {parts.map((p, i) => typeof p === 'number'
        ? <Bar key={i} w={p} h={7} r={3.5} tone={2} shrink />
        : <span key={i} className={`sim-link sim-link--${p[1]}`} style={{ width: p[0] }} />)}
    </div>
  )
}

function Page({ prefix, after, chip }: { prefix: string; after?: boolean; chip: { on: boolean; text: string; good?: boolean } }) {
  // Before: three links, three looks (blue, green bold, plain as text).
  // After: one look for all of them.
  const l = (look: string) => (after ? 'one' : look)
  return (
    <div className="law-content">
      <div className="sim-headline">Remote work settles into its final shape, new report finds</div>
      <div className="sim-byline"><Bar w={210} h={6} r={3} tone={1} /></div>
      <div className="sim-body">
        <Line parts={[120, [150, l('blue')], 200]} />
        <Line parts={[230, [120, l('plain')], 110]} />
        <Line parts={[170, [130, l('green')], 90]} />
      </div>
      <div className="sim-relhead">
        <div className="sim-reltitle">Related stories</div>
        <div className={`sim-chip ${chip.good ? 'sim-chip--good' : 'sim-chip--bad'}`} data-on={chip.on || undefined}>{chip.text}</div>
      </div>
      <div className="sim-grid">
        {STORIES.map((st, i) => (
          <div key={st.t} className="sim-card" data-ad={(after && st.ad) || undefined}
            data-target={`${prefix}-card-${i}`} data-cursor="pointer">
            <span className="sim-card__t">{st.t}</span>
            <span className="sim-foot">
              {after && st.ad && <span className="sim-tag">Ad</span>}
              <Bar w={after && st.ad ? st.w - 40 : st.w} h={6} r={3} tone={1} />
              {!after && st.ad && <span className="sim-sponsored">sponsored</span>}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Similarity() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law sim">
      {(s) => (
        <LawFrame
          law="Law of Similarity"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'Two of these "stories" are ads that look like news.',
            after: 'Now ads look like ads. Readers click what they meant to.',
          }}
          before={
            <Window url="thedailybyte.news/remote-work-report-2026" className="law-win">
              <Page prefix="b" chip={{ on: s.bTricked, text: 'Oops, that "story" was an ad' }} />
            </Window>
          }
          after={
            <Window url="thedailybyte.news/remote-work-report-2026" className="law-win">
              <Page prefix="a" after chip={{ on: s.aOpened, text: 'Opened the story they wanted', good: true }} />
            </Window>
          }
        />
      )}
    </Stage>
    </LawVideo>
  )
}
