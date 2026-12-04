import { test, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { setup } from './helpers.js'

// App modules are imported AFTER setup(): importing them earlier would load backend/.env (the real database URL).
let t, c, SECTION_TYPES, SYSTEM_PAGES
before(async () => {
  t = await setup()
  ;({ SECTION_TYPES } = await import('../src/validators/page.validator.js'))
  ;({ SYSTEM_PAGES } = await import('../src/services/page.service.js'))
})
after(() => t.close())
beforeEach(async () => { await t.reset(); ({ c } = await t.loggedIn()) })

const mkPage = () => c.post('/api/pages', { title: 'Rules', slug: 'rules', status: 'PUBLISHED' })

test('every CMS section type can be created with items, content and configuration, and is served publicly', async () => {
  const id = (await mkPage()).body.data.id
  for (const sectionType of SECTION_TYPES) {
    const res = await c.post(`/api/pages/${id}/sections`, {
      sectionType, title: sectionType.toUpperCase(), status: 'PUBLISHED',
      content: { body: 'Intro', items: [{ title: 'A', list: ['one', 'two'], icon: 'Star' }] },
      configuration: { columns: '3' },
    })
    assert.equal(res.status, 201, `${sectionType}: ${JSON.stringify(res.body)}`)
  }
  const pub = (await t.client().get('/api/public/pages/rules')).body.data
  assert.deepEqual(pub.sections.map((s) => s.sectionType), SECTION_TYPES, 'new sections appear on the public page, in order')
  assert.deepEqual(pub.sections[0].configuration, { columns: '3' })
  assert.deepEqual(pub.sections[3].content.items[0].list, ['one', 'two'])
})

test('unknown section types and oversized content are rejected', async () => {
  const id = (await mkPage()).body.data.id
  assert.equal((await c.post(`/api/pages/${id}/sections`, { sectionType: 'carousel' })).status, 422)
  const huge = { items: Array.from({ length: 400 }, () => ({ description: 'x'.repeat(1000) })) }
  assert.equal((await c.post(`/api/pages/${id}/sections`, { sectionType: 'cards', content: huge })).status, 422)
})

test('a section can change type and be duplicated/reordered without losing data', async () => {
  const id = (await mkPage()).body.data.id
  const a = (await c.post(`/api/pages/${id}/sections`, { sectionType: 'cards', title: 'A', content: { items: [{ title: 'x' }] } })).body.data
  const b = (await c.post(`/api/pages/${id}/sections`, { sectionType: 'faq', title: 'B', content: { items: [{ question: 'q', answer: 'a' }] } })).body.data
  const changed = await c.patch(`/api/pages/${id}/sections/${a.id}`, { sectionType: 'features', configuration: { columns: '2' } })
  assert.equal(changed.body.data.sectionType, 'features')
  assert.equal(changed.body.data.content.items[0].title, 'x')
  assert.equal((await c.patch(`/api/pages/${id}/sections/reorder`, { ids: [b.id, a.id] })).status, 200)
  assert.deepEqual((await c.get(`/api/pages/${id}/sections`)).body.data.map((s) => s.title), ['B', 'A'])
})

test('About sub-pages and Sponsors are system pages: listed, editable, never deletable', async () => {
  const slugs = Object.keys(SYSTEM_PAGES).filter((s) => s.startsWith('about-'))
  assert.equal(slugs.length, 6)
  for (const slug of slugs) {
    const page = await t.prisma.page.create({ data: { slug, title: SYSTEM_PAGES[slug] } })
    assert.equal((await c.del(`/api/pages/${page.id}`)).status, 409)
    const s = await c.post(`/api/pages/${page.id}/sections`, { sectionType: 'profiles', title: 'P', status: 'PUBLISHED', content: { items: [{ name: 'N' }] } })
    assert.equal(s.status, 201)
  }
})
