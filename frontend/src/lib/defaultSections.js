/**
 * Built-in content for sections that the website shows when a CMS page has no sections of its own
 * (same idea as the built-in text on Legacy / JL'26). "Load built-in sections" in the CMS copies these into
 * the page so an administrator can edit, reorder or remove them.
 *
 * Content follows website_design.pdf. Logos are not included: add them in the CMS (Media Library).
 */
const sponsor = (badge, tone, name, subtitle, description, edition) => ({ badge, tone, name, subtitle, description, tags: [edition] })

export const DEFAULT_SECTIONS = {
  sponsors: [
    {
      sectionType: 'checklists',
      title: 'ACTIVATION OPPORTUNITIES',
      content: {
        items: [
          { title: 'On-Campus Activation', list: ['Interactive booth setup', 'Product demonstrations', 'Swag distribution', 'Brand ambassadors', 'Photo booth experiences'] },
          { title: 'Digital Activation', list: ['Social media campaigns', 'Live stream sponsorship', 'Email marketing to participants', 'Website banner ads', 'Pre-event content co-branding'] },
          { title: 'Recruitment & Talent', list: ['On-site interviews', 'Resume collection', 'Career fair booth', 'Internship announcements', 'Direct access to winners'] },
          { title: 'Speaking & Workshops', list: ['Keynote speaking slots', 'Technical workshops', 'Panel discussions', 'Masterclasses', 'Industry insights sessions'] },
        ],
      },
      configuration: { columns: '2' },
    },
    {
      sectionType: 'profiles',
      title: 'OUR PREVIOUS SPONSORS',
      content: {
        body: 'Leading companies and organizations that have already trusted Jinnah League to connect them with Pakistan’s best student talent.',
        buttonText: 'VIEW ALL SPONSORS HISTORY',
        buttonUrl: '#/about/previous-sponsors',
        items: [
          sponsor('GOLD SPONSOR', 'gold', 'Matz Solutions', 'Cloud & Bespoke Software Solutions', 'Global cloud-based solutions provider specializing in bespoke software, AI and data analytics.', "JL'23"),
          sponsor('SILVER SPONSOR', 'silver', 'AKSIQ', 'RegTech & AI Solutions', 'Leading RegTech company specializing in AI-powered compliance solutions, trade monitoring and digital identity.', "JL'23"),
          sponsor('SILVER SPONSOR', 'silver', 'Dubai Islamic Bank', 'Islamic Banking & Financial Services', 'World’s first full-service Islamic bank, offering comprehensive Shariah-compliant banking and financial services.', "JL'23"),
          sponsor('SILVER SPONSOR', 'silver', 'NIFT', 'Fintech & Payment Infrastructure', 'National Institutional Facilitation Technologies, the payment and financial infrastructure backbone for Pakistan’s banks.', "JL'23"),
          sponsor('CAREER FAIR SPONSOR', 'purple', 'Markelytics', 'Market Research & Business Analytics', 'Global market research firm delivering data-driven insights and business analytics to organizations worldwide.', "JL'23"),
          sponsor('CAREER FAIR SPONSOR', 'purple', 'Munzai Solutions', 'IT Consulting & Career Development', 'Strategic IT consulting firm bridging technology and business while supporting professional career growth.', "JL'23"),
          sponsor('GOLD SPONSOR', 'gold', 'Skills 360', 'Professional Education & Training', 'Premier skills development platform empowering students and professionals through practical training.', "JL'24"),
          sponsor('GOLD SPONSOR', 'gold', 'ProByte', 'IT Solutions & Cybersecurity', 'Innovative IT solutions provider specializing in cloud computing, cybersecurity services and technology consulting.', "JL'24"),
          sponsor('SILVER SPONSOR', 'silver', 'Delivery Devs', 'Software Development & DevOps', 'Global software development company specializing in web development, mobile apps and DevOps.', "JL'24"),
          sponsor('BRONZE SPONSOR', 'bronze', 'Inspedium Corporation', 'Cloud Hosting & IT Services', 'Pakistan’s premier cloud web hosting provider delivering cutting-edge technology and 24/7 support.', "JL'24"),
        ],
      },
      configuration: { columns: '3' },
    },
    {
      sectionType: 'cta',
      title: 'READY TO PARTNER?',
      content: {
        body: 'Let’s discuss how Jinnah League can help you achieve your brand and recruitment goals.\n\nContact us at acm@jinnah.edu or call +92 310 3504444 / +92 349 0833806.',
        buttonText: 'BECOME A SPONSOR',
        buttonUrl: '#/contact',
        secondaryButtonText: 'ABOUT US',
        secondaryButtonUrl: '#/about',
      },
    },
  ],
}
