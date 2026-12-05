import { motion } from 'framer-motion'
import { User, Star, ChevronDown } from 'lucide-react'
import SectionHeading from './SectionHeading'
import SectionDivider from './SectionDivider'
import SmartLink from './SmartLink'
import { SECTION_ICONS } from './sectionIcons'
import { fileUrl } from '../lib/publicApi'

const container = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }
const item = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45 } } }
const inView = { variants: container, initial: 'hidden', whileInView: 'visible', viewport: { once: true } }

// Static class maps (Tailwind needs to see full class names).
const GRID = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
  6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
}
const STAT_GRID = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-2 md:grid-cols-3', 4: 'grid-cols-2 md:grid-cols-4', 5: 'grid-cols-2 md:grid-cols-5', 6: 'grid-cols-2 md:grid-cols-6' }
const grid = (map, n, fallback) => map[Number(n)] ?? map[fallback]

const TONE_BADGE = {
  purple: 'bg-jl-purple/20 text-purple-200 border-jl-purple/40',
  gold: 'bg-amber-400/20 text-amber-300 border-amber-400/40',
  silver: 'bg-gray-300/15 text-gray-200 border-gray-300/30',
  bronze: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  cyan: 'bg-cyan-400/15 text-cyan-300 border-cyan-400/30',
}
const TONE_BORDER = {
  purple: 'border-jl-purple/40',
  gold: 'border-amber-400/40',
  silver: 'border-gray-300/30',
  bronze: 'border-orange-500/40',
  cyan: 'border-cyan-400/40',
}
const TONE_CHIP = {
  purple: 'from-purple-400 to-pink-400',
  gold: 'from-yellow-300 to-amber-500',
  silver: 'from-gray-200 to-gray-400',
  bronze: 'from-orange-300 to-orange-500',
  cyan: 'from-cyan-300 to-sky-500',
}
const cardBox = 'rounded-lg border border-jl-card-border bg-jl-card transition-all duration-300 hover:border-jl-purple/40'

const lines = (v) => (Array.isArray(v) ? v : typeof v === 'string' ? v.split('\n') : []).map((s) => String(s).trim()).filter(Boolean)
const Icon = ({ name, size = 28, className = '' }) => {
  const C = SECTION_ICONS[name]
  return C ? <C size={size} strokeWidth={1.5} className={className} aria-hidden="true" /> : null
}

function Body({ text, className = '' }) {
  if (!text) return null
  return (
    <div className={`space-y-4 text-sm leading-relaxed text-gray-300 ${className}`}>
      {String(text).split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
    </div>
  )
}

function Buttons({ c, className = 'mt-8 flex flex-wrap justify-center gap-4' }) {
  const hasMain = c.buttonUrl && c.buttonText
  const hasSecond = c.secondaryButtonUrl && c.secondaryButtonText
  if (!hasMain && !hasSecond) return null
  return (
    <div className={className}>
      {hasMain && <SmartLink href={c.buttonUrl} className="btn-primary">{c.buttonText}</SmartLink>}
      {hasSecond && <SmartLink href={c.secondaryButtonUrl} className="btn-outline">{c.secondaryButtonText}</SmartLink>}
    </div>
  )
}

function Photo({ url, name, className }) {
  return url ? <img src={fileUrl(url)} alt={name || ''} loading="lazy" className={className} /> : null
}

function Section({ section }) {
  const { sectionType: type, title } = section
  const c = section.content ?? {}
  const cfg = section.configuration ?? {}
  const items = Array.isArray(c.items) ? c.items : []
  const wide = ['cards', 'stats', 'tiers', 'profiles', 'people', 'gallery', 'logos', 'features', 'edition'].includes(type)
  const width = wide ? 'max-w-6xl' : 'max-w-4xl'
  const left = cfg.align === 'left'

  return (
    <section className="py-20">
      <div className={`${width} mx-auto px-4 sm:px-6 lg:px-8`}>
        {title && type !== 'edition' && <SectionHeading>{title}</SectionHeading>}

        {type === 'text' && (
          cfg.layout === 'two-column' ? (
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              {(() => {
                const paras = String(c.body ?? '').split(/\n{2,}/).filter(Boolean)
                const half = Math.ceil(paras.length / 2)
                return [paras.slice(0, half), paras.slice(half)].map((col, i) => (
                  <div key={i} className={`space-y-4 text-sm leading-relaxed ${i ? 'text-gray-400' : 'text-gray-300'}`}>{col.map((p, j) => <p key={j}>{p}</p>)}</div>
                ))
              })()}
            </div>
          ) : (
            <div className={`mt-8 ${cfg.layout === 'left' ? 'text-left' : 'text-center'}`}><Body text={c.body} /></div>
          )
        )}

        {type === 'cards' && (
          <>
            <Body text={c.body} className="mt-6 text-center" />
            <motion.div {...inView} className={`mt-10 grid gap-5 ${grid(GRID, cfg.columns, 3)}`}>
              {items.map((it, i) => (
                <motion.div key={i} variants={item} className={`${cardBox} p-6 ${left ? 'text-left' : ''}`}>
                  {it.icon && <Icon name={it.icon} size={24} className={`mb-3 text-jl-purple ${left ? '' : 'mx-auto'}`} />}
                  {it.badge && <p className="mb-1 font-display text-2xl text-jl-purple">{it.badge}</p>}
                  <h3 className="mb-2 font-heading text-sm font-bold uppercase tracking-widest text-white">{it.title}</h3>
                  <p className="text-xs leading-relaxed text-gray-400">{it.description}</p>
                  {it.linkUrl && it.linkText && <SmartLink href={it.linkUrl} className="mt-3 inline-block font-heading text-[11px] uppercase tracking-widest text-jl-purple transition-colors hover:text-jl-pink">{it.linkText} →</SmartLink>}
                </motion.div>
              ))}
            </motion.div>
          </>
        )}

        {type === 'features' && (
          <>
            <Body text={c.body} className="mt-6 text-center" />
            <motion.div {...inView} className={`mt-12 grid gap-8 ${grid(GRID, cfg.columns, 3)}`}>
              {items.map((it, i) => (
                <motion.div key={i} variants={item} className="group text-center">
                  {it.icon && <div className="mb-4 flex justify-center"><Icon name={it.icon} size={36} className="text-jl-purple transition-colors duration-300 group-hover:text-jl-pink" /></div>}
                  <h3 className="mb-3 font-heading text-sm font-bold uppercase tracking-widest text-white">{it.title}</h3>
                  <p className="text-sm leading-relaxed text-gray-400">{it.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </>
        )}

        {type === 'stats' && (
          <>
            <Body text={c.body} className="mt-6 text-center" />
            <motion.dl {...inView} className={`mt-10 grid gap-6 ${grid(STAT_GRID, cfg.columns, 4)}`}>
              {items.map((it, i) => (
                <motion.div key={i} variants={item} className="text-center">
                  {it.icon && <div className="mb-3 flex justify-center"><Icon name={it.icon} size={36} className="text-jl-purple" /></div>}
                  <dd className="font-heading text-2xl font-bold text-white md:text-3xl">{it.value}</dd>
                  <dt className="mt-1 font-heading text-xs uppercase tracking-widest text-gray-400">{it.label}</dt>
                </motion.div>
              ))}
            </motion.dl>
          </>
        )}

        {type === 'timeline' && (
          <>
            <Body text={c.body} className="mt-6 text-center" />
            <ol className="mt-10 space-y-6 border-l border-jl-purple/30 pl-6">
              {items.map((it, i) => (
                <li key={i} className="relative">
                  <span aria-hidden="true" className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full bg-jl-pink" />
                  {it.year && <p className="font-heading text-xs tracking-widest text-jl-purple">{it.year}</p>}
                  <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">{it.title}</h3>
                  <p className="mt-1 text-sm text-gray-400">{it.description}</p>
                </li>
              ))}
            </ol>
          </>
        )}

        {type === 'image' && c.imageUrl && (
          <figure className="mt-8">
            <img src={fileUrl(c.imageUrl)} alt={c.altText || ''} loading="lazy" className="mx-auto max-h-[32rem] w-full rounded-lg border border-jl-card-border object-cover" />
            {c.body && <figcaption className="mt-3 text-center text-xs text-gray-400">{c.body}</figcaption>}
          </figure>
        )}

        {type === 'imageText' && (
          <div className={`mt-10 grid items-center gap-8 md:grid-cols-2 ${cfg.imagePosition === 'right' ? '[&>:first-child]:md:order-2' : ''}`}>
            {c.imageUrl ? <img src={fileUrl(c.imageUrl)} alt={c.altText || title || ''} loading="lazy" className="w-full rounded-lg border border-jl-card-border object-cover" /> : <div />}
            <div><Body text={c.body} /><Buttons c={c} className="mt-6 flex flex-wrap gap-4" /></div>
          </div>
        )}

        {['cards', 'checklists', 'tiers', 'profiles'].includes(type) && <Buttons c={c} className="mt-10 flex flex-wrap justify-center gap-4" />}

        {type === 'cta' && (
          <div className="mt-6 text-center">
            <Body text={c.body} />
            <Buttons c={c} />
          </div>
        )}

        {type === 'checklists' && (
          <>
            <Body text={c.body} className="mt-6 text-center" />
            <motion.div {...inView} className={`mx-auto mt-10 grid max-w-5xl gap-5 ${grid(GRID, cfg.columns, 2)}`}>
              {items.map((it, i) => (
                <motion.div key={i} variants={item} className={`${cardBox} p-6`}>
                  <h3 className="mb-3 font-display text-lg gradient-text-pink">{it.title}</h3>
                  <ul className="space-y-1.5">
                    {lines(it.list).map((li) => (
                      <li key={li} className="flex items-center gap-2 text-xs text-gray-300">
                        <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-jl-pink" />{li}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </motion.div>
          </>
        )}

        {type === 'tiers' && (
          <>
            <Body text={c.body} className="mt-4 text-center text-gray-400" />
            <motion.div {...inView} className={`mt-10 grid gap-5 ${grid(GRID, cfg.columns, 3)}`}>
              {items.map((it, i) => {
                const tone = TONE_BORDER[it.tone] ? it.tone : 'purple'
                return (
                  <motion.div key={i} variants={item} className={`rounded-lg border bg-jl-card p-6 ${TONE_BORDER[tone]}`}>
                    <span className={`inline-block rounded bg-gradient-to-r px-3 py-1 font-heading text-xs font-bold uppercase tracking-widest text-jl-darker ${TONE_CHIP[tone]}`}>{it.name}</span>
                    {it.price && <p className="mt-4 border-y border-jl-card-border py-2 font-heading text-[11px] uppercase tracking-widest text-white">{it.price} →</p>}
                    <ul className="mt-4 space-y-2">
                      {lines(it.list).map((p) => (
                        <li key={p} className="flex items-start gap-2 text-xs text-gray-300"><Star size={10} className="mt-1 shrink-0 text-jl-pink" aria-hidden="true" />{p}</li>
                      ))}
                    </ul>
                  </motion.div>
                )
              })}
            </motion.div>
          </>
        )}

        {type === 'profiles' && (
          <>
            <Body text={c.body} className="mt-4 text-center text-gray-400" />
            <motion.div {...inView} className={`mt-10 grid gap-5 ${grid(GRID, cfg.columns, 3)}`}>
              {items.map((it, i) => (
                <motion.div key={i} variants={item} className={`${cardBox} flex flex-col p-5`}>
                  {it.badge && <span className={`self-start rounded border px-2.5 py-0.5 font-heading text-[10px] font-bold uppercase tracking-widest ${TONE_BADGE[it.tone] ?? TONE_BADGE.purple}`}>{it.badge}</span>}
                  {it.imageUrl && (
                    <div className="my-4 flex h-14 items-center justify-center rounded border border-jl-card-border bg-jl-purple/10">
                      <Photo url={it.imageUrl} name={it.name} className="max-h-10 max-w-[70%] rounded-sm bg-white object-contain p-0.5" />
                    </div>
                  )}
                  <h3 className="mt-3 font-heading text-sm font-bold uppercase text-white">{it.name}</h3>
                  {it.subtitle && <p className="mt-0.5 text-[11px] uppercase tracking-wider text-jl-purple">{it.subtitle}</p>}
                  {lines(it.tags).length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{lines(it.tags).map((t) => <span key={t} className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-gray-300">{t}</span>)}</div>}
                  <p className="mt-2 text-xs leading-relaxed text-gray-400">{it.description}</p>
                  {it.linkUrl && <SmartLink href={it.linkUrl} className="mt-3 inline-block font-heading text-[11px] uppercase tracking-widest text-jl-purple transition-colors hover:text-jl-pink">{it.linkText || 'VIEW PROFILE'} →</SmartLink>}
                </motion.div>
              ))}
            </motion.div>
          </>
        )}

        {type === 'people' && (() => {
          const groups = []
          for (const p of items) {
            const key = p.group || ''
            let g = groups.find((x) => x.key === key)
            if (!g) groups.push((g = { key, people: [] }))
            g.people.push(p)
          }
          return (
            <>
              <Body text={c.body} className="mt-4 text-center text-gray-400" />
              {groups.map((g) => (
                <div key={g.key} className="mt-10">
                  {g.key && <h3 className="mb-5 text-center font-display text-xl gradient-text-pink">{g.key}</h3>}
                  <motion.div {...inView} className={`grid justify-center gap-3 ${grid(GRID, cfg.columns, 4)}`}>
                    {g.people.map((p, i) => (
                      <motion.div key={i} variants={item} className="flex items-center gap-3 rounded-lg border border-jl-card-border bg-jl-card px-4 py-3 transition-colors hover:border-jl-purple/40">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-jl-purple/30 bg-jl-purple/15" aria-hidden={!p.imageUrl}>
                          {p.imageUrl ? <Photo url={p.imageUrl} name={p.name} className="h-full w-full object-cover" /> : <User size={16} className="text-jl-purple" />}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-heading text-xs font-semibold uppercase tracking-wider text-white">{p.name}</p>
                          <p className="truncate text-[11px] text-gray-400">{p.role}</p>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              ))}
            </>
          )
        })()}

        {type === 'edition' && (
          <div className="rounded-lg border border-jl-card-border bg-jl-card p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                {title && <h2 className="font-display text-3xl gradient-text-pink md:text-4xl">{title}</h2>}
                {c.subtitle && <p className="mt-1 text-sm uppercase tracking-wider text-gray-400">{c.subtitle}</p>}
                {c.badge && <span className="mt-2 inline-block rounded border border-jl-pink/40 bg-jl-pink/15 px-2.5 py-0.5 font-heading text-[10px] font-bold uppercase tracking-widest text-pink-200">{c.badge}</span>}
              </div>
              {c.buttonUrl && c.buttonText && <SmartLink href={c.buttonUrl} className="btn-outline text-xs">{c.buttonText}</SmartLink>}
            </div>
            {items.length > 0 && (
              <div className={`mt-6 grid gap-3 ${grid(STAT_GRID, Math.min(items.length, 4), 4)}`}>
                {items.map((it, i) => (
                  <div key={i} className="rounded-lg border border-jl-card-border bg-black/20 p-3 text-center">
                    {it.icon && <Icon name={it.icon} size={18} className="mx-auto mb-1 text-jl-purple" />}
                    <p className="font-heading text-sm font-bold text-white">{it.value}</p>
                    <p className="text-[10px] uppercase tracking-wider text-gray-400">{it.label}</p>
                  </div>
                ))}
              </div>
            )}
            <Body text={c.body} className="mt-5" />
            {lines(c.tags).length > 0 && (
              <>
                <p className="mt-5 font-heading text-[11px] uppercase tracking-widest text-jl-pink">Key competitions</p>
                <div className="mt-2 flex flex-wrap gap-2">{lines(c.tags).map((t) => <span key={t} className="rounded border border-jl-purple/30 bg-jl-purple/10 px-2.5 py-0.5 text-[11px] text-purple-200">{t}</span>)}</div>
              </>
            )}
            {lines(c.highlights).length > 0 && (
              <>
                <p className="mt-5 font-heading text-[11px] uppercase tracking-widest text-jl-pink">Highlights</p>
                <ul className="mt-2 space-y-1.5">{lines(c.highlights).map((h) => <li key={h} className="flex items-start gap-2 text-sm text-gray-400"><Star size={12} className="mt-1 shrink-0 text-jl-pink" aria-hidden="true" />{h}</li>)}</ul>
              </>
            )}
          </div>
        )}

        {type === 'faq' && (
          <>
            <Body text={c.body} className="mt-4 text-center text-gray-400" />
            <div className="mx-auto mt-10 max-w-3xl space-y-3">
              {items.map((it, i) => (
                <details key={i} className="group rounded-lg border border-jl-card-border bg-jl-card transition-colors hover:border-jl-purple/40">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-heading text-xs font-bold uppercase tracking-wider text-white [&::-webkit-details-marker]:hidden">
                    {it.question}
                    <ChevronDown size={16} className="shrink-0 text-gray-400 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="px-5 pb-4 text-sm leading-relaxed text-gray-400">{it.answer}</p>
                </details>
              ))}
            </div>
          </>
        )}

        {type === 'gallery' && (
          <>
            <Body text={c.body} className="mt-4 text-center text-gray-400" />
            <motion.div {...inView} className={`mt-10 grid gap-4 ${grid(GRID, cfg.columns, 4)}`}>
              {items.filter((it) => it.imageUrl).map((it, i) => (
                <motion.figure key={i} variants={item}>
                  <img src={fileUrl(it.imageUrl)} alt={it.caption || ''} loading="lazy" className="aspect-square w-full rounded-lg border border-jl-card-border object-cover" />
                  {it.caption && <figcaption className="mt-2 text-center text-xs text-gray-400">{it.caption}</figcaption>}
                </motion.figure>
              ))}
            </motion.div>
          </>
        )}

        {type === 'logos' && (() => {
          const logos = items.filter((it) => it.imageUrl)
          const logoBox = 'flex h-24 w-36 shrink-0 items-center justify-center rounded-lg border border-jl-card-border bg-jl-card p-3 transition-colors duration-300 hover:border-jl-purple/40 sm:w-40'
          const logoImg = (it, hidden) => <img src={fileUrl(it.imageUrl)} alt={hidden ? '' : it.name || ''} loading="lazy" className="max-h-full max-w-full object-contain" />
          const logoCell = (it, key, hidden = false) => (it.linkUrl
            ? <SmartLink key={key} href={it.linkUrl} className={logoBox} aria-label={hidden ? undefined : it.name} tabIndex={hidden ? -1 : undefined}>{logoImg(it, hidden)}</SmartLink>
            : <div key={key} className={logoBox}>{logoImg(it, hidden)}</div>)

          // Animated strip: logos scroll continuously right to left. A set is repeated until it is wider than any screen,
          // then rendered twice so the loop is seamless. Speed stays constant however many logos there are.
          if (cfg.animate !== 'off') {
            if (!logos.length) return null
            const set = Array.from({ length: Math.ceil(14 / logos.length) }, () => logos).flat()
            const secondsPerLogo = { slow: 5, normal: 3.5, fast: 2.2 }[cfg.speed] ?? 3.5
            return (
              <>
                <Body text={c.body} className="mt-4 text-center text-gray-400" />
                <div className="jl-marquee mt-10 w-full" role="group" aria-label={title || 'Logos'}>
                  <div className="jl-marquee-track" style={{ '--jl-marquee-duration': `${Math.max(20, set.length * secondsPerLogo)}s` }}>
                    <div className="jl-marquee-set">{set.map((it, i) => logoCell(it, i))}</div>
                    <div className="jl-marquee-set" aria-hidden="true">{set.map((it, i) => logoCell(it, i, true))}</div>
                  </div>
                </div>
              </>
            )
          }

          return (
            <>
              <Body text={c.body} className="mt-4 text-center text-gray-400" />
              <motion.div {...inView} className={`mt-10 grid gap-4 ${grid(GRID, cfg.columns, 6)}`}>
                {logos.map((it, i) => {
                  const img = <img src={fileUrl(it.imageUrl)} alt={it.name || ''} loading="lazy" className="max-h-full max-w-full object-contain" />
                  const box = 'flex aspect-video items-center justify-center rounded-lg border border-jl-card-border bg-jl-card p-3 transition-colors duration-300 hover:border-jl-purple/40'
                  return (
                    <motion.div key={i} variants={item}>
                      {it.linkUrl ? <SmartLink href={it.linkUrl} className={box} aria-label={it.name}>{img}</SmartLink> : <div className={box}>{img}</div>}
                    </motion.div>
                  )
                })}
              </motion.div>
            </>
          )
        })()}
      </div>
    </section>
  )
}

/** Renders the published sections of a CMS page, each separated by the site's divider. */
export default function CmsSections({ sections = [], leadingDivider = false }) {
  if (!sections.length) return null
  return (
    <>
      {leadingDivider && <SectionDivider />}
      {sections.map((s, i) => (
        <div key={s.id ?? i}>
          {i > 0 && <SectionDivider />}
          <Section section={s} />
        </div>
      ))}
    </>
  )
}
