import { useSettings } from './publicApi'

/**
 * The Jinnah League edition shown as JL'<yy> across the public site.
 * Managed in the CMS: Website Settings -> General -> "Event year" (setting key `event_year`).
 */
export const DEFAULT_EVENT_YEAR = '2027'

/** Pure helper (also used by the CMS): settings object -> { year: '2027', label: "JL'27" }. */
export function eventYearFrom(settings) {
  const raw = String(settings?.event_year ?? '').trim()
  const year = /^\d{4}$/.test(raw) ? raw : DEFAULT_EVENT_YEAR
  return { year, label: `JL'${year.slice(2)}` }
}

/** { year, label } for the current event. Shares the cached /settings request, so it adds no extra network calls. */
export const useEventYear = () => eventYearFrom(useSettings())
