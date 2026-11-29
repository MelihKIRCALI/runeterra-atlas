import { useEffect, useRef, useState } from 'react'
import { mapRegions } from '../pages/regions.js'
import { gameImage } from '../services/dataDragon.js'
import { AtlasMap } from './AtlasMap.jsx'

const ROUND_COUNT = 5
const previewRegions = ['shurima', 'ionia', 'shadow-isles']
const landscapeClues = {
  ionia: 'Red flowers fill a field beneath tall, weathered stone formations.',
  freljord: 'Snow covers a pine-filled valley beneath blue cliffs.',
  demacia: 'Pale stone buildings stand above waterfalls and a mountain lake.',
  noxus: 'A towering fortress rises above a dark, densely built city.',
  piltover: 'Ornate towers and tiled rooftops rise above a wealthy city.',
  bilgewater: 'Wooden piers and crowded buildings line a steep, misty harbor.',
  targon: 'A stone gateway stands among giant pillars above the clouds.',
  shurima: 'A broken golden disc hangs above monumental desert ruins.',
  ixtal: 'A stone structure rises above waterfalls in a green valley.',
  'shadow-isles': 'Blue light glows through mist among ruined stone towers.',
}

function makeRounds() {
  const pool = [...mapRegions]
  return Array.from({ length: ROUND_COUNT }, () => {
    const index = Math.floor(Math.random() * pool.length)
    return pool.splice(index, 1)[0]
  })
}

const primaryButton = 'inline-flex min-h-11 items-center justify-center rounded-sm bg-accent px-4 text-sm font-bold text-slate-950 transition hover:bg-accent-soft'

export function AtlasChallenge({ roster }) {
  const [rounds, setRounds] = useState([])
  const [answers, setAnswers] = useState([])
  const [roundIndex, setRoundIndex] = useState(0)
  const [hintOpen, setHintOpen] = useState(false)
  const [motionPaused, setMotionPaused] = useState(false)
  const headingRef = useRef(null)
  const feedbackRef = useRef(null)
  const round = rounds[roundIndex]
  const answer = answers[roundIndex]
  const score = answers.filter((entry) => entry.correct).length

  useEffect(() => {
    if (rounds.length) headingRef.current?.focus()
  }, [roundIndex, rounds])

  useEffect(() => {
    if (answer) feedbackRef.current?.focus()
  }, [answer])

  function start() {
    setRounds(makeRounds())
    setAnswers([])
    setRoundIndex(0)
    setHintOpen(false)
  }

  function guess(region) {
    setAnswers((current) => current.length !== roundIndex ? current : [
      ...current,
      { name: region.pinName ?? region.name, id: region.id, correct: region.id === round.id },
    ])
  }

  function nextRound() {
    setHintOpen(false)
    setRoundIndex(roundIndex + 1)
  }

  const heading = rounds.length && !round ? 'Challenge complete' : 'Guess the region'
  const hintChampion = round && roster?.[round.championIds[0]]

  return (
    <section id="atlas-challenge" tabIndex={-1} aria-labelledby="challenge-title" className="mt-10 scroll-mt-5 overflow-hidden rounded-xl border border-accent/25 bg-panel sm:mt-14">
      {!rounds.length ? (
        <div className="relative isolate overflow-hidden px-5 py-9 sm:px-9 sm:py-12">
          <div aria-hidden="true" className="challenge-scenery pointer-events-none absolute inset-0 -z-20 grid grid-cols-3" data-paused={motionPaused}>
            {previewRegions.map((id) => <img key={id} src={`/atlas/${id}.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />)}
          </div>
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-[#080e17] via-[#080e17]/85 to-[#080e17]/35" />

          <div className="relative max-w-md">
            <p className="mb-2 text-sm font-semibold text-accent-soft">Atlas Challenge</p>
            <h2 id="challenge-title" className="font-serif text-4xl sm:text-5xl">Guess the region</h2>
            <p className="mt-3 leading-relaxed text-slate-200">Spot the clues in five landscapes and place each one on the map.</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" onClick={start} className={primaryButton}>Play the challenge</button>
              <button
                type="button"
                onClick={() => setMotionPaused(!motionPaused)}
                className="min-h-11 rounded-sm border border-white/30 bg-[#080e17]/60 px-3 text-sm font-medium text-white hover:bg-[#080e17] motion-reduce:hidden"
              >
                {motionPaused ? 'Resume animation' : 'Pause animation'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-6">
          <header className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
            <h2 ref={headingRef} id="challenge-title" tabIndex={-1} className="font-serif text-3xl sm:text-4xl">{heading}</h2>
            {round && <p className="text-sm font-medium text-accent-soft">Round {roundIndex + 1} of {rounds.length} · {score} correct</p>}
          </header>

          {round ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="min-w-0">
                <figure className="aspect-[3/2] overflow-hidden rounded-lg border border-accent/20 bg-ink">
                  <img
                    key={round.id}
                    src={`/atlas/${round.id}.jpg`}
                    alt={landscapeClues[round.id]}
                    className="atlas-image-reveal h-full w-full origin-right object-cover"
                    style={{ scale: round.imageZoom }}
                  />
                </figure>
                {!answer && hintChampion && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => setHintOpen(!hintOpen)}
                      aria-expanded={hintOpen}
                      aria-controls="challenge-hint"
                      className="min-h-11 rounded-sm border border-accent/45 px-3 text-sm font-semibold text-accent-soft hover:bg-panel-hover"
                    >
                      {hintOpen ? 'Hide champion hint' : 'Show champion hint'}
                    </button>
                    <div id="challenge-hint" hidden={!hintOpen} className="mt-2">
                      {hintOpen && (
                        <div className="flex items-center gap-2 text-sm text-slate-200">
                          <img src={gameImage('champion', hintChampion.image.full)} alt="" width="40" height="40" className="rounded" />
                          <span>{hintChampion.name} is connected to this region.</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="overflow-hidden rounded-lg border border-accent/20">
                  <AtlasMap selectedId={answer?.id} correctId={answer ? round.id : undefined} onSelect={guess} showLabels={false} />
                </div>
                {answer ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <p ref={feedbackRef} tabIndex={-1} className="text-sm font-semibold text-accent-soft">
                      {answer.correct ? `Correct! This is ${round.name}.` : `You picked ${answer.name}. This is ${round.name}.`}
                    </p>
                    <button type="button" onClick={nextRound} className={primaryButton}>
                      {roundIndex + 1 === rounds.length ? 'See results' : 'Next round'}
                    </button>
                  </div>
                ) : <p className="mt-3 text-sm text-slate-200">Select the pin that matches the landscape.</p>}
              </div>
            </div>
          ) : (
            <div>
              <p className="text-lg font-semibold text-accent-soft">You found {score} of {rounds.length} regions.</p>
              <ul className="my-5 divide-y divide-accent/15 rounded-lg border border-accent/20 bg-ink px-4">
                {rounds.map((entry, index) => (
                  <li key={entry.id} className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2.5 text-sm">
                    <span className="font-semibold text-stone-100">{entry.name}</span>
                    <span className="text-slate-300">{answers[index].correct ? 'Correct' : `You picked ${answers[index].name}`}</span>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={start} className={primaryButton}>Play again</button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
