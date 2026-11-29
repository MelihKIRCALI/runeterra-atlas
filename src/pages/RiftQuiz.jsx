import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DataStatus } from '../components/DataStatus.jsx'
import { useGameData } from '../hooks/useGameData.js'
import { gameImage } from '../services/dataDragon.js'
import { canStartRiftQuiz, makeRiftRounds, roundsPerGame } from '../services/riftQuestions.js'

const primary = 'inline-flex min-h-11 items-center justify-center rounded-md bg-accent px-4 text-sm font-bold text-slate-950 hover:bg-accent-soft'
const secondary = 'inline-flex min-h-11 items-center justify-center rounded-md border border-accent/35 px-4 text-sm font-semibold text-accent-soft hover:bg-white/10'

export function RiftQuiz() {
  const request = useGameData('champion')
  const [rounds, setRounds] = useState([])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [hint, setHint] = useState(false)
  const headingRef = useRef(null)
  const resultRef = useRef(null)
  const round = rounds[index]
  const answer = answers[index]
  const finished = rounds.length > 0 && !round
  const points = answers.reduce((sum, entry) => sum + entry.points, 0)

  useEffect(() => {
    if (round || finished) headingRef.current?.focus({ preventScroll: true })
  }, [round, finished])

  useEffect(() => {
    if (answer) resultRef.current?.focus({ preventScroll: true })
  }, [answer])

  function start() {
    setRounds(makeRiftRounds(request.data))
    setIndex(0)
    setAnswers([])
    setHint(false)
  }

  function guess(champion) {
    if (!round || answer) return
    const correct = champion.id === round.answer.id
    setAnswers((previous) => previous.length === index
      ? [...previous, { champion, correct, points: correct ? (hint ? 1 : 2) : 0 }]
      : previous)
  }

  const ready = canStartRiftQuiz(request.data)

  return (
    <section className="mx-auto max-w-4xl px-4 py-9 sm:px-8 sm:py-14">
      <Link to="/champions" className="inline-flex min-h-9 items-center text-sm font-semibold text-accent hover:underline">← Champions</Link>
      <header className="relative isolate mt-3 overflow-hidden rounded-xl border border-accent/35 bg-ink px-5 py-8 sm:px-8">
        <img src="/atlas/shurima.jpg" alt="" className="absolute inset-0 -z-20 size-full object-cover object-[center_45%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-slate-950 via-slate-950/75 to-slate-950/25" />
        <h1 className="font-serif text-5xl font-semibold sm:text-6xl">Rift Quiz</h1>
        <p className="mt-3 max-w-lg text-slate-200">Guess the champion from an ability, a passive, or a piece of Runeterra lore.</p>
      </header>

      {request.loading || request.error ? <DataStatus {...request} /> : !rounds.length ? (
        <div className="mt-5 rounded-xl border border-accent/20 bg-panel p-5">
          <p className="text-slate-200">Play {roundsPerGame} rounds. A correct answer earns 2 points, or 1 point if you reveal the hint.</p>
          <button type="button" onClick={start} disabled={!ready} className={`mt-4 ${primary} disabled:opacity-50`}>Start Quiz</button>
          {!ready && <p className="mt-3 text-sm text-slate-300">There are too few champions to start a quiz.</p>}
        </div>
      ) : round ? (
        <div className="mt-5 rounded-xl border border-accent/20 bg-panel p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-accent-soft">
            <span>Round {index + 1} / {rounds.length}</span>
            <span>{points} {points === 1 ? 'point' : 'points'}</span>
          </div>
          <progress value={index + 1} max={rounds.length} aria-label="Quiz round progress" className="mt-2 block h-1.5 w-full accent-accent" />
          <p className="mt-5 text-sm font-semibold text-accent">{round.category} clue</p>
          <h2 ref={headingRef} tabIndex={-1} className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">{round.clue}</h2>
          {hint ? (
            <p role="status" className="mt-4 rounded-md border border-accent/25 bg-ink p-3 text-sm text-slate-200"><strong className="text-accent-soft">Hint</strong> · {round.hint}</p>
          ) : !answer && (
            <button type="button" onClick={() => setHint(true)} className={`mt-4 ${secondary}`}>Reveal hint</button>
          )}

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {round.options.map((option) => {
              const correct = answer && option.id === round.answer.id
              const missed = answer && !answer.correct && option.id === answer.champion.id
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={Boolean(answer)}
                  onClick={() => guess(option)}
                  className={`flex min-h-16 items-center gap-3 rounded-lg border p-2.5 text-left font-semibold ${correct ? 'border-emerald-300/60 bg-emerald-950/50' : missed ? 'border-rose-300/60 bg-rose-950/50' : 'border-white/15 bg-ink enabled:hover:border-accent enabled:hover:bg-panel-hover'}`}
                >
                  <img src={gameImage('champion', option.image.full)} alt="" width="40" height="40" className="size-10 shrink-0 rounded-md" />
                  <span>{option.name}</span>
                  {correct && <span className="ml-auto text-xs text-emerald-200">Correct answer</span>}
                  {missed && <span className="ml-auto text-xs text-rose-200">Your guess</span>}
                </button>
              )
            })}
          </div>

          {answer && (
            <section className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
              <div>
                <h3 ref={resultRef} tabIndex={-1} className="font-semibold">{answer.correct ? `Correct! +${answer.points}` : `The answer was ${round.answer.name}.`}</h3>
                <Link to={`/champions/${round.answer.id}`} className="mt-1 inline-block text-sm text-accent-soft underline underline-offset-4">View {round.answer.name}’s profile</Link>
              </div>
              <button type="button" className={primary} onClick={() => { setIndex(index + 1); setHint(false) }}>
                {index + 1 === rounds.length ? 'See results' : 'Next round'}
              </button>
            </section>
          )}
        </div>
      ) : (
        <section className="mt-5 rounded-xl border border-accent/25 bg-panel p-5 sm:p-6">
          <h2 ref={headingRef} tabIndex={-1} className="font-serif text-3xl font-semibold text-accent-soft">Quiz complete</h2>
          <p className="mt-2 text-lg">{points} / {rounds.length * 2} points · {answers.filter((entry) => entry.correct).length} / {rounds.length} correct</p>
          <ol className="my-5 divide-y divide-white/10 rounded-lg border border-white/15 bg-ink px-3">
            {rounds.map(({ answer: champion }, roundIndex) => (
              <li key={champion.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <Link to={`/champions/${champion.id}`} className="font-semibold text-accent-soft hover:underline">{champion.name}</Link>
                <span className={answers[roundIndex].correct ? 'text-emerald-200' : 'text-rose-200'}>
                  {answers[roundIndex].correct ? `+${answers[roundIndex].points}` : `You guessed ${answers[roundIndex].champion.name}`}
                </span>
              </li>
            ))}
          </ol>
          <button type="button" className={primary} onClick={start}>Play again</button>
        </section>
      )}
    </section>
  )
}
