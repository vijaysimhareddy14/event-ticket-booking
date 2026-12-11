import { useState, type FormEvent } from 'react'
import type { EventFilters } from '../api/endpoints'
import { CATEGORIES } from '../api/types'
import { categoryStyle } from '../lib/categories'

interface Props {
  onSearch: (filters: EventFilters) => void
}

const EMPTY: EventFilters = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' }

/** Search box plus a collapsible panel of filters. Category chips apply immediately. */
export function SearchFilters({ onSearch }: Props) {
  const [filters, setFilters] = useState<EventFilters>(EMPTY)
  const [showMore, setShowMore] = useState(false)
  const set = (key: keyof EventFilters, value: string) => setFilters((f) => ({ ...f, [key]: value }))
  const activeCount = Object.entries(filters).filter(([key, value]) => value && key !== 'name' && key !== 'category').length

  function submit(e?: FormEvent) {
    e?.preventDefault()
    onSearch(filters)
  }

  function pickCategory(category: string) {
    const next = { ...filters, category: filters.category === category ? '' : category }
    setFilters(next)
    onSearch(next)
  }

  function reset() {
    setFilters(EMPTY)
    onSearch(EMPTY)
  }

  const input = 'w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900'

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <svg aria-hidden className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-stone-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.45 4.39l3.08 3.08a.75.75 0 1 1-1.06 1.06l-3.08-3.08A7 7 0 0 1 2 9Z" clipRule="evenodd" />
          </svg>
          <input
            aria-label="Search events by name"
            value={filters.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="Search events…"
            className="w-full rounded-2xl border border-stone-300 bg-white py-3 pr-4 pl-12 text-sm shadow-sm outline-none focus:border-stone-900 focus:ring-4 focus:ring-stone-900/10"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowMore((s) => !s)}
          className={`rounded-2xl border px-4 text-sm font-semibold transition ${showMore || activeCount ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-300 bg-white text-stone-700 hover:border-stone-900'}`}
        >
          Filters{activeCount ? ` · ${activeCount}` : ''}
        </button>
        <button type="submit" className="rounded-2xl bg-[#ff5a36] px-5 text-sm font-semibold text-white hover:bg-[#e94b28]">
          Search
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={filters.category === category}
            onClick={() => pickCategory(category)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              filters.category === category ? `${categoryStyle[category].stub} text-white` : 'bg-white text-stone-600 ring-1 ring-stone-900/10 hover:ring-stone-900/30'
            }`}
          >
            {categoryStyle[category].label}
          </button>
        ))}
      </div>

      {showMore && (
        <div className="grid gap-3 rounded-2xl bg-white p-4 ring-1 ring-stone-900/5 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-xs font-semibold text-stone-500 lg:col-span-1">
            Venue
            <input className={`${input} mt-1`} value={filters.venue} onChange={(e) => set('venue', e.target.value)} placeholder="e.g. Hyderabad" />
          </label>
          <label className="text-xs font-semibold text-stone-500">
            From date
            <input type="date" className={`${input} mt-1`} value={filters.from} onChange={(e) => set('from', e.target.value)} />
          </label>
          <label className="text-xs font-semibold text-stone-500">
            To date
            <input type="date" className={`${input} mt-1`} value={filters.to} onChange={(e) => set('to', e.target.value)} />
          </label>
          <label className="text-xs font-semibold text-stone-500">
            Min price (₹)
            <input type="number" min={0} className={`${input} mt-1`} value={filters.minPrice} onChange={(e) => set('minPrice', e.target.value)} />
          </label>
          <label className="text-xs font-semibold text-stone-500">
            Max price (₹)
            <input type="number" min={0} className={`${input} mt-1`} value={filters.maxPrice} onChange={(e) => set('maxPrice', e.target.value)} />
          </label>
          <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-5">
            <button type="button" onClick={reset} className="rounded-xl px-3 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-100">
              Clear all
            </button>
            <button type="submit" className="rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white">
              Apply filters
            </button>
          </div>
        </div>
      )}
    </form>
  )
}
