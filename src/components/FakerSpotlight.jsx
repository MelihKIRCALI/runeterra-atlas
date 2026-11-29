import { Link } from 'react-router-dom'

const hallOfLegends = 'https://lolesports.com/en-US/news/lol-esports-welcomes-faker-to-hall-of-legends'
const t1Roster = 'https://lolesports.com/en-US/teams/t1'
const portrait = 'https://static.lolesports.com/players/1769087499078_LCK_T1_Faker_F.PNG'

const milestones = [
  { year: 2013, title: 'World champion as a rookie', source: 'https://lolesports.com/en-US/news/making-of-a-god-behind-the-scenes-of-deft-s-worlds-2022' },
  { year: 2016, title: 'World Championship MVP', source: 'https://na.leagueoflegends.com/en/featured/relive-worlds-2016' },
  { year: 2024, title: 'First Hall of Legends inductee', source: hallOfLegends },
  { year: 2025, title: 'Third straight Worlds title with T1', source: 'https://lolesports.com/en-US/news/worlds-anthem-presented-by-true-damage' },
]

export function FakerSpotlight() {
  return (
    <article aria-labelledby="faker-spotlight" className="mt-8 overflow-hidden rounded-2xl border border-amber-200/25 bg-panel">
      <header className="grid bg-[#170f18] sm:grid-cols-[minmax(0,1.6fr)_minmax(12rem,1fr)]">
        <div className="self-center p-5 sm:p-8">
          <p className="text-sm font-semibold text-amber-200">Player Spotlight</p>
          <h2 id="faker-spotlight" className="mt-1 font-serif text-5xl font-semibold tracking-tight text-amber-50 sm:text-7xl">Faker</h2>
          <p className="mt-2 text-sm font-semibold text-amber-100">Lee Sang-hyeok · T1 mid laner</p>
          <p className="mt-4 max-w-lg leading-relaxed text-slate-200">
            Known as the Unkillable Demon King, Faker won Worlds in his debut year. Years later, he led T1 through three consecutive world titles from 2023 to 2025. His longevity and playmaking have inspired generations of League players.
          </p>
          <a href={hallOfLegends} className="mt-5 inline-flex min-h-11 items-center rounded-md bg-amber-200 px-4 text-sm font-bold text-[#2b1820] hover:bg-amber-100">Read his Hall of Legends profile</a>
        </div>
        <figure className="relative grid min-h-56 items-end justify-items-center overflow-hidden bg-[radial-gradient(ellipse_at_center,#763445_0%,#351827_54%,#170f18_86%)] px-4 pt-2 sm:min-h-72">
          <img src={portrait} alt="Faker in his T1 jersey" width="340" height="300" className="max-h-72 w-full object-contain object-bottom sm:max-h-80" />
          <figcaption className="absolute right-2 bottom-2 rounded bg-black/75 px-2 py-1 text-xs text-slate-200">
            <a href={t1Roster} className="underline underline-offset-2 hover:text-amber-100">Photo by LoL Esports</a>
          </figcaption>
        </figure>
      </header>

      <div className="p-5 sm:p-8">
        <h3 className="font-serif text-xl font-semibold text-accent-soft">Career milestones</h3>
        <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {milestones.map(({ year, title, source }) => (
            <li key={year} className="flex min-w-0">
              <a href={source} className="flex w-full flex-col gap-1 rounded-lg border border-accent/20 bg-ink px-3 py-2.5 hover:border-accent/60 hover:bg-panel-hover">
                <time dateTime={String(year)} className="text-sm font-bold text-accent">{year}</time>
                <span className="text-sm font-semibold text-slate-100">{title}</span>
              </a>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-accent-soft">
          <a href="https://www.youtube.com/watch?v=yV8NwMgqcD4" className="inline-flex min-h-10 items-center underline underline-offset-4 hover:text-white">Watch Faker’s Azir vs. JDG</a>
          <Link to="/champions/Azir" className="inline-flex min-h-10 items-center underline underline-offset-4 hover:text-white">Explore Azir</Link>
          <a href="https://www.youtube.com/watch?v=mlFxxNsExJc" className="inline-flex min-h-10 items-center underline underline-offset-4 hover:text-white">Watch the 2026 Worlds anthem</a>
        </div>
      </div>
    </article>
  )
}
