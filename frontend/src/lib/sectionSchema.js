/**
 * Registry of every CMS section type.
 *
 * Pure data (no React) so it can be shared by the CMS editor (which builds its form from it) and the public
 * renderer (components/CmsSections.jsx). Adding a type = one entry here + one renderer branch.
 *
 * Stored shape (page_sections row):
 *   sectionType   string key of this registry
 *   title         the section heading
 *   content       { ...fields, items: [{...itemFields}] }
 *   configuration { ...options }   (layout choices such as number of columns)
 *
 * Field types: text | textarea | lines (one entry per line, stored as an array) | select | icon | media
 * Existing types (text, cards, stats, timeline, image, cta) keep their original content keys, so sections
 * saved before this registry existed render and edit exactly as before.
 */

export const ICON_NAMES = [
  'Users', 'Target', 'Eye', 'Compass', 'Award', 'Trophy', 'Star', 'Code', 'Gamepad2', 'Cpu', 'Rocket',
  'Lightbulb', 'Handshake', 'Globe', 'Calendar', 'MapPin', 'Zap', 'TrendingUp', 'Mic', 'Shield', 'Palette',
  'BrainCircuit', 'GraduationCap', 'Briefcase', 'BookOpen', 'Monitor', 'FlaskConical', 'Mail', 'Phone',
  'Heart', 'Megaphone', 'Network', 'BadgeCheck', 'Layers', 'Sparkles', 'Clock',
]
const iconOptions = [{ value: '', label: 'No icon' }, ...ICON_NAMES.map((n) => ({ value: n, label: n }))]

const columns = (def, opts = [1, 2, 3, 4]) => ({ key: 'columns', label: 'Columns on desktop', type: 'select', default: String(def), options: opts.map((n) => ({ value: String(n), label: String(n) })) })
const align = { key: 'align', label: 'Text alignment', type: 'select', default: 'center', options: [{ value: 'center', label: 'Centered' }, { value: 'left', label: 'Left' }] }
const bodyField = (label = 'Intro text') => ({ key: 'body', label, type: 'textarea', rows: 3 })
const linkFields = (prefix = '', label = 'Button') => [
  { key: `${prefix}buttonText`, label: `${label} label`, type: 'text' },
  { key: `${prefix}buttonUrl`, label: `${label} link`, type: 'text', placeholder: '#/contact or https://…' },
]

export const TIER_TONES = [
  { value: 'purple', label: 'Purple' },
  { value: 'gold', label: 'Gold' },
  { value: 'silver', label: 'Silver' },
  { value: 'bronze', label: 'Bronze' },
  { value: 'cyan', label: 'Cyan / Platinum' },
]

export const SECTION_TYPES = {
  text: {
    label: 'Text',
    description: 'A heading with one or more paragraphs.',
    fields: [{ key: 'body', label: 'Text', type: 'textarea', rows: 7, hint: 'Leave a blank line between paragraphs.' }],
    config: [
      { key: 'layout', label: 'Layout', type: 'select', default: 'center', options: [{ value: 'center', label: 'Centered' }, { value: 'left', label: 'Left aligned' }, { value: 'two-column', label: 'Two columns' }] },
    ],
    footer: false,
  },
  cards: {
    label: 'Cards',
    description: 'A grid of cards: title, text, optional icon, badge and link.',
    fields: [bodyField(), ...linkFields('', 'Button under the cards')],
    items: {
      noun: 'card',
      fields: [
        { key: 'icon', label: 'Icon', type: 'icon' },
        { key: 'badge', label: 'Small label above the title', type: 'text', placeholder: "e.g. JL'22" },
        { key: 'title', label: 'Title', type: 'text' },
        { key: 'description', label: 'Description', type: 'textarea', rows: 2 },
        { key: 'linkText', label: 'Link label', type: 'text' },
        { key: 'linkUrl', label: 'Link address', type: 'text' },
      ],
    },
    config: [columns(3), align],
  },
  features: {
    label: 'Icon features',
    description: 'Icon, heading and text without a card box (e.g. “Why we exist”).',
    fields: [bodyField()],
    items: {
      noun: 'feature',
      fields: [
        { key: 'icon', label: 'Icon', type: 'icon' },
        { key: 'title', label: 'Title', type: 'text' },
        { key: 'description', label: 'Description', type: 'textarea', rows: 2 },
      ],
    },
    config: [columns(3)],
  },
  stats: {
    label: 'Numbers / growth',
    description: 'Big numbers with labels: statistics, impact, growth figures.',
    fields: [bodyField()],
    items: {
      noun: 'number',
      fields: [
        { key: 'icon', label: 'Icon (optional)', type: 'icon' },
        { key: 'value', label: 'Number', type: 'text', placeholder: 'e.g. 1800+ or 6.25X' },
        { key: 'label', label: 'Label', type: 'text' },
      ],
    },
    config: [columns(4)],
  },
  timeline: {
    label: 'Timeline',
    description: 'A vertical list of milestones.',
    fields: [bodyField()],
    items: {
      noun: 'milestone',
      fields: [
        { key: 'year', label: 'Year', type: 'text' },
        { key: 'title', label: 'Title', type: 'text' },
        { key: 'description', label: 'Description', type: 'textarea', rows: 2 },
      ],
    },
  },
  image: {
    label: 'Image',
    description: 'One wide image with an optional caption.',
    fields: [{ key: 'imageUrl', label: 'Image', type: 'media' }, { key: 'body', label: 'Caption', type: 'textarea', rows: 2 }],
  },
  imageText: {
    label: 'Image + text',
    description: 'An image next to a heading, text and optional button.',
    fields: [{ key: 'imageUrl', label: 'Image', type: 'media' }, { key: 'body', label: 'Text', type: 'textarea', rows: 6 }, ...linkFields()],
    config: [{ key: 'imagePosition', label: 'Image position', type: 'select', default: 'left', options: [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }] }],
  },
  cta: {
    label: 'Call to action',
    description: 'A closing heading with one or two buttons.',
    fields: [bodyField('Message'), ...linkFields('', 'Main button'), ...linkFields('secondary', 'Second button')],
  },
  checklists: {
    label: 'Lists in cards',
    description: 'Cards that each hold a title and a bullet list (faculties, activations, perks).',
    fields: [bodyField(), ...linkFields('', 'Button under the cards')],
    items: {
      noun: 'card',
      fields: [
        { key: 'title', label: 'Card title', type: 'text' },
        { key: 'list', label: 'List entries', type: 'lines', hint: 'One entry per line.' },
      ],
    },
    config: [columns(2, [1, 2, 3])],
  },
  tiers: {
    label: 'Tiers / packages',
    description: 'Coloured tier cards with a perk checklist (sponsorship tiers).',
    fields: [bodyField('Note under the heading'), ...linkFields('', 'Button under the cards')],
    items: {
      noun: 'tier',
      fields: [
        { key: 'name', label: 'Tier name', type: 'text' },
        { key: 'tone', label: 'Colour', type: 'select', options: TIER_TONES },
        { key: 'price', label: 'Price / call to action text', type: 'text', placeholder: 'e.g. Contact for pricing' },
        { key: 'list', label: 'Perks', type: 'lines', hint: 'One perk per line.' },
      ],
    },
    config: [columns(3, [2, 3, 4])],
  },
  profiles: {
    label: 'Profile cards',
    description: 'Sponsors, partners or speakers: badge, logo/photo, name, text and a link.',
    fields: [bodyField('Sub-heading'), ...linkFields('', 'Button under the cards')],
    items: {
      noun: 'profile',
      fields: [
        { key: 'badge', label: 'Badge (e.g. GOLD SPONSOR)', type: 'text' },
        { key: 'tone', label: 'Badge colour', type: 'select', options: TIER_TONES },
        { key: 'imageUrl', label: 'Logo or photo', type: 'media' },
        { key: 'name', label: 'Name', type: 'text' },
        { key: 'subtitle', label: 'Field / role', type: 'text' },
        { key: 'description', label: 'Description', type: 'textarea', rows: 3 },
        { key: 'tags', label: 'Tags', type: 'lines', hint: 'One tag per line (optional).' },
        { key: 'linkText', label: 'Link label', type: 'text', placeholder: 'VIEW PROFILE' },
        { key: 'linkUrl', label: 'Link address', type: 'text' },
      ],
    },
    config: [columns(3, [2, 3, 4])],
  },
  people: {
    label: 'People / team',
    description: 'Team members grouped under headings such as “Executive Council”.',
    fields: [bodyField()],
    items: {
      noun: 'person',
      fields: [
        { key: 'group', label: 'Group heading', type: 'text', placeholder: 'e.g. EXECUTIVE COUNCIL', hint: 'People with the same group heading are shown together.' },
        { key: 'name', label: 'Name', type: 'text' },
        { key: 'role', label: 'Role', type: 'text' },
        { key: 'imageUrl', label: 'Photo (optional)', type: 'media' },
      ],
    },
    config: [columns(4, [2, 3, 4])],
  },
  edition: {
    label: 'Edition / event block',
    description: 'One festival edition: heading, summary figures, competitions and highlights.',
    fields: [
      { key: 'subtitle', label: 'Sub-heading', type: 'text', placeholder: 'e.g. Inaugural year' },
      { key: 'badge', label: 'Badge', type: 'text', placeholder: 'e.g. Upcoming' },
      bodyField('Summary'),
      { key: 'tags', label: 'Competitions / tags', type: 'lines', hint: 'One per line.' },
      { key: 'highlights', label: 'Highlights', type: 'lines', hint: 'One per line.' },
      ...linkFields(),
    ],
    items: {
      noun: 'figure',
      fields: [
        { key: 'icon', label: 'Icon', type: 'icon' },
        { key: 'value', label: 'Value', type: 'text' },
        { key: 'label', label: 'Label', type: 'text' },
      ],
    },
  },
  faq: {
    label: 'FAQ',
    description: 'Questions that open to show the answer.',
    fields: [bodyField()],
    items: {
      noun: 'question',
      fields: [
        { key: 'question', label: 'Question', type: 'text' },
        { key: 'answer', label: 'Answer', type: 'textarea', rows: 3 },
      ],
    },
  },
  gallery: {
    label: 'Image grid',
    description: 'A grid of images with optional captions.',
    fields: [bodyField()],
    items: {
      noun: 'image',
      fields: [
        { key: 'imageUrl', label: 'Image', type: 'media' },
        { key: 'caption', label: 'Caption', type: 'text' },
      ],
    },
    config: [columns(4, [2, 3, 4])],
  },
  logos: {
    label: 'Logo strip',
    description: 'Partner or sponsor logos that scroll continuously from right to left (or show as a static grid).',
    fields: [bodyField()],
    items: {
      noun: 'logo',
      fields: [
        { key: 'imageUrl', label: 'Logo', type: 'media' },
        { key: 'name', label: 'Name', type: 'text' },
        { key: 'linkUrl', label: 'Link address (optional)', type: 'text' },
      ],
    },
    config: [
      { key: 'animate', label: 'Animation', type: 'select', default: 'on', options: [{ value: 'on', label: 'On: scroll right to left' }, { value: 'off', label: 'Off: static grid' }] },
      { key: 'speed', label: 'Scroll speed', type: 'select', default: 'normal', options: [{ value: 'slow', label: 'Slow' }, { value: 'normal', label: 'Normal' }, { value: 'fast', label: 'Fast' }] },
      { ...columns(6, [3, 4, 5, 6]), label: 'Columns (static grid only)' },
    ],
  },
}

export const SECTION_TYPE_KEYS = Object.keys(SECTION_TYPES)
export const sectionTypeOptions = SECTION_TYPE_KEYS.map((value) => ({ value, label: SECTION_TYPES[value].label }))
export const iconSelectOptions = iconOptions

/** Defaults for the configuration options of a type, e.g. { columns: '3', align: 'center' }. */
export const defaultConfig = (type) => Object.fromEntries((SECTION_TYPES[type]?.config ?? []).map((o) => [o.key, o.default ?? o.options?.[0]?.value ?? '']))
