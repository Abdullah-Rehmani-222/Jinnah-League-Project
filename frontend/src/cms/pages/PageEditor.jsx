import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowUp, Copy, ExternalLink, LayoutList, Pencil, Plus, Save, Trash2, X } from 'lucide-react'
import { api } from '../lib/api'
import { useFetch } from '../lib/hooks'
import { slugify } from '../lib/format'
import { Card, PageHeader } from '../ui/Layout'
import { ErrorState, LoadingBlock, StatusBadge, Badge, EmptyState } from '../ui/Feedback'
import { SelectField, TextAreaField, TextField, Toggle, VisibilityField } from '../ui/Fields'
import { MediaField } from '../ui/MediaPicker'
import Button, { IconButton } from '../ui/Button'
import Modal from '../ui/Modal'
import ConfirmDialog from '../ui/ConfirmDialog'
import { useToast } from '../ui/Toast'
import { SECTION_TYPES, sectionTypeOptions, iconSelectOptions, defaultConfig } from '../../lib/sectionSchema'
import { DEFAULT_SECTIONS } from '../../lib/defaultSections'
import { eventLabel } from '../lib/eventYear'

const typeLabel = (t) => SECTION_TYPES[t]?.label ?? t

/** Public pages that already exist on the site, so "View on website" only appears when it works. */
const publicRoutes = {
  home: '/', about: '/about', legacy: '/legacy', jl26: '/jl26', sponsors: '/sponsors', media: '/media', gallery: '/gallery', contact: '/contact',
  'about-acm-maju': '/about/acm-maju', 'about-maju': '/about/maju', 'about-tenures': '/about/tenures',
  'about-previous-sponsors': '/about/previous-sponsors', 'about-previous-partners': '/about/previous-partners', 'about-previous-speakers': '/about/previous-speakers',
}
const SYSTEM = Object.keys(publicRoutes)

// ---- form <-> stored content ---------------------------------------------------------------------
const isLines = (f) => f.type === 'lines'
const toAsset = (url) => (url ? { id: null, fileUrl: url, mimeType: 'image/*', originalName: String(url).split('/').pop() || 'Selected image' } : null)
/** Stored value -> what the form control edits (arrays of lines become one text per line). */
const toForm = (fields, src = {}) => Object.fromEntries(fields.map((f) => [f.key, isLines(f) ? (Array.isArray(src[f.key]) ? src[f.key].join('\n') : (src[f.key] ?? '')) : (src[f.key] ?? (f.type === 'select' ? (f.options?.[0]?.value ?? '') : ''))]))
const fromForm = (fields, vals) => {
  const out = {}
  for (const f of fields) {
    const v = vals[f.key]
    if (isLines(f)) { const arr = String(v ?? '').split('\n').map((x) => x.trim()).filter(Boolean); if (arr.length) out[f.key] = arr }
    else if (typeof v === 'string') { if (v.trim()) out[f.key] = v.trim() }
    else if (v) out[f.key] = v
  }
  return out
}

function FieldInput({ f, value, onChange, error }) {
  if (f.type === 'textarea' || f.type === 'lines')
    return <TextAreaField label={f.label} hint={f.hint} rows={f.rows ?? (f.type === 'lines' ? 4 : 3)} value={value ?? ''} error={error} onChange={(e) => onChange(e.target.value)} />
  if (f.type === 'select') return <SelectField label={f.label} hint={f.hint} options={f.options} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  if (f.type === 'icon') return <SelectField label={f.label} options={iconSelectOptions} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  if (f.type === 'media')
    return <MediaField label={f.label} hint={f.hint ?? 'Pick a file from the Media Library.'} value={toAsset(value)} onChange={(a) => onChange(a ? a.fileUrl : '', a)} />
  return <TextField label={f.label} hint={f.hint} placeholder={f.placeholder} value={value ?? ''} error={error} onChange={(e) => onChange(e.target.value)} />
}

function ItemsEditor({ spec, items, onChange }) {
  const noun = spec.noun
  const Noun = noun.charAt(0).toUpperCase() + noun.slice(1)
  const blank = toForm(spec.fields)
  const update = (i, k, v) => onChange(items.map((it, idx) => (idx === i ? { ...it, [k]: v } : it)))
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= items.length) return
    const next = [...items]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  return (
    <div className="space-y-3">
      <span className="block text-sm font-medium text-cms-text">{Noun}s ({items.length})</span>
      {items.map((it, i) => (
        <div key={i} className="space-y-3 rounded-lg border border-cms-border bg-cms-input p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-cms-faint">{Noun} {i + 1}</span>
            <div className="flex">
              <IconButton icon={ArrowUp} label={`Move ${noun} ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)} />
              <IconButton icon={ArrowDown} label={`Move ${noun} ${i + 1} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)} />
              <IconButton icon={Copy} label={`Duplicate ${noun} ${i + 1}`} onClick={() => onChange([...items.slice(0, i + 1), { ...it }, ...items.slice(i + 1)])} />
              <IconButton icon={X} label={`Remove ${noun} ${i + 1}`} onClick={() => onChange(items.filter((_, idx) => idx !== i))} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {spec.fields.map((f) => (
              <div key={f.key} className={f.type === 'textarea' || f.type === 'lines' || f.type === 'media' ? 'sm:col-span-2' : ''}>
                <FieldInput f={f} value={it[f.key]} onChange={(v) => update(i, f.key, v)} />
              </div>
            ))}
          </div>
        </div>
      ))}
      <Button size="sm" icon={Plus} onClick={() => onChange([...items, { ...blank }])}>Add {noun}</Button>
    </div>
  )
}

function SectionDialog({ base, section, onClose, onSaved }) {
  const toast = useToast()
  const editing = Boolean(section)
  const initialType = SECTION_TYPES[section?.sectionType] ? section.sectionType : 'text'
  const [type, setType] = useState(initialType)
  const [title, setTitle] = useState(section?.title ?? '')
  const [status, setStatus] = useState(section?.status ?? 'PUBLISHED')
  const [values, setValues] = useState(() => toForm(SECTION_TYPES[initialType].fields, section?.content))
  const [items, setItems] = useState(() => (SECTION_TYPES[initialType].items ? (section?.content?.items ?? []).map((it) => toForm(SECTION_TYPES[initialType].items.fields, it)) : []))
  const [config, setConfig] = useState({ ...defaultConfig(initialType), ...(section?.configuration ?? {}) })
  const [asset, setAsset] = useState(null) // last image picked in the main image field (for its id / alt text)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const spec = SECTION_TYPES[type]

  const changeType = (next) => {
    // Keep what carries over (same keys), start the rest empty.
    const ns = SECTION_TYPES[next]
    const carried = { ...(section?.content ?? {}), ...fromForm(spec.fields, values) }
    setType(next)
    setValues(toForm(ns.fields, carried))
    setItems(ns.items ? items.map((it) => toForm(ns.items.fields, it)) : [])
    setConfig({ ...defaultConfig(next) })
  }

  const submit = async (e) => {
    e.preventDefault()
    const content = fromForm(spec.fields, values)
    if (spec.items) content.items = items.map((it) => fromForm(spec.items.fields, it)).filter((it) => Object.keys(it).length)
    if (!title.trim() && !Object.keys(content).length) return setErrors({ title: 'Add a heading or some content.' })
    if (content.imageUrl) {
      const prev = section?.content ?? {}
      content.mediaAssetId = asset?.id ?? (prev.imageUrl === content.imageUrl ? prev.mediaAssetId : undefined)
      content.altText = asset?.altText ?? (prev.imageUrl === content.imageUrl ? prev.altText : '') ?? ''
      if (content.mediaAssetId === undefined) delete content.mediaAssetId
    }
    setSaving(true)
    setErrors({})
    try {
      const payload = { sectionType: type, title: title.trim(), status, content, configuration: config }
      if (editing) await api.patch(`${base}/sections/${section.id}`, payload)
      else await api.post(`${base}/sections`, payload)
      toast.success(editing ? 'Section updated.' : 'Section added.')
      onSaved()
      onClose()
    } catch (err) {
      setErrors(err.fieldErrors?.() ?? {})
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onOpenChange={(v) => !v && !saving && onClose()}
      size="lg"
      title={editing ? 'Edit section' : 'Add section'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant="primary" type="submit" form="section-form" loading={saving}>{editing ? 'Save changes' : 'Add section'}</Button>
        </>
      }
    >
      <form id="section-form" onSubmit={submit} noValidate className="space-y-4">
        <SelectField label="Section type" hint={spec.description} options={sectionTypeOptions} value={type} error={errors.sectionType} onChange={(e) => changeType(e.target.value)} />
        <TextField label="Heading" value={title} error={errors.title} onChange={(e) => setTitle(e.target.value)} />
        {spec.fields.map((f) => (
          <FieldInput key={f.key} f={f} value={values[f.key]} onChange={(v, a) => { setValues((o) => ({ ...o, [f.key]: v })); if (f.key === 'imageUrl') setAsset(a ?? null) }} />
        ))}
        {spec.items && <ItemsEditor spec={spec.items} items={items} onChange={setItems} />}
        {spec.config?.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {spec.config.map((o) => <FieldInput key={o.key} f={o} value={config[o.key]} onChange={(v) => setConfig((c) => ({ ...c, [o.key]: v }))} />)}
          </div>
        )}
        <VisibilityField status={status} onChange={setStatus} />
      </form>
    </Modal>
  )
}

/**
 * Edits one CMS page and its sections.
 * base: '/pages/:id' for custom pages, or '/legacy' | '/jl26' for the fixed modules.
 */
export function PageEditor({ base, system = false, heading, description, backTo }) {
  const toast = useToast()
  const navigate = useNavigate()
  const { data: page, loading, error, reload } = useFetch(base)
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [dialog, setDialog] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [deletePage, setDeletePage] = useState(false)
  const [local, setLocal] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!page) return
    setForm({ title: page.title, slug: page.slug, description: page.description ?? '', status: page.status, metaTitle: page.metaTitle ?? '', metaDescription: page.metaDescription ?? '' })
    setLocal(null)
  }, [page])

  if (error && !page) return <Card><ErrorState error={error} onRetry={reload} /></Card>
  if (!page || !form) return <LoadingBlock />

  const sections = local ?? page.sections ?? []
  const isSystemSlug = SYSTEM.includes(page.slug)
  const viewPath = publicRoutes[page.slug]
  const set = (patch) => setForm((f) => ({ ...f, ...patch }))
  const defaults = DEFAULT_SECTIONS[page.slug]

  /** Copies the website's built-in sections for this page into the CMS so they can be edited. */
  const loadDefaults = async () => {
    setBusy(true)
    try {
      for (const d of defaults) await api.post(`${base}/sections`, { ...d, status: 'PUBLISHED' })
      toast.success('Built-in sections added. You can now edit, reorder or remove them.')
      reload()
    } catch (err) {
      toast.error(err.message)
      reload()
    } finally {
      setBusy(false)
    }
  }

  const duplicate = async (s) => {
    try {
      await api.post(`${base}/sections`, { sectionType: s.sectionType, title: s.title ? `${s.title} (copy)` : '', content: s.content, configuration: s.configuration, status: 'DRAFT' })
      toast.success('Section duplicated (hidden until you publish it).')
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const saveDetails = async (e) => {
    e.preventDefault()
    setSaving(true)
    setErrors({})
    try {
      const payload = { title: form.title.trim(), description: form.description.trim(), status: form.status, metaTitle: form.metaTitle.trim(), metaDescription: form.metaDescription.trim() }
      if (!system && !isSystemSlug) payload.slug = form.slug
      await api.patch(base, payload)
      toast.success('Page saved.')
      reload()
    } catch (err) {
      setErrors(err.fieldErrors?.() ?? {})
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const move = async (i, dir) => {
    const next = [...sections]
    const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    setLocal(next)
    setBusy(true)
    try {
      await api.patch(`${base}/sections/reorder`, { ids: next.map((s) => s.id) })
    } catch (err) {
      toast.error(err.message)
      setLocal(null)
    } finally {
      setBusy(false)
    }
  }

  const toggle = async (s, on) => {
    try {
      await api.patch(`${base}/sections/${s.id}`, { status: on ? 'PUBLISHED' : 'DRAFT' })
      toast.success(on ? 'Section is now visible.' : 'Section is now hidden.')
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <>
      {backTo && (
        <Link to={backTo} className="mb-3 inline-flex items-center gap-1.5 text-sm text-cms-muted hover:text-cms-text"><ArrowLeft size={15} /> All pages</Link>
      )}
      <PageHeader
        title={heading ?? page.title}
        description={description}
        actions={
          <>
            {viewPath && <Link to={viewPath} target="_blank" className="inline-flex h-9 items-center gap-2 rounded-lg border border-cms-border bg-cms-raised px-4 text-sm font-medium text-cms-text hover:bg-cms-hover">View on website <ExternalLink size={14} /></Link>}
            {!system && !isSystemSlug && <Button variant="danger" icon={Trash2} onClick={() => setDeletePage(true)}>Delete page</Button>}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={saveDetails} noValidate className="space-y-4 lg:col-span-2">
          <Card className="space-y-4 p-5">
            <h2 className="text-sm font-semibold text-cms-text">Page details</h2>
            <TextField label="Title" required value={form.title} error={errors.title} onChange={(e) => set({ title: e.target.value })} />
            <TextAreaField label="Intro" rows={3} value={form.description} error={errors.description} onChange={(e) => set({ description: e.target.value })} />
            <VisibilityField status={form.status} onChange={(status) => set({ status })} label="Published" hint={form.status === 'PUBLISHED' ? 'Visitors can see this page.' : 'Hidden from visitors.'} />
            <details className="group rounded-lg border border-cms-border">
              <summary className="cursor-pointer select-none px-3 py-2.5 text-sm text-cms-muted hover:text-cms-text">Address and search settings</summary>
              <div className="space-y-4 border-t border-cms-border p-3">
                <TextField label="Page address (slug)" value={form.slug} error={errors.slug} disabled={system || isSystemSlug} hint={system || isSystemSlug ? 'The address of this page is fixed.' : 'Lowercase letters, numbers and hyphens.'} onChange={(e) => set({ slug: slugify(e.target.value) })} />
                <TextField label="Search title" value={form.metaTitle} error={errors.metaTitle} onChange={(e) => set({ metaTitle: e.target.value })} />
                <TextAreaField label="Search description" rows={3} value={form.metaDescription} error={errors.metaDescription} onChange={(e) => set({ metaDescription: e.target.value })} />
              </div>
            </details>
            <Button variant="primary" type="submit" icon={Save} loading={saving} className="w-full">Save page</Button>
          </Card>
        </form>

        <section className="lg:col-span-3" aria-labelledby="sections-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="sections-heading" className="text-sm font-medium text-cms-muted">Sections ({sections.length})</h2>
            <Button variant="primary" size="sm" icon={Plus} onClick={() => setDialog({})}>Add section</Button>
          </div>
          {sections.length === 0 && defaults && (
            <Card className="mb-3 flex flex-wrap items-center justify-between gap-3 p-4">
              <p className="min-w-0 flex-1 text-sm text-cms-muted">This page currently shows built-in sections on the website. Load them here to edit them (and make sure the page is Published). If you add your own sections first, those replace the built-in ones.</p>
              <Button size="sm" loading={busy} onClick={loadDefaults}>Load built-in sections</Button>
            </Card>
          )}
          <Card>
            {sections.length === 0 ? (
              <EmptyState icon={LayoutList} title="No sections yet" description="Sections are the building blocks of this page: text, cards, numbers, images and more." action={<Button variant="primary" icon={Plus} onClick={() => setDialog({})}>Add section</Button>} />
            ) : (
              <ul className="divide-y divide-cms-border">
                {sections.map((s, i) => (
                  <li key={s.id} className="flex items-center gap-3 px-3 py-3 sm:px-4">
                    <div className="flex shrink-0 flex-col">
                      <IconButton icon={ArrowUp} label="Move section up" disabled={busy || i === 0} onClick={() => move(i, -1)} className="h-6 w-6" />
                      <IconButton icon={ArrowDown} label="Move section down" disabled={busy || i === sections.length - 1} onClick={() => move(i, 1)} className="h-6 w-6" />
                    </div>
                    <button onClick={() => setDialog({ section: s })} className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cms-accent/60">
                      <span className="block truncate text-sm font-medium text-cms-text">{s.title || 'Untitled section'}</span>
                      <span className="mt-1 flex items-center gap-2"><Badge tone="blue">{typeLabel(s.sectionType)}</Badge><StatusBadge status={s.status} /></span>
                    </button>
                    <Toggle checked={s.status === 'PUBLISHED'} onChange={(v) => toggle(s, v)} label={`Show ${s.title || 'section'} on website`} />
                    <div className="flex shrink-0">
                      <IconButton icon={Pencil} label="Edit section" onClick={() => setDialog({ section: s })} />
                      <IconButton icon={Copy} label="Duplicate section" onClick={() => duplicate(s)} />
                      <IconButton icon={Trash2} variant="danger" label="Delete section" onClick={() => setToDelete(s)} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>
      </div>

      {dialog && <SectionDialog base={base} section={dialog.section} onClose={() => setDialog(null)} onSaved={reload} />}
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(v) => !v && setToDelete(null)}
        title="Delete this section?"
        description={toDelete ? `“${toDelete.title || 'Untitled section'}” will be removed from the page.` : ''}
        onConfirm={async () => {
          try { await api.del(`${base}/sections/${toDelete.id}`); toast.success('Section deleted.'); reload() } catch (err) { toast.error(err.message); throw err }
        }}
      />
      <ConfirmDialog
        open={deletePage}
        onOpenChange={setDeletePage}
        title="Delete this page?"
        description="The page and all of its sections will be permanently removed."
        onConfirm={async () => {
          try { await api.del(base); toast.success('Page deleted.'); navigate(backTo ?? '/admin/pages') } catch (err) { toast.error(err.message); throw err }
        }}
      />
    </>
  )
}

export const LegacyEditor = () => (
  <PageEditor base="/legacy" system heading="Legacy" description="Manage the JL’24 — National Expansion section." />
)
export function JL26Editor() {
  const { data: settings } = useFetch('/settings')
  return <PageEditor base="/jl26" system heading={eventLabel(settings).replace("'", '’')} description="Manage the Competitions & Events section." />
}
export function CustomPageEditor() {
  const { id } = useParams()
  return <PageEditor key={id} base={`/pages/${id}`} backTo="/admin/pages" />
}
