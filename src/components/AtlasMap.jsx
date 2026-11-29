import { mapRegions } from '../pages/regions.js'

export function AtlasMap({ selectedId, onSelect, showLabels = true, correctId, priority = 'auto', children }) {
  return (
    <div className="relative aspect-[3/2] bg-[#24353e]">
      <img
        src="/atlas/runeterra-map.webp"
        alt="Map of the known regions of Runeterra"
        className="absolute inset-0 h-full w-full object-cover"
        fetchPriority={priority}
      />
      <ul aria-label={showLabels ? 'Selectable regions' : 'Guess a region on the map'}>
        {mapRegions.map((region) => {
          const name = region.pinName ?? region.name
          const isSelected = region.id === selectedId
          const result = correctId && (region.id === correctId ? 'correct' : isSelected ? 'incorrect' : undefined)

          return (
            <li
              key={region.id}
              className="absolute -translate-1/2"
              style={{ left: region.mapPosition[0], top: region.mapPosition[1] }}
            >
              <button
                type="button"
                data-region={showLabels ? region.palette : undefined}
                data-result={result}
                aria-label={name}
                aria-pressed={isSelected}
                disabled={Boolean(correctId)}
                onClick={() => onSelect(region)}
                className={`map-pin group relative grid place-items-center rounded-full border transition sm:size-9 ${showLabels ? 'size-8' : 'size-6'}`}
              >
                <span className="size-2 shrink-0 rotate-45 rounded-px bg-current" aria-hidden="true" />
                {(showLabels || result) && (
                  <span aria-hidden="true" className={`pointer-events-none absolute top-full left-1/2 z-10 mt-1 -translate-x-1/2 rounded border border-white/15 bg-[#0b121bf2] px-2 py-1 text-xs font-semibold whitespace-nowrap text-white ${result ? 'block' : 'hidden group-focus-visible:block sm:block'} ${region.id === 'shadow-isles' ? 'max-[430px]:-translate-x-[70%]' : ''}`}>
                    {name}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
      {children}
    </div>
  )
}
