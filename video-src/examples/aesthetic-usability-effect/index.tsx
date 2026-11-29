import { CloudSun, Search, Star, Umbrella } from 'lucide-react'
import { Bar, Stage, States, Window, type Act } from '../../kit'
import { LawFrame, LawVideo, SITE_TOKENS, STAGE, loopBack, type Scene } from '../_law/LawFrame'
import './aes.css'

// Aesthetic-Usability Effect: the SkyPulse weather dashboard, told twice.
// Both versions show the same city, the same numbers and the same rain
// alert. Only the look differs.
// Before: loud colors, boxes round everything, ALL CAPS, no room. The app
// asks "How easy is this app to use?" and the customer gives it 2 stars.
// After: calm colors, room, one big number first. The same question gets
// 5 stars. The rating is the payoff: people judge the good-looking one as
// easier to use, though nothing else changed.
// Real strings: the app name, 27°, the condition, the four measurements,
// the rain alert, the rating question and its answer.

type S = {
  scene: Scene; returning: boolean
  bRate: number
  aRate: number
}

const REST = { x: 620, y: 330 }
const initial: S = { scene: 'before', returning: false, bRate: 0, aRate: 0 }
const poster: S = { scene: 'after', returning: false, bRate: 0, aRate: 5 }

async function script(a: Act<S>) {
  // BEFORE: the customer takes in the screen, then rates it
  await a.wait(1900)
  await a.click({ at: 'b-star-2', x: 0.5, y: 0.75 })
  a.put({ bRate: 2 })
  await a.wait(500)
  await a.move(REST, { duration: 700 })
  await a.wait(2000)

  // To AFTER
  a.mark('after')
  a.put({ scene: 'after' })
  await a.wait(1700)
  await a.snap({ bRate: 0 }, 'pane-before')
  await a.click({ at: 'a-star-5', x: 0.5, y: 0.75 })
  a.put({ aRate: 5 })
  await a.wait(500)
  await a.move(REST, { duration: 700 })
  await a.wait(2300)

  await loopBack(a, {}, { aRate: 0 })
}

function Stars({ prefix, value }: { prefix: string; value: number }) {
  return (
    <span className="aes-stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className="aes-star" data-on={n <= value || undefined} data-target={`${prefix}-star-${n}`}
          data-cursor="pointer" style={{ transitionDelay: `${(n - 1) * 60}ms` }}>
          <Star size={20} strokeWidth={2} />
        </span>
      ))}
    </span>
  )
}

export default function AestheticUsability() {
  return (
    <LawVideo>
    <Stage<S> width={STAGE.width} height={STAGE.height} initial={initial} poster={poster} script={script}
      cursor={{ at: REST, ripple: true }} tokens={SITE_TOKENS} className="law aes">
      {(s) => (
        <LawFrame
          law="Aesthetic-Usability Effect"
          scene={s.scene}
          returning={s.returning}
          captions={{
            before: 'Same weather data, but loud and cramped. It feels broken.',
            after: 'Same data, calm and tidy. People now rate it easy to use.',
          }}
          before={
            <Window url="skypulse-weather.com/dashboard" className="law-win">
              <div className="law-content aes-loud">
                <div>
                <div className="aes-l-head">
                  <span className="aes-l-logo">⛅ SKYPULSE WEATHER!!</span>
                  <span className="aes-l-search">SEARCH CITY</span>
                  <span className="aes-l-go">GO!</span>
                  <span className="aes-l-unit">°C/°F</span>
                </div>
                <div className="aes-l-row">
                  <div className="aes-l-now">
                    <span className="aes-l-temp">27°</span>
                    <span className="aes-l-cond">PARTLY CLOUDY</span>
                    <span className="aes-l-feels">FEELS LIKE: 29° | UPDATED: 14:02</span>
                  </div>
                  <div className="aes-l-grid">
                    <span className="aes-l-m aes-l-m--1">HUMIDITY <b>48%</b></span>
                    <span className="aes-l-m aes-l-m--2">WIND <b>14 KM/H</b></span>
                    <span className="aes-l-m aes-l-m--3">UV INDEX <b>7 HIGH</b></span>
                    <span className="aes-l-m aes-l-m--4">PRESSURE <b>1013 HPA</b></span>
                  </div>
                </div>
                </div>
                <div className="aes-l-alert">!!! RAIN ALERT: SHOWERS EXPECTED THU AFTERNOON !!!</div>
                <div className="aes-l-rate">
                  <span className="aes-l-q">RATE US!! HOW EASY IS THIS APP??</span>
                  <Stars prefix="b" value={s.bRate} />
                  <States value={s.bRate ? 'done' : 'ask'} align="start" className="aes-answer aes-answer--bad" states={{
                    ask: '',
                    done: '2 of 5 · hard to use',
                  }} />
                </div>
                <div className="aes-l-table">
                  <span>DAY</span><span>SKY</span><span>MIN</span><span>MAX</span>
                  <span>WED</span><span>⛅</span><span>19°</span><span>28°</span>
                  <span>THU</span><span>🌧️</span><span>18°</span><span>24°</span>
                  <span>FRI</span><span>☀️</span><span>17°</span><span>26°</span>
                  <span>SAT</span><span>☀️</span><span>18°</span><span>29°</span>
                  <span>SUN</span><span>⛅</span><span>19°</span><span>30°</span>
                </div>
              </div>
            </Window>
          }
          after={
            <Window url="skypulse-weather.com/dashboard" className="law-win">
              <div className="law-content aes-calm">
                <div>
                <div className="aes-c-head">
                  <span className="aes-c-logo"><CloudSun size={20} strokeWidth={2} /> SkyPulse</span>
                  <span className="aes-c-search"><Search size={14} strokeWidth={2.25} /> Search city</span>
                  <span className="aes-c-unit">°C / °F</span>
                </div>
                <div className="aes-c-row">
                  <div className="aes-c-now">
                    <span className="aes-c-temp">27°</span>
                    <span className="aes-c-cond">Partly cloudy</span>
                    <span className="aes-c-feels">Feels like 29° · Updated 14:02</span>
                  </div>
                  <div className="aes-c-grid">
                    <span className="aes-c-m"><i>Humidity</i><b>48%</b></span>
                    <span className="aes-c-m"><i>Wind</i><b>14 km/h</b></span>
                    <span className="aes-c-m"><i>UV index</i><b>7 · High</b></span>
                    <span className="aes-c-m"><i>Pressure</i><b>1013 hPa</b></span>
                  </div>
                </div>
                </div>
                <div className="aes-c-alert"><Umbrella size={16} strokeWidth={2.25} /> Rain alert — showers expected Thursday afternoon.</div>
                <div className="aes-c-rate">
                  <span className="aes-c-q">How easy is SkyPulse to use?</span>
                  <Stars prefix="a" value={s.aRate} />
                  <States value={s.aRate ? 'done' : 'ask'} align="start" className="aes-answer aes-answer--good" states={{
                    ask: '',
                    done: '5 of 5 · easy to use',
                  }} />
                </div>
                <div className="aes-c-hours">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <span key={i} className="aes-c-hour">
                      <Bar w={30} h={7} r={3.5} tone={2} />
                      <Bar w={22} h={22} r={11} tone={1} />
                      <Bar w={26} h={7} r={3.5} tone={2} />
                    </span>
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
