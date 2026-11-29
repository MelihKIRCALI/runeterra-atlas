import { useEffect, useRef, useState } from 'react'
import { createBattleTeams, fullHealth, recordDraftRound, tactics, teamFit } from '../services/draftBattle.js'
import { gameImage } from '../services/dataDragon.js'
import './DraftArena.css'

const sideNames = { blue: 'Blue Side', red: 'Red Side' }
const primary = 'min-h-11 rounded-md bg-[#f3d199] px-5 py-2.5 text-sm font-bold text-[#1e160d] hover:bg-[#ffe3b7]'
const secondary = 'min-h-11 rounded-md border border-white/25 px-4 py-2 text-sm font-semibold hover:bg-white/10'

function Formation({ side, team, health, attacks }) {
  return (
    <ul className={`draft-formation draft-formation--${side}`} aria-label={`${sideNames[side]} formation`}>
      {team.map((champion) => {
        const outgoing = attacks.find((attack) => attack.actor === champion.id)
        const incoming = attacks.find((attack) => attack.target === champion.id)
        const remaining = health[champion.id]
        return (
          <li key={champion.id} className="draft-fighter" data-fallen={remaining === 0}>
            <div className="draft-fighter-frame">
              <img key={outgoing?.id ?? 'idle'} data-attack={outgoing?.tactic} src={gameImage('champion', champion.image.full)} alt="" width="80" height="80" />
              {outgoing && <i key={`effect-${outgoing.id}`} className="draft-strike-effect" data-tactic={outgoing.tactic} aria-hidden="true" />}
              {incoming && <span key={incoming.id} aria-hidden="true" className="draft-hit">−{incoming.damage}</span>}
            </div>
            <meter min={0} max={champion.maxHealth} value={remaining} aria-label={`${champion.name} health`} />
            <span className="draft-fighter-name">{champion.name}</span>
          </li>
        )
      })}
    </ul>
  )
}

function ReplayResult({ heading, round }) {
  return (
    <div className="rounded-lg border border-white/15 bg-black/25 p-3">
      <h4 className="font-semibold text-amber-50">{heading} · {tactics[round.plans.blue].name}</h4>
      <p className="mt-1 text-sm text-slate-200">{sideNames[round.winner]} wins</p>
      <p className="mt-1 text-sm text-slate-300">Health left · Blue {(round.totals.blue * 100).toFixed(1)}% · Red {(round.totals.red * 100).toFixed(1)}%</p>
    </div>
  )
}

function RoundReplay({ teams, rounds, startingHealth, headingRef }) {
  const [index, setIndex] = useState(() => {
    const lost = rounds.findIndex((round) => round.winner === 'red')
    return lost === -1 ? 0 : lost
  })
  const [frame, setFrame] = useState(0)
  const [alternative, setAlternative] = useState('')
  const original = rounds[index]
  const outcome = alternative && recordDraftRound(teams, alternative, rounds.slice(0, index), original.seed, original.plans.red)
  const scene = original.scenes[frame - 1]

  function pickRound(next) {
    setIndex(next)
    setFrame(0)
    setAlternative('')
  }

  return (
    <section className="draft-arena-panel" aria-labelledby="replay-title">
      <h2 id="replay-title" ref={headingRef} tabIndex={-1} className="font-serif text-3xl font-semibold text-amber-50">Match Replay</h2>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Replay rounds">
        {rounds.map((round, i) => (
          <button key={round.round} type="button" aria-pressed={i === index} onClick={() => pickRound(i)} className={`${secondary} aria-pressed:border-amber-200 aria-pressed:bg-amber-100/10`}>Round {round.round} · {sideNames[round.winner]}</button>
        ))}
      </div>

      <div className="draft-battlefield mt-4">
        <p className="text-center text-sm text-amber-100">
          Blue · {tactics[original.plans.blue].name} vs Red · {tactics[original.plans.red].name}
        </p>
        <div className="draft-formations">
          <Formation side="blue" team={teams.blue} health={scene?.health ?? startingHealth} attacks={scene?.attacks ?? []} />
          <div className="draft-clash" aria-hidden="true">VS</div>
          <Formation side="red" team={teams.red} health={scene?.health ?? startingHealth} attacks={scene?.attacks ?? []} />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" disabled={frame === 0} onClick={() => setFrame(frame - 1)} className={`${secondary} disabled:opacity-45`}>Previous move</button>
        <button type="button" disabled={frame === original.scenes.length} onClick={() => setFrame(frame + 1)} className={`${secondary} disabled:opacity-45`}>Next move</button>
        <p role="status" className="text-sm text-slate-200">{scene?.label ?? 'Before the first move'} · {frame} / {original.scenes.length}</p>
      </div>
      {scene && <ul className="mt-3 space-y-1 text-sm text-slate-200">{scene.attacks.map(({ id, text }) => <li key={id}>{text}</li>)}</ul>}

      <section className="mt-5 border-t border-white/15 pt-4" aria-labelledby="what-if-title">
        <h3 id="what-if-title" className="font-serif text-2xl font-semibold text-amber-50">What if?</h3>
        <p className="mt-1 text-sm text-slate-300">Try a different Blue Side tactic. Red keeps {tactics[original.plans.red].name} and the round uses the same random seed.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {Object.entries(tactics).filter(([id]) => id !== original.plans.blue).map(([id, { name }]) => (
            <button key={id} type="button" aria-pressed={alternative === id} onClick={() => setAlternative(id)} className={`${secondary} aria-pressed:border-amber-200 aria-pressed:bg-amber-100/10`}>Try {name}</button>
          ))}
        </div>
        {outcome && (
          <div className="mt-4 grid gap-2 sm:grid-cols-2" aria-live="polite">
            <ReplayResult heading="Original round" round={original} />
            <ReplayResult heading="Alternative round" round={outcome} />
          </div>
        )}
      </section>
    </section>
  )
}

export function DraftArena({ lineups, champions, practice, onExit }) {
  const [teams] = useState(() => createBattleTeams(lineups, champions))
  const [startingHealth] = useState(() => fullHealth(teams))
  const [rounds, setRounds] = useState([])
  const [result, setResult] = useState(null)
  const [step, setStep] = useState(-1)
  const [tactic, setTactic] = useState('')
  const titleRef = useRef(null)
  const nextRef = useRef(null)
  const replayRef = useRef(null)
  const playing = Boolean(result) && step < result.scenes.length
  const completedRounds = playing ? rounds.slice(0, -1) : rounds
  const score = {
    blue: completedRounds.filter((round) => round.winner === 'blue').length,
    red: completedRounds.filter((round) => round.winner === 'red').length,
  }
  const matchWinner = Object.keys(score).find((side) => score[side] === 2)
  const scene = result?.scenes[Math.min(step, result.scenes.length - 1)]
  const roundNumber = result?.round ?? rounds.length + 1
  const roundSummary = Boolean(result) && !playing

  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => setStep((current) => current + 1), 1050)
    return () => window.clearTimeout(timer)
  }, [playing, step])

  useEffect(() => {
    if (roundSummary) nextRef.current?.focus({ preventScroll: true })
  }, [roundSummary])

  function playRound(event) {
    event.preventDefault()
    if (!tactic || result || matchWinner) return
    const outcome = recordDraftRound(teams, tactic, rounds)
    setResult(outcome)
    setRounds([...rounds, outcome])
    setStep(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? outcome.scenes.length : 0)
  }

  function nextRound() {
    if (matchWinner) setRounds([])
    setResult(null)
    setStep(-1)
    setTactic('')
    titleRef.current?.focus({ preventScroll: true })
  }

  return (
    <section className="draft-arena mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12" aria-labelledby="arena-title">
      <button type="button" onClick={onExit} className="min-h-10 text-sm font-semibold text-[#f3d199] hover:underline">← Back to Draft Lab</button>
      <header className="mb-5 mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="arena-title" ref={titleRef} tabIndex={-1} className="font-serif text-4xl font-semibold text-amber-50 sm:text-6xl">
            Draft Arena
          </h1>
          <p className="mt-2 text-sm text-slate-300">{practice ? 'Practice match · ' : ''}First to win two rounds takes the match.</p>
        </div>
      </header>

      <div className="draft-battlefield">
        <div className="draft-scoreboard" aria-label="Match score">
          <span className="text-sky-200">Blue Side <strong>{score.blue}</strong></span>
          <span className="draft-round-number">ROUND {roundNumber}</span>
          <span className="text-rose-200"><strong>{score.red}</strong> Red Side</span>
        </div>

        <div className="draft-formations">
          <Formation side="blue" team={teams.blue} health={scene?.health ?? startingHealth} attacks={playing ? scene.attacks : []} />
          <div className="draft-clash" aria-hidden="true">
            <span>{playing ? tactics[result.plans.blue].symbol : 'VS'}</span>
            {playing && <i key={step} />}
            {playing && <span>{tactics[result.plans.red].symbol}</span>}
          </div>
          <Formation side="red" team={teams.red} health={scene?.health ?? startingHealth} attacks={playing ? scene.attacks : []} />
        </div>

        {result && (
          <div className="draft-exchange-track" aria-label="Round exchanges">
            {result.scenes.map(({ label }, index) => (
              <span key={label} data-current={step === index} data-complete={step > index}>{label}</span>
            ))}
          </div>
        )}
      </div>

      {!result && (
        <form onSubmit={playRound} className="draft-arena-panel">
          <fieldset>
            <legend className="font-serif text-2xl font-semibold text-amber-50">Choose Blue Side’s tactic</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {Object.entries(tactics).map(([id, option]) => {
                const fit = teamFit(teams.blue, id)
                return (
                  <label key={id} className="draft-tactic" data-selected={tactic === id}>
                    <input type="radio" name="tactic" value={id} checked={tactic === id} onChange={() => setTactic(id)} className="sr-only" />
                    <span aria-hidden="true" className="draft-tactic-symbol">{option.symbol}</span>
                    <span>
                      <span className="block font-semibold text-amber-50">{option.name}</span>
                      <span className="mt-1 block text-sm text-slate-300">{option.description}</span>
                      <span className="mt-2 block text-xs font-semibold text-[#f3d199]">{fit >= 3.6 ? 'Strong lineup fit' : fit >= 2.25 ? 'Moderate lineup fit' : 'Weak lineup fit'}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-300">Engage beats Poke · Poke beats Protect · Protect beats Engage</p>
            <button type="submit" disabled={!tactic} className={`${primary} disabled:opacity-50`}>Fight Round {roundNumber}</button>
          </div>
        </form>
      )}

      {result && (
        <section className="draft-arena-panel" aria-labelledby="clash-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div aria-live="polite">
              <h2 id="clash-title" className="font-serif text-2xl font-semibold text-amber-50">
                {playing ? scene.label : matchWinner ? `${sideNames[matchWinner]} wins the match` : `${sideNames[result.winner]} wins round ${result.round}`}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                <span className="text-sky-200">Blue · {tactics[result.plans.blue].name}</span>
                {' vs '}
                <span className="text-rose-200">Red · {tactics[result.plans.red].name}</span>
              </p>
            </div>
            {playing ? (
              <button type="button" onClick={() => setStep(result.scenes.length)} className={secondary}>Skip animation</button>
            ) : (
              <div className="flex flex-wrap gap-2">
                {matchWinner && <button type="button" onClick={() => replayRef.current?.focus()} className={secondary}>Open match replay</button>}
                <button ref={nextRef} type="button" onClick={nextRound} className={primary}>{matchWinner ? 'Rematch' : 'Next round'}</button>
              </div>
            )}
          </div>

          {playing ? (
            <ul className="mt-3 space-y-1 text-sm text-slate-200">
              {scene.attacks.map((attack) => <li key={attack.id}>{attack.text}</li>)}
            </ul>
          ) : (
            <>
              <p className="mt-3 text-sm text-slate-200">{result.reason} {result.standout && <><strong>{result.standout.actorName}</strong> dealt {result.standout.damage} damage in the winning side’s biggest hit.</>}</p>
              <p className="mt-2 text-sm text-slate-300">Health left · Blue {(result.totals.blue * 100).toFixed(1)}% · Red {(result.totals.red * 100).toFixed(1)}%</p>
              <details className="mt-4 border-t border-white/15 pt-3">
                <summary className="w-fit cursor-pointer text-sm font-semibold text-[#f3d199]">View round recap</summary>
                <ol className="mt-3 grid gap-3 sm:grid-cols-3">
                  {result.scenes.map((exchange) => (
                    <li key={exchange.label} className="rounded-lg bg-black/30 p-3 text-sm">
                      <strong className="text-amber-50">{exchange.label}</strong>
                      <ul className="mt-2 space-y-1 text-slate-300">
                        {exchange.attacks.map((attack) => <li key={attack.id}>{attack.text}</li>)}
                      </ul>
                    </li>
                  ))}
                </ol>
              </details>
            </>
          )}
        </section>
      )}

      {completedRounds.length > 0 && (
        <ol className="mt-4 flex flex-wrap gap-2 text-sm text-slate-300" aria-label="Completed rounds">
          {completedRounds.map((round) => (
            <li key={round.round} className="rounded-md border border-white/15 bg-[#111722] px-3 py-2">
              Round {round.round} · <span className={round.winner === 'blue' ? 'text-sky-200' : 'text-rose-200'}>{sideNames[round.winner]}</span>
            </li>
          ))}
        </ol>
      )}
      {matchWinner && <RoundReplay teams={teams} rounds={completedRounds} startingHealth={startingHealth} headingRef={replayRef} />}
    </section>
  )
}
