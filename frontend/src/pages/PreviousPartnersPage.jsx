import { Users, Newspaper } from 'lucide-react'
import HeroSection from '../components/HeroSection'
import SectionDivider from '../components/SectionDivider'
import CmsSections from '../components/CmsSections'
import { usePage } from '../lib/publicApi'
import { card, Stagger, Item, CtaButton, Section, CtaSection, ProfileLink } from './shared'
import { useEventYear } from '../lib/eventYear'

// Content follows the reference design. Logos are added through the CMS Media Library; add `url` to show a "VIEW PROFILE" link.
const pt = (type, name, desc, url = null) => ({ type, name, desc, url })
const sections = [
  { label: "JL'23 OUTREACH PARTNERS", sub: 'UNIVERSITIES, STUDENT CHAPTERS & COMMUNITIES', icon: Users, logos: false,
    items: [
      pt('ACM STUDENT CHAPTER', 'ACM UIT', 'ACM student chapter at Usman Institute of Technology, driving tech engagement and professional development.'),
      pt('STUDENT SOCIETY', 'CSS-DUET-ACM', 'Computer Science Society and ACM chapter at Dawood University of Engineering and Technology.'),
      pt('UNIVERSITY', 'SSUET', 'Sir Syed University of Engineering and Technology, a research-focused private engineering university in Karachi.'),
      pt('UNIVERSITY', 'Dawood University', 'Dawood University of Engineering and Technology, one of Pakistan’s oldest engineering institutions.'),
      pt('UNIVERSITY', 'SMIU', 'Sindh Madressatul Islam University, a historic institution with a proud legacy of producing leaders.'),
      pt('UNIVERSITY', 'Karachi University', 'University of Karachi, Pakistan’s largest university and a cornerstone of the country’s higher education.'),
      pt('UNIVERSITY', 'PAF-KIET', 'A prestigious PAF-affiliated institution delivering quality education in technology and management.'),
    ] },
  { label: "JL'24 OUTREACH PARTNERS", sub: 'UNIVERSITIES, STUDENT CHAPTERS & COMMUNITIES', icon: Users, logos: true,
    items: [
      pt('ACM STUDENT CHAPTER', 'ACM DSU', 'ACM student chapter at DHA Suffa University, connecting tech enthusiasts with professional growth.'),
      pt('COMMUNITY ORGANIZATION', 'Wall of Hope Karachi Chapter', 'Karachi chapter of Wall of Hope, a youth-driven social welfare initiative connecting communities.'),
      pt('PROFESSIONAL CHAPTER', 'PEF-KIET Chapter', 'Pakistan Engineering Forum chapter at KIET, connecting engineering students with professional opportunities.'),
      pt('PROFESSIONAL CHAPTER', 'Karachi ACM-W Professional Chapter', 'ACM Women in Computing professional chapter in Karachi, championing gender diversity in technology.'),
      pt('ACM STUDENT CHAPTER', 'ACM SZABIST', 'ACM student chapter at SZABIST University, a top-ranked private university with global accreditation.'),
      pt('TECH COMMUNITY', 'Xounity', 'A cross-university tech community uniting students, developers and innovators from across Pakistan.'),
      pt('ACM STUDENT CHAPTER', 'ACM NUCES Karachi', 'ACM student chapter at NUCES Karachi, promoting computing and technical collaboration among students.'),
      pt('ACM STUDENT CHAPTER', 'ACM SSUET', 'ACM student chapter at Sir Syed University of Engineering and Technology.'),
      pt('GOOGLE DEVELOPER GROUP', 'GDG University of Karachi', 'Google Developer Group at the University of Karachi, building a community of student developers.'),
    ] },
  { label: 'MEDIA PARTNERS', sub: 'MEDIA OUTLETS AND PRESS THAT COVERED AND AMPLIFIED JINNAH LEAGUE', icon: Newspaper, logos: false,
    items: [
      pt("JL'23 MEDIA PARTNER", 'Dunya News', 'Dunya News partnered with Jinnah League 2023 to amplify event coverage and highlight student achievements to a national audience.'),
      pt("JL'24 MEDIA PARTNER", '24 News HD', '24 News HD joined Jinnah League 2024 as a media partner, supporting broad public visibility through newsroom and digital coverage.'),
      pt('MEDIA PARTNER', 'PTV Sports', 'PTV Sports partnered with Jinnah League as a media partner, showcasing the competitive energy of the event and its inter-university impact.'),
    ] },
]

export default function PreviousPartnersPage() {
  const { label: jl } = useEventYear()
  const { sections: cms } = usePage('about-previous-partners')
  return (
    <>
      <HeroSection
        title="PREVIOUS PARTNERS"
        subtitle="OUTREACH PARTNERS & MEDIA PARTNERS"
        description="THE COMMUNITIES AND PUBLICATIONS THAT HELPED JINNAH LEAGUE REACH STUDENTS ACROSS PAKISTAN"
        primaryBtn={<CtaButton to="/sponsors">BECOME A PARTNER</CtaButton>}
        secondaryBtn={<CtaButton to="/about" variant="outline">ABOUT US</CtaButton>}
      />

      {sections.map((s) => (
        <div key={s.label}>
          <Section width="max-w-4xl">
            <div className="flex items-center gap-3 mb-6">
              <s.icon size={20} className="text-jl-purple" strokeWidth={1.5} aria-hidden="true" />
              <div>
                <h2 className="font-display text-xl gradient-text-pink">{s.label}</h2>
                <p className="text-[11px] text-gray-500 font-heading tracking-widest">{s.label === 'MEDIA PARTNERS' ? s.sub : `${s.items.length} PARTNERS — ${s.sub}`}</p>
              </div>
            </div>
            <Stagger className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {s.items.map((p, i) => (
                <Item key={i} className={card}>
                  {s.logos && <div className="mb-3 h-12 rounded bg-white/5 border border-jl-card-border flex items-center justify-center text-gray-600 text-[11px] font-heading tracking-wider">LOGO</div>}
                  <p className="text-[10px] text-gray-500 font-heading tracking-widest">{p.type}</p>
                  <h3 className="font-heading font-bold text-sm uppercase text-white mt-0.5">{p.name}</h3>
                  <p className="text-gray-400 text-xs mt-2 leading-relaxed">{p.desc}</p>
                  <ProfileLink url={p.url}>VIEW PROFILE</ProfileLink>
                </Item>
              ))}
            </Stagger>
          </Section>
          <SectionDivider />
        </div>
      ))}

      {cms.length > 0 && (
        <>
          <CmsSections sections={cms} />
          <SectionDivider />
        </>
      )}

      <CtaSection
        title={`PARTNER WITH ${jl}`}
        subtitle="Interested in representing your university, chapter or organization? Reach out to our team."
        primary={{ to: '/contact', label: 'GET IN TOUCH' }}
      />
    </>
  )
}
