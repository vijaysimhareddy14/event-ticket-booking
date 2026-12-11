import type { Category } from '../api/types'

/** Colour and label for each category, used for chips and accents. */
export const categoryStyle: Record<Category, { label: string; chip: string; stub: string }> = {
  concert: { label: 'Concert', chip: 'bg-rose-100 text-rose-800', stub: 'bg-rose-500' },
  conference: { label: 'Conference', chip: 'bg-sky-100 text-sky-800', stub: 'bg-sky-600' },
  sports: { label: 'Sports', chip: 'bg-emerald-100 text-emerald-800', stub: 'bg-emerald-600' },
  theatre: { label: 'Theatre', chip: 'bg-amber-100 text-amber-900', stub: 'bg-amber-500' },
}
