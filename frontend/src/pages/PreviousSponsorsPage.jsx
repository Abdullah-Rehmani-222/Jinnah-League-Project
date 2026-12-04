import { Award } from 'lucide-react'
import HeroSection from '../components/HeroSection'
import SectionDivider from '../components/SectionDivider'
import CmsSections from '../components/CmsSections'
import { usePage } from '../lib/publicApi'
import { card, Stagger, Item, CtaButton, Section, CtaSection, ProfileLink } from './shared'

const tierStyle = {
  TITLE: 'bg-yellow-400/20 text-yellow-300 border-yellow-400/40',
  GOLD: 'bg-amber-400/20 text-amber-300 border-amber-400/40',
  SILVER: 'bg-gray-300/15 text-gray-200 border-gray-300/30',
  BRONZE: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  COMMUNITY: 'bg-cyan-400/15 text-cyan-300 border-cyan-400/30',
  'CAREER FAIR': 'bg-jl-purple/20 text-purple-200 border-jl-purple/40',
}

// Content follows the reference design. Logos are added through the CMS Media Library; add `url` to show a "VIEW PROFILE" link.
const sp = (tier, name, field, desc, url = null) => ({ tier, name, field, desc, url })
const editions = [
  {
    label: "JL'24 SPONSORS", count: "4 SPONSORS — COMPANIES AND ORGANIZATIONS THAT MADE JL'24 POSSIBLE",
    items: [
      sp('GOLD', 'Skills 360', 'Professional Education & Training', 'Premier skills development platform empowering students and professionals through practical training.'),
      sp('GOLD', 'ProByte', 'IT Solutions & Cybersecurity', 'Innovative IT solutions provider specializing in cloud computing, cybersecurity services and technology consulting.'),
      sp('SILVER', 'Delivery Devs', 'Software Development & DevOps', 'Global software development company specializing in web development, mobile apps and DevOps.'),
      sp('BRONZE', 'Inspedium Corporation', 'Cloud Hosting & IT Services', 'Pakistan’s premier cloud web hosting provider delivering cutting-edge technology and 24/7 support.'),
    ],
  },
  {
    label: "JL'23 SPONSORS", count: "6 SPONSORS — COMPANIES AND ORGANIZATIONS THAT MADE JL'23 POSSIBLE",
    items: [
      sp('GOLD', 'Matz Solutions', 'Cloud & Bespoke Software Solutions', 'Global cloud-based solutions provider specializing in bespoke software, AI and data analytics.'),
      sp('SILVER', 'AKSIQ', 'RegTech & AI Solutions', 'Leading RegTech company specializing in AI-powered compliance solutions, trade monitoring and digital identity.'),
      sp('SILVER', 'Dubai Islamic Bank', 'Islamic Banking & Financial Services', 'World’s first full-service Islamic bank, offering comprehensive Shariah-compliant banking and financial services.'),
      sp('SILVER', 'NIFT', 'Fintech & Payment Infrastructure', 'National Institutional Facilitation Technologies, the payment and financial infrastructure backbone for Pakistan’s banks.'),
      sp('CAREER FAIR', 'Markelytics', 'Market Research & Business Analytics', 'Global market research firm delivering data-driven insights and business analytics to organizations worldwide.'),
      sp('CAREER FAIR', 'Munzai Solutions', 'IT Consulting & Career Development', 'Strategic IT consulting firm bridging technology and business while supporting professional career growth.'),
    ],
  },
]

export default function PreviousSponsorsPage() {
  const { sections } = usePage('about-previous-sponsors')
  return (
    <>
      <HeroSection
        title="PREVIOUS SPONSORS"
        subtitle="THE ORGANIZATIONS THAT POWERED JINNAH LEAGUE"
        description="FROM TECH STARTUPS TO GLOBAL BRANDS, THESE PARTNERS BELIEVED IN PAKISTAN’S STUDENT TALENT"
        primaryBtn={<CtaButton to="/sponsors">BECOME A SPONSOR</CtaButton>}
        secondaryBtn={<CtaButton to="/about" variant="outline">ABOUT US</CtaButton>}
      />

      {editions.map((ed) => (
        <div key={ed.label}>
          <Section width="max-w-4xl">
            <div className="flex items-center gap-3 mb-6">
              <Award size={20} className="text-jl-purple" strokeWidth={1.5} aria-hidden="true" />
              <div>
                <h2 className="font-display text-xl gradient-text-pink">{ed.label}</h2>
                <p className="text-[11px] text-gray-500 font-heading tracking-widest">{ed.count}</p>
              </div>
            </div>
            <Stagger className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {ed.items.map((s, i) => (
                <Item key={i} className={card}>
                  <span className={`inline-block px-2.5 py-0.5 rounded border text-[10px] font-heading font-bold tracking-widest ${tierStyle[s.tier]}`}>{s.tier} SPONSOR</span>
                  <div className="my-4 h-14 rounded bg-white/5 border border-jl-card-border flex items-center justify-center text-gray-600 text-[11px] font-heading tracking-wider">LOGO</div>
                  <h3 className="font-heading font-bold text-sm uppercase text-white">{s.name}</h3>
                  <p className="text-[11px] text-jl-purple uppercase tracking-wider mt-0.5">{s.field}</p>
                  <p className="text-gray-400 text-xs mt-2 leading-relaxed">{s.desc}</p>
                  <ProfileLink url={s.url}>VIEW PROFILE</ProfileLink>
                </Item>
              ))}
            </Stagger>
          </Section>
          <SectionDivider />
        </div>
      ))}

      {sections.length > 0 && (
        <>
          <CmsSections sections={sections} />
          <SectionDivider />
        </>
      )}

      <CtaSection
        title="JOIN THE LEGACY"
        subtitle="Want your brand alongside these leading organizations? Explore our sponsorship tiers and connect with our team."
        primary={{ to: '/sponsors', label: 'VIEW SPONSORSHIP TIERS' }}
        secondary={{ to: '/about', label: 'ABOUT US' }}
      />
    </>
  )
}
