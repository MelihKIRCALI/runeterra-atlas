import { Link } from 'react-router-dom'
import { FakerSpotlight } from '../components/FakerSpotlight.jsx'

export function Esports() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="font-serif text-5xl font-semibold sm:text-6xl">Esports</h1>

      <FakerSpotlight />

      <div className="mt-8 grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <article className="rounded-2xl border border-white/10 bg-panel p-5 sm:p-8">
          <header>
            <h2 className="font-serif text-3xl font-semibold text-accent-soft">Worlds 2026 Final</h2>
            <p className="mt-2 text-slate-300">
              <time dateTime="2026-11-14">November 14, 2026</time> · Barclays Center, Brooklyn · Best of five
            </p>
          </header>

          <dl className="mt-6 divide-y divide-white/10 rounded-lg bg-ink px-4">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt>Gen.G Esports</dt>
              <dd className="text-2xl font-semibold tabular-nums">1</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3 text-accent">
              <dt>Bilibili Gaming <span className="ml-1 text-sm text-slate-300">Winner</span></dt>
              <dd className="text-2xl font-semibold tabular-nums">3</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            <a href="https://www.youtube.com/watch?v=fFlOTEiQ9x0" className="rounded-md bg-accent px-4 py-2 font-semibold text-slate-950 hover:bg-accent-soft">
              Watch the official replay
            </a>
            <a href="https://lolesports.com/en-US?event=worlds" className="rounded-md border border-slate-400 px-4 py-2 font-semibold hover:bg-slate-800">
              View results on LoL Esports
            </a>
          </div>
        </article>

        <article className="rounded-2xl border border-accent/30 bg-panel p-5 sm:p-8">
          <h2 className="font-serif text-3xl font-semibold text-accent-soft">Draft Lab</h2>
          <p className="mt-2 text-slate-300">Build a five-champion lineup for each side and see how their classes stack up.</p>
          <Link to="/esports/draft" className="mt-6 inline-flex min-h-11 items-center rounded-md bg-accent px-4 font-semibold text-slate-950 hover:bg-accent-soft">
            Open Draft Lab
          </Link>
        </article>
      </div>
    </section>
  )
}
