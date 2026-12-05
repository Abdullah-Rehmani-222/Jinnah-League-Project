// CMS-side copy of the event-year rule (the CMS bundle never imports from the public site's lib).
export const DEFAULT_EVENT_YEAR = '2027'

/** Settings object (from GET /settings) -> JL'<yy> label. */
export const eventLabel = (settings) => {
  const raw = String(settings?.event_year ?? '').trim()
  return `JL'${(/^\d{4}$/.test(raw) ? raw : DEFAULT_EVENT_YEAR).slice(2)}`
}
