export function DataStatus({ loading, error, retry }) {
  if (loading) return <p role="status" className="py-8 text-slate-300">Loading game data…</p>

  return (
    <div className="my-8 rounded-xl border border-red-400/30 bg-red-950/30 p-5">
      <p role="alert">{error}</p>
      <button type="button" onClick={retry} className="mt-3 rounded-md bg-slate-700 px-4 py-2 font-semibold hover:bg-slate-600">Try again</button>
    </div>
  )
}
