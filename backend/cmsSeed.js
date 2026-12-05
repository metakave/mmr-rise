export function seedCms() {
  return {
    revision: 1,
    site: {
      brandName: 'MMR',
      brandAccent: 'RISE',
      tagline: 'Mukhlesur Rahman',
      logo: 'logo.png',
      logoAlt: 'MMR Rise Official Logo',
      announcement: {
        visible: true,
        badge: 'MMR Rise Advisory',
        text: 'Direct consultations with Mukhlesur Rahman now booking for Q4 2026 & Q1 2027.',
        linkLabel: 'Reserve Your Session →',
        linkPath: '/booking'
      },
      headerCta: { visible: true, label: 'Book Consultation', path: '/booking' },
      mobileCta: { visible: true, label: 'Book Paid Consultation', path: '/booking' },
      showCart: true,
      showThemeToggle: true,
      footer: {
        blurb: 'MMR Rise is the executive coaching, training, and strategic advisory firm led by Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM. Grounded in two decades of corporate leadership across telecom, technology, and P&L governance.',
        quote: 'Organizations grow best when people grow with them.',
        connectLabel: 'Connect:',
        newsletterTitle: 'Newsletter: One practical leadership idea every month.',
        newsletterPlaceholder: 'Your email address',
        newsletterButton: 'Subscribe',
        copyright: '© 2026 MMR Rise • Founded by Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM. All rights reserved.',
        location: 'Dhaka, Bangladesh'
      },
      contact: {
        email: 'contact@mmrrise.com',
        phone: '+880 1714 113030',
        phoneHref: 'tel:+8801714113030',
        locations: 'Dhaka & Chattogram (In-person) • Global (Live Online)',
        hours: 'Saturday – Thursday: 9:00 AM – 9:00 PM (BST)',
        whatsapp: 'https://wa.me/8801714113030',
        whatsappLabel: 'WhatsApp +880 1714 113030',
        linkedin: 'https://www.linkedin.com/in/coachmmr',
        linkedinCompany: 'https://www.linkedin.com/company/mmrrise'
      },
      social: [
        { label: 'LinkedIn', url: 'https://www.linkedin.com/company/mmrrise', icon: 'linkedin' },
        { label: 'Email', url: 'mailto:contact@mmrrise.com', icon: 'email' },
        { label: 'WhatsApp', url: 'https://wa.me/8801714113030', icon: 'whatsapp' }
      ]
    },
    menus: {
      header: [
        { id: 'home', label: 'Home', path: '/', visible: true, children: [] },
        {
          id: 'about',
          label: 'About',
          path: '',
          visible: true,
          children: [
            { label: 'About MMR Rise', path: '/about-rise', description: 'Firm Vision, Mission & Service Catalog', visible: true },
            { label: 'Mukhlesur Rahman', path: '/about-mmr', description: 'Biography & Leadership Profile', visible: true }
          ]
        },
        { id: 'services', label: 'Services', path: '/services', visible: true, children: [] },
        { id: 'techrise', label: 'TechRise', path: '/techrise', visible: true, children: [] },
        { id: 'store', label: 'Coaching Store', path: '/coaching-sessions', visible: true, children: [] },
        { id: 'courses', label: 'Courses', path: '/courses', visible: true, children: [] },
        { id: 'speaking', label: 'Speaking', path: '/speaking', visible: true, children: [] },
        { id: 'media', label: 'Media', path: '/media', visible: true, children: [] },
        { id: 'blog', label: 'Blog', path: '/blog', visible: true, children: [] },
        { id: 'faq', label: 'FAQ', path: '/faq', visible: true, children: [] },
        { id: 'connect', label: 'Message & Booking', path: '/connect', visible: true, children: [] },
        { id: 'contact', label: 'Contact', path: '/contact', visible: true, children: [] }
      ],
      footer: [
        {
          id: 'service-lines',
          title: 'Service Lines',
          links: [
            { label: 'Coaching for CXOs', path: '/services#coaching-cxos', visible: true },
            { label: 'CXO Pathway (Rising Managers)', path: '/services#coaching-emerging-leaders', visible: true },
            { label: 'Coaching for HR Leaders', path: '/services#coaching-hr-leaders', visible: true },
            { label: 'Corporate Training Programs', path: '/services#corporate-training', visible: true },
            { label: 'Consulting & Regulatory Advisory', path: '/services#consulting-advisory', visible: true },
            { label: 'Working with Boards', path: '/services#working-with-boards', visible: true },
            { label: 'TechRise (Market Access)', path: '/techrise', visible: true }
          ]
        },
        {
          id: 'training',
          title: 'Training & Speaking',
          links: [
            { label: 'PMP & Leadership Courses', path: '/courses', visible: true },
            { label: '24 Corporate Training Programs', path: '/training-portfolio', visible: true },
            { label: 'In-House Corporate Workshops', path: '/courses', visible: true },
            { label: 'Keynote Speeches & Offsites', path: '/speaking', visible: true },
            { label: 'TEDx & Industry Talks', path: '/media', visible: true },
            { label: 'How We Work (Methodology)', path: '/services#how-we-work', visible: true }
          ]
        },
        {
          id: 'company',
          title: 'Company: MMR Rise',
          links: [
            { label: 'About MMR Rise', path: '/about-rise', visible: true },
            { label: 'About Mukhlesur Rahman', path: '/about-mmr', visible: true },
            { label: 'Blog', path: '/blog', visible: true },
            { label: 'Book Discovery Call', path: '/booking', visible: true },
            { label: 'Message & Booking', path: '/connect', visible: true },
            { label: 'Frequently Asked Questions', path: '/faq', visible: true },
            { label: 'Contact Office', path: '/contact', visible: true }
          ]
        }
      ]
    },
    pages: {
      home: {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'MMR Rise | Mohammad Mukhlesur Rahman - Executive Coach & Strategic Advisor',
        seoDescription: 'MMR Rise helps leaders and organizations rise through coaching, training, advisory, and TechRise.',
        hero: {
          eyebrow: 'Executive Coaching | Training | Advisory | TechRise',
          title: 'Rise as a leader.',
          highlight: 'Rise as an organization.',
          body: 'MMR Rise helps leaders step up and organizations build leadership capability, through coaching, training and advisory work, and helps global technology take root in Bangladesh through TechRise. Led by Mohammad Mukhlesur Rahman, ICF PCC, with 20+ years of leadership in telecom and technology.',
          bodyLinkLabel: 'TechRise',
          bodyLinkPath: '/techrise',
          portrait: 'mukhlasur-rahaman.jpg',
          portraitAlt: 'Mukhlesur Rahman',
          portraitBadge: 'MMR RISE ADVISORY',
          name: 'Mukhlesur Rahman',
          credentials: 'PMP, PgMP, PfMP, PCC, DTM',
          role: 'Executive Coach | Trainer | Strategic Advisor',
          highlights: [
            { label: 'Corporate Track', value: '20+ Years Leadership' },
            { label: 'P&L Accountability', value: '~US$40M NEC Corp & Banglalink' },
            { label: 'Coaching Hours', value: '1,000+ Mentoring Hours' }
          ],
          bioLink: { label: 'View Full Executive Bio & Credentials →', path: '/about-mmr' },
          primaryButton: { label: 'Book a 20-Minute Clarity Call', path: '/booking' },
          secondaryButton: { label: 'Explore Services', path: '/services' },
          badges: [
            'ICF Certified Executive Coaching',
            'PMI PMP, PgMP & PfMP Certified',
            '20+ Years Corporate Leadership'
          ]
        },
        stats: [
          { value: '1,000+', label: 'Mentoring & Training Hours' },
          { value: '20+', label: 'Years Corporate Leadership' },
          { value: '~$40M', label: 'P&L Business Managed' },
          { value: '99.5%', label: 'Client Recommendation Rate' }
        ],
        ways: {
          eyebrow: 'Four Integrated Service Lines',
          title: 'Four Ways We Help',
          items: [
            { title: 'Executive Coaching', text: 'Confidential, ICF-standard coaching for CXOs, senior leaders and leaders in transition.', button: { label: 'Book a Clarity Call →', path: '/booking' } },
            { title: 'Corporate Training', text: '24 practical programmes in leadership, execution, thinking, stakeholder and communication skills, tailored after a needs diagnostic.', button: { label: 'Request a proposal →', path: '/contact?interest=Training' } },
            { title: 'Advisory', text: 'Senior advice on strategy, organization design, regulatory and stakeholder matters, enterprise sales and customer service.', button: { label: 'Start a conversation →', path: '/contact?interest=Advisory' } },
            { title: 'TechRise', text: "Technology localization and market access: helping technology providers fit Bangladesh's customers, partners and policy.", button: { label: 'Partner with TechRise →', path: '/techrise' } }
          ]
        },
        why: {
          title: 'Why MMR Rise',
          items: [
            { title: 'Coaching from inside the leadership room.', text: '1,000+ coaching hours, built on two decades of owning a P&L, working in extended leadership teams and serving on boards.' },
            { title: 'Training built on real practice.', text: "A third to half of every session is exercises and participants' own live cases, and everyone leaves with tools they use the next week. Delivered in English and Bangla." },
            { title: 'Advice from someone who has run the function.', text: 'Country leadership, wholesale, regulatory affairs, corporate communications, sustainability and stakeholder relations, at NEC Corporation and Banglalink.' },
            { title: 'A bridge between global technology and local markets.', text: 'From pre-sales engineering to regulatory affairs, MMR knows how technology is sold, licensed and adopted in Bangladesh.' },
            { title: 'Confidential and measured.', text: 'Coaching follows the ICF Code of Ethics; sponsors see progress on agreed goals, never session content. Training is checked with pre- and post-assessments.' }
          ]
        },
        servicesSection: {
          eyebrow: 'Three Integrated Service Lines • MMR Rise',
          title: 'Coaching, Training & Strategic Consulting',
          intro: 'Partnering with CXOs, rising managers, and HR leaders to build leadership that performs and earns trust. Grounded in two decades of corporate leadership across telecom, technology, and governance.',
          viewLabel: 'View Full Delivery Scope →',
          bookLabel: 'Book',
          bookPath: '/booking',
          browseLabel: 'Browse All Consulting Delivery Information & Frameworks →',
          browsePath: '/services'
        },
        coursesSection: {
          eyebrow: 'Capacity Building & Academy',
          title: 'Course Sales:',
          highlight: 'Online & Offline Platforms',
          intro: 'World-class cohorts, live interactive virtual labs, and in-person executive bootcamps led personally by Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM.',
          exploreLabel: 'Explore All Courses & Upcoming Batches →',
          explorePath: '/courses',
          enrollLabel: 'Enroll Now',
          enrollPath: '/courses'
        },
        blogSection: {
          eyebrow: 'Notes from the practice',
          title: 'Latest from the blog',
          intro: 'Short pieces on leadership, coaching, and building organizations that people can trust.',
          viewAllLabel: 'View all posts'
        },
        speakingSection: {
          eyebrow: 'Keynote Speaker & Guest Engagements',
          title: 'Electrify Your Next Corporate Summit or Annual Offsite',
          text: 'Mukhlesur Rahman has delivered keynotes for leading industry forums, banking summits, TEDx events, and corporate leadership retreats across Bangladesh and the region.',
          primaryButton: { label: 'View Keynote Topics & Speaker Kit', path: '/speaking' },
          secondaryButton: { label: 'Watch Video Speeches & Podcasts', path: '/media' }
        },
        closing: {
          title: 'Ready to Elevate Your Leadership or Transform Your PMO?',
          text: 'Schedule a direct 1-on-1 Discovery Conversation or an Executive Coaching session with Mukhlesur Rahman today. Select your preferred date and time on our online calendar.',
          button: { label: 'Go To Paid Booking Calendar', path: '/booking' }
        },
        extraBlocks: []
      },
      'about-rise': {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'About MMR Rise | Firm Vision & Service Catalog',
        seoDescription: 'MMR Rise partners with leaders and organizations through coaching, training, and consulting.',
        hero: {
          eyebrow: 'The Advisory Firm',
          title: 'About MMR Rise',
          quote: 'Organizations grow best when people grow with them.',
          body: 'MMR Rise partners with CXOs, rising managers, and HR leaders to build leadership that performs and earns trust. Founded by Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM, the work combines three integrated service lines: Coaching, Training and Consulting. All three are grounded in more than two decades of corporate leadership across telecom and technology, including regulatory strategy, stakeholder relations, commercial sales, and full P&L responsibility.',
          image: 'logo.png',
          imageAlt: 'MMR Rise Logo'
        },
        vision: {
          icon: '🎯',
          title: 'Our Vision',
          text: "To be South Asia's preeminent boutique leadership and organizational transformation consultancy—redefining how modern enterprises build agile operating models, empower executive talent, and generate generational value."
        },
        mission: {
          icon: '🚀',
          title: 'Our Mission',
          text: 'To bridge the critical gap between executive strategy and ground-level execution through evidence-based executive coaching, high-rigor PMO frameworks, and deeply engaging corporate training programs.'
        },
        framework: {
          eyebrow: 'Methodology',
          title: 'The R.I.S.E. Transformation Framework',
          intro: 'Our signature 4-pillar methodology applied to drive enterprise-wide transformation.',
          pillars: [
            { letter: 'R', title: 'Review & Diagnose', text: 'Thorough audit of organizational health, communication friction, PMO governance, and executive team alignment.' },
            { letter: 'I', title: 'Instill Strategy', text: 'Formulating precise strategic OKRs, agile workflows, and leadership accountability matrices with C-level stakeholders.' },
            { letter: 'S', title: 'Sync & Coach', text: 'Hands-on coaching of departmental heads, PMO leads, and executive teams to eliminate operational silos and boost speed.' },
            { letter: 'E', title: 'Elevate & Scale', text: 'Institutionalizing autonomous leadership rituals and repeatable delivery processes for perpetual growth.' }
          ]
        },
        why: {
          title: 'Why Leading Companies Partner with MMR Rise',
          text: 'Unlike generic consultancies that drop bulky slide decks and disappear, MMR Rise embeds side-by-side with your leadership team. We take personal ownership of results, measuring our success solely by your organizational resilience and delivery velocity.',
          primaryButton: { label: 'Schedule An Enterprise Consultation', path: '/booking' },
          secondaryButton: { label: 'Contact Our Corporate Desk', path: '/contact' }
        },
        extraBlocks: []
      },
      'about-mmr': {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'Mohammad Mukhlesur Rahman, PCC | Executive Coach & Founder of MMR Rise',
        seoDescription: 'Coach profile of Mohammad Mukhlesur Rahman — ICF PCC with 1,000+ coaching hours and 20+ years of leadership.',
        hero: {
          eyebrow: 'About The Founder & Executive Coach',
          title: 'Mukhlesur Rahman',
          subtitle: 'PMP, PgMP, PfMP, PCC, DTM • Executive Coach | Trainer | Strategic Advisor',
          body: '“Organizations grow best when people grow with them.” Partnering with CXOs, rising managers, and HR leaders with over two decades of corporate leadership across telecom, technology, and strategic management.'
        },
        portrait: 'mukhlasur-rahaman.jpg',
        portraitAlt: 'Mukhlesur Rahman',
        cardName: 'Mukhlesur Rahman',
        cardCredentials: 'PMP, PgMP, PfMP, PCC, DTM',
        cardLocation: 'Dhaka, Bangladesh',
        cardStats: [
          { label: 'Corporate Leadership:', value: '20+ Years' },
          { label: 'Mentoring & Training:', value: '1,000+ Hours' },
          { label: 'P&L Accountability:', value: '~US$40M (NEC Corp)' }
        ],
        primaryButton: { label: 'Book Initial Discovery Call', path: '/booking' },
        secondaryButton: { label: 'Connect on LinkedIn →', path: 'https://www.linkedin.com/in/coachmmr' },
        credentialsTitle: 'Credentials & Certifications',
        storyTitle: 'Two Decades of Corporate Leadership & Executive Mastery',
        storyExtra: 'MMR Rise combines four integrated service lines: Executive Coaching, Corporate Training, Strategic Advisory, and TechRise. Grounded in more than two decades of corporate leadership across telecom and technology, Mohammad Mukhlesur Rahman brings frontline perspective from running a country operation, negotiating multi-million-dollar agreements, dealing with regulatory bodies, and building high-performance executive teams.',
        careerTitle: 'Career History',
        trackTitle: 'Executive Track Record',
        track: [
          { kicker: 'NEC Corporation', title: 'Country Rep & General Manager', text: 'Full P&L accountability managing approximately US$40 million in annual enterprise and telecommunications business in Bangladesh.' },
          { kicker: 'Banglalink (VEON Group)', title: 'Head of Regulatory & Wholesale', text: 'Led Regulatory Operations, Wholesale Business, Corporate Communications, and delivered ~US$2 million Capex savings via fiber-exchange arrangements.' },
          { kicker: 'Betopia Group', title: 'Adviser to Chairman & CEO', text: 'Advising group leadership since 2021 on building internal leadership teams, management pipelines, coaching, and organizational alignment.' },
          { kicker: 'Good Neighbors Bangladesh', title: 'Steering Committee (Board) Member', text: 'Serving on the governance board contributing to strategic direction, executive stewardship, and sustainable social impact.' }
        ],
        educationTitle: 'Academic & Executive Education',
        education: [
          { title: 'BUET', text: 'B.Sc. in Engineering' },
          { title: 'IBA, University of Dhaka', text: 'Master of Business Administration (MBA)' },
          { title: 'INSEAD', text: 'Leadership Development Programme' },
          { title: 'Cornell University', text: 'Senior Executive Leadership Program (CEO Track)' }
        ],
        howTitle: 'How I Coach',
        howItems: [
          { title: 'Client-led:', text: 'You set the agenda; I hold the space, ask the questions and challenge where useful.' },
          { title: 'Grounded in ICF standards:', text: 'Practised to the ICF Code of Ethics and core competencies, with strict confidentiality.' },
          { title: 'Structured, not scripted:', text: 'Begins with a clarity conversation, then agreed goals, regular sessions and periodic progress reviews.' },
          { title: 'Focused on action:', text: 'Insight is turned into practice between sessions — leadership is a practice.' }
        ],
        workTitle: 'What Clients Work On',
        workItems: [
          'Gaining clarity on direction, priorities and decisions',
          'Building grounded confidence and executive presence',
          'Leading through change, ambiguity and high-stakes situations',
          'Influencing stakeholders, boards and senior teams',
          'Navigating leadership and career transitions',
          'Making ethical, values-led decisions under pressure',
          'Developing others and building a coaching culture'
        ],
        philosophyTitle: 'Coaching & Advisory Philosophy',
        philosophy: [
          { number: '01. Strategic Clarity', title: 'C-Suite Focus', text: 'Stripping away corporate clutter to zero in on the 20% of levers that produce 80% of enterprise momentum.' },
          { number: '02. Execution Discipline', title: 'PMO Governance', text: 'Instilling ironclad project accountability so deadlines are honored and resource waste is eradicated.' },
          { number: '03. Psychological Safety', title: 'Fearless Innovation', text: 'Cultivating an environment where teams speak truth to power and solve roadblocks collaboratively.' },
          { number: '04. Sustained Mastery', title: 'Continuous Evolution', text: 'Embedding repeatable operational habits and coaching rituals that sustain performance long after the engagement concludes.' }
        ],
        quote: 'Leadership is not a title; it is the courage to create clarity in ambiguity, instill belief in times of crisis, and build an environment where others rise to their highest potential.',
        quoteBy: '— Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM',
        servicesButton: { label: 'Explore Consulting Services', path: '/services' },
        coursesButton: { label: 'View Courses & Workshops', path: '/courses' },
        extraBlocks: []
      },
      services: {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'Coaching, Training, Advisory & TechRise | MMR Rise',
        seoDescription: 'MMR Rise service catalog for coaching, corporate training, advisory, and TechRise.',
        hero: {
          eyebrow: 'MMR Rise • Service Catalog',
          title: 'Coaching, Training, Advisory & TechRise',
          quote: 'Rise as a leader. Rise as an organization.',
          intro: 'MMR Rise partners with CXOs, rising managers, and HR leaders to build leadership that performs and earns trust — and helps global technology take root in Bangladesh through TechRise.',
          introLinkLabel: 'TechRise',
          introLinkPath: '/techrise'
        },
        jumps: [
          { label: '1. Coaching (CXOs, Rising Leaders, HR)', path: '/services#coaching-cxos' },
          { label: '2. Corporate Training', path: '/services#corporate-training' },
          { label: '24-Program Training Portfolio →', path: '/training-portfolio' },
          { label: '3. Consulting & Advisory', path: '/services#consulting-advisory' },
          { label: '4. Working with Boards', path: '/services#working-with-boards' },
          { label: '5. TechRise (Market Access) →', path: '/techrise' }
        ],
        bookButton: { label: 'Book Initial Discovery Call', path: '/booking' },
        proposalButton: { label: 'Request Custom Proposal / In-House Cohort', path: '/contact' },
        ethicsLabel: 'Ethics & Standards:',
        ethicsValue: 'ICF Code of Ethics & Strict Confidentiality',
        howWeWork: {
          eyebrow: 'Engagement Methodology',
          title: 'How We Work',
          intro: 'A disciplined, four-stage engagement lifecycle ensuring strategic alignment, measurable outcomes, and lasting transformation.',
          steps: [
            { number: '01', title: 'Discovery', text: 'In-depth discovery conversation to understand the leader, the leadership team, strategic challenges, and the broader business context.' },
            { number: '02', title: 'Design', text: 'Co-crafting a clear engagement scope, explicit milestone definitions, success metrics, and structured scheduling tailored to organizational realities.' },
            { number: '03', title: 'Delivery', text: 'Execution of the coaching, corporate training cohort, or advisory roadmap with rigorous discipline, psychological safety, and accountability.' },
            { number: '04', title: 'Review', text: 'Structured progress review with the participant and executive sponsor, evaluating KPIs, behavioral shifts, and establishing sustainable next steps.' }
          ]
        },
        ethicsNote: {
          badge: 'ICF',
          title: 'Strict Adherence to ICF Code of Ethics & Confidentiality',
          text: 'All coaching engagements respect total confidentiality. When an organization sponsors the coaching, what is shared with the sponsor is agreed with the participant in advance. Sponsors receive milestone updates only — never the content of private conversations.'
        },
        faqBanner: {
          title: 'Have Questions on Working with MMR Rise?',
          text: 'Explore our dedicated FAQ page covering retainers, PMP preparation, CXO cohorts, board sponsorship, and delivery formats.',
          button: { label: 'Read Comprehensive FAQ →', path: '/faq' }
        },
        extraBlocks: []
      },
      techrise: {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'TechRise | Technology Localization & Market Access in Bangladesh',
        seoDescription: 'TechRise helps global technology localize and reach customers, partners, and policy in Bangladesh.',
        hero: {
          eyebrow: 'TechRise • Technology Localization & Market Access',
          title: 'Making global technology work for',
          highlight: 'Bangladesh.',
          text: 'Good technology does not succeed in a new market on its own. It has to fit local customers, local partners and local policy. TechRise helps technology providers localize their solutions for Bangladesh, and helps local enterprises, financial institutions and government bodies adopt them with confidence.',
          primaryButton: { label: 'Partner with TechRise →', path: '/contact?interest=TechRise' },
          secondaryButton: { label: 'All MMR Rise Services', path: '/services' }
        },
        how: {
          title: 'How TechRise Works',
          intro: 'Led by Mohammad Mukhlesur Rahman, drawing on 20+ years across pre-sales engineering, country leadership (NEC Corporation), wholesale, and regulatory affairs (Banglalink).'
        },
        pillars: [
          { step: '01 · Localize', title: 'Localize', description: 'Adapt the offer to the market: use cases, pricing, packaging, local partners, distribution and support models.' },
          { step: '02 · Navigate', title: 'Navigate', description: 'Map the policy and licensing path, prepare regulatory submissions, engage regulators and ministries, and take part in policy dialogue.' },
          { step: '03 · Connect', title: 'Connect', description: 'Open doors to operators, banks and financial institutions, enterprises and public-sector buyers.' },
          { step: '04 · Deliver', title: 'Deliver', description: 'Support technical pre-sales, proposals and tenders, pilots and proofs of concept, and the partner relationship after go-live.' }
        ],
        sectorsIntro: {
          eyebrow: 'Domain Coverage',
          title: 'Where We Work',
          text: 'Selected technology sectors where TechRise bridges global providers and Bangladeshi enterprise, operator, financial, and public-sector buyers.'
        },
        sectors: [
          { title: 'Satellite & Broadband Connectivity', description: 'Localize consumer and enterprise plans, find distribution and installation partners, and navigate licensing and gateway requirements.' },
          { title: 'Fintech & Financial Services', description: 'Bring payments, digital banking, eKYC, fraud-detection and core-banking solutions to banks, payment providers and mobile financial services.' },
          { title: 'AI & Data', description: 'Position AI solutions for local enterprises and government, and support AI readiness, maturity and governance assessments.' },
          { title: 'Data Centers & Cloud', description: 'Match data-center, cloud and hosting solutions with enterprise and government demand, including data-localization requirements.' },
          { title: 'Telecom & Network Infrastructure', description: 'Infrastructure sharing, fiber, IoT and private-network solutions for operators and enterprises.' },
          { title: 'Cybersecurity', description: 'Introduce security solutions to banks, operators, enterprises and critical public infrastructure.' },
          { title: 'Enterprise Digital Transformation', description: 'ERP, CRM, automation and analytics solutions for local corporates and conglomerates.' },
          { title: 'Digital Public Infrastructure & e-Government', description: 'Digital identity, payments, data-exchange and smart-city projects, including public procurement processes.' },
          { title: 'Energy Technology', description: 'Renewable-energy, solar and smart-energy solutions for industry and utilities.' }
        ],
        engage: {
          eyebrow: 'Commercial Structure',
          title: 'How We Engage',
          intro: 'Flexible market-entry structures with contracts kept directly between the technology provider and its customer.',
          models: [
            { title: 'Advisory Retainer', text: 'Ongoing strategic counsel, regulatory intelligence, and executive stakeholder access.' },
            { title: 'Market-Entry & Localization Project', text: 'Scoped go-to-market design, licensing roadmap, partner selection, and pilot launch.' },
            { title: 'Commission-Based Business Development', text: 'Outcome-aligned commercial representation with direct provider-to-customer contracts.' }
          ],
          primaryButton: { label: 'Partner with TechRise →', path: '/contact?interest=TechRise' },
          secondaryButton: { label: 'WhatsApp +880 1714 113030', path: 'https://wa.me/8801714113030' }
        },
        extraBlocks: []
      },
      courses: {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'Course Sales - Online & Offline | MMR Academy',
        seoDescription: 'Executive education and training programs from MMR Rise, online and in Dhaka.',
        hero: {
          eyebrow: 'Academy & Masterclasses',
          title: 'Course Sales & Training Programs',
          intro: 'Delivering high-impact executive education across both Online Virtual Platforms and Offline Hands-on Bootcamps in Dhaka.'
        },
        filters: { all: 'All Programs', online: 'Online', offline: 'Offline / Dhaka' },
        enrollButton: 'Enroll / Reserve Seat',
        highlightsLabel: 'Curriculum Highlights:',
        modalEyebrow: 'Course Enrollment',
        confirmButton: 'Confirm Registration & Reserve Seat →',
        extraBlocks: []
      },
      speaking: {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'Speaking Engagements & Keynotes | Mukhlesur Rahman',
        seoDescription: 'Book Mukhlesur Rahman for keynotes, summits, and leadership offsites.',
        hero: {
          eyebrow: 'Keynotes & Stage Presence',
          title: 'Speaking & Keynote Engagements',
          intro: 'Invigorating executive audiences, global summits, and enterprise leadership retreats with provocative insights, battle-tested stories, and actionable frameworks.'
        },
        topics: {
          eyebrow: 'Signature Keynotes',
          title: 'Popular Keynote Presentations',
          intro: 'Each speech is tailored precisely to your conference theme, corporate milestones, and audience seniority.'
        },
        extraBlocks: []
      },
      media: {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'Media & Thought Leadership | MMR Rise',
        seoDescription: 'Keynotes, talks, podcasts, and publications from Mukhlesur Rahman.',
        hero: {
          eyebrow: 'Press, Broadcasts & Insights',
          title: 'Media & Thought Leadership',
          intro: 'Keynote recordings, TEDx speeches, podcast conversations, publications, and highlights from executive retreats led by Mukhlesur Rahman.'
        },
        cardFoot: 'MMR Rise Official Media',
        inviteLabel: 'Invite For Interview / Event →',
        invitePath: '/speaking',
        press: {
          title: 'Journalist or Conference Organizer?',
          text: 'Download Mukhlesur Rahman’s high-resolution media kit, official headshots, and speaker bio.',
          button: { label: 'Request Media Press Kit', path: '/contact' }
        },
        extraBlocks: []
      },
      faq: {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'Frequently Asked Questions (FAQ) | MMR Rise',
        seoDescription: 'Answers for leaders, HR teams, and managers working with MMR Rise.',
        hero: {
          eyebrow: 'Frequently Asked Questions',
          title: 'Answers for Leaders, HR Teams & Managers',
          intro: 'Everything you need to know about working with MMR Rise across executive coaching, corporate training, and strategic advisory.',
          searchPlaceholder: 'Search by keyword (e.g., PMP, coaching, CXO, confidential, pricing)...'
        },
        banner: {
          eyebrow: 'Have A Question Not Answered Here?',
          title: 'Start a Discovery Conversation with MMR Rise',
          text: 'We discuss your leaders, your team, and your business context, then agree on scope, outcomes, and measures of success.',
          primaryButton: { label: 'Send An Inquiry Form', path: '/contact' },
          secondaryButton: { label: 'contact@mmrrise.com', path: 'mailto:contact@mmrrise.com' }
        },
        extraBlocks: []
      },
      connect: {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'Message & Booking | MMR Rise',
        seoDescription: 'Send a message or book a 20-minute consultation with Mukhlesur Rahman on one page.',
        hero: {
          eyebrow: 'Message & Booking',
          title: 'One page to reach MMR Rise',
          intro: 'Send a message or book a 20-minute consultation from the same page. Choose what fits your timeline.'
        },
        messageTabLabel: 'Send a Message',
        bookingTabLabel: 'Book a Call',
        messageTitle: 'Send an executive message',
        messageIntro: 'Tell us what you need. Prefer a live conversation? Switch to Book a Call.',
        bookingTitle: 'Book a 20-minute consultation',
        bookingIntro: 'Saturday–Thursday, 9:00 AM – 9:00 PM BST. Friday closed.',
        engagementTypes: ['Training', 'Coaching'],
        defaultEngagementType: 'Coaching',
        extraBlocks: []
      },
      contact: {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'Contact Office | MMR Rise',
        seoDescription: 'Contact the MMR Rise executive office in Dhaka.',
        hero: {
          eyebrow: 'Get In Touch',
          title: "Let's Start a Conversation",
          intro: 'Tell us what you are working on and we will reply within 1–2 working days. For coaching, the fastest route is a 20-minute Clarity Call.',
          primaryButton: { label: 'Book a Clarity Call', path: '/booking' },
          whatsappButton: { label: 'WhatsApp +880 1714 113030', path: 'https://wa.me/8801714113030' },
          emailButton: { label: 'Email contact@mmrrise.com', path: 'mailto:contact@mmrrise.com' }
        },
        office: {
          kicker: 'Executive Office',
          name: 'MMR Rise',
          person: 'Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM',
          locationsLabel: 'Locations:',
          emailLabel: 'Direct Email:',
          phoneLabel: 'Direct Phone / WhatsApp:',
          linkedinLabel: 'LinkedIn:',
          hoursLabel: 'Consultation Hours:'
        },
        bookingPrompt: {
          title: 'Need Direct Strategic Advice Immediately?',
          text: 'Skip the back-and-forth email scheduling and secure a direct paid discovery or consultation session with Mukhlesur Rahman on our calendar.',
          button: { label: 'Go to Consultation Booking Calendar', path: '/booking' }
        },
        formTitle: 'Send An Executive Message',
        extraBlocks: []
      },
      booking: {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'Paid Consultation Booking | MMR Rise',
        seoDescription: 'Book a 20-minute consultation with Mukhlesur Rahman, Saturday to Thursday.',
        hero: {
          eyebrow: '20-Minute Executive Advisory',
          title: 'Schedule a Consultation',
          intro: 'Select a 20-minute strategic advisory slot with Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM. Available Saturday to Thursday from 9:00 AM to 9:00 PM BST (Friday is closed).'
        },
        badges: ['Sat – Thu Working Days', '9:00 AM – 9:00 PM BST', '20-Minute Slots', 'Friday Closed'],
        extraBlocks: []
      },
      'coaching-sessions': {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'Coaching Sessions Store | MMR Rise',
        seoDescription: 'Buy a 1-on-1 virtual executive coaching session with Mukhlesur Rahman.',
        hero: {
          eyebrow: 'Virtual Coaching Store • SSLCommerz Enabled',
          title: 'Executive Coaching Sessions',
          intro: 'Purchase 1-on-1 virtual executive coaching sessions with Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM. Add to cart and complete your checkout securely via SSLCommerz.'
        },
        cartLabel: 'Cart',
        cartPath: '/checkout',
        checkoutLabel: 'Proceed to Checkout →',
        checkoutPath: '/checkout',
        extraBlocks: []
      },
      'training-portfolio': {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'Corporate Training Portfolio (24 Programs) | MMR Rise',
        seoDescription: '24 practical corporate training programs across leadership, execution, thinking, stakeholder skills, and communication.',
        hero: {
          eyebrow: 'Corporate Training Portfolio • 24 Programs',
          title: 'Corporate Training Programs',
          intro: 'Practical, tailored corporate training across 5 core areas: Leadership & People, Execution & Delivery, Thinking Skills, Business & Stakeholder Skills, and Communication. Delivered in English and Bangla.',
          primaryButton: { label: 'Request a Training Proposal →', path: '/contact?interest=Training' },
          secondaryButton: { label: 'Book Needs Diagnostic Call', path: '/booking' }
        },
        approachTitle: 'Our 5-Step Training Approach',
        approachSteps: [
          { title: '1. Diagnose First', desc: 'A short needs conversation with the sponsor and participants before content is fixed.' },
          { title: '2. Practice Over Lecture', desc: 'A third to a half of each session is exercises, role-plays and live work cases.' },
          { title: '3. Tools People Keep', desc: 'Every program leaves templates, checklists or frameworks used the very next week.' },
          { title: '4. Coaching Follow-Through', desc: 'Optional group or 1:1 coaching after the workshop to turn learning into changed behavior.' },
          { title: '5. Measured Outcomes', desc: 'Pre- and post-session self-assessment, plus a follow-up check with the sponsor.' }
        ],
        searchPlaceholder: 'Search 24 programs, modules, or outcomes...',
        proposalLabel: 'Request Proposal →',
        proposalPath: '/contact?interest=Training',
        extraBlocks: []
      },
      checkout: {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'Checkout | MMR Rise',
        seoDescription: 'Secure checkout for MMR Rise coaching sessions.',
        eyebrow: 'Secure Checkout',
        title: 'Cart & SSLCommerz Checkout',
        backLabel: '← Continue Browsing Coaching Sessions',
        backPath: '/coaching-sessions',
        emptyTitle: 'Your Cart Is Empty',
        emptyText: 'Explore our 1-on-1 Virtual Executive Coaching Session and add it to your cart to proceed with SSLCommerz checkout.',
        emptyButton: { label: 'Browse Coaching Sessions', path: '/coaching-sessions' },
        extraBlocks: []
      },
      payment: {
        builtin: true,
        layout: 'built-in',
        seoTitle: 'Payment Status | MMR Rise',
        seoDescription: 'Payment receipt for your MMR Rise order.',
        eyebrow: 'SSLCommerz Sandbox Receipt',
        successTitle: 'Payment Successful!',
        successText: 'Thank you for purchasing your Virtual Coaching Session with MMR Rise. Your order is confirmed.',
        failTitle: 'Payment Failed',
        failText: 'Your transaction could not be completed by the payment gateway. Please try again.',
        cancelTitle: 'Payment Cancelled',
        cancelText: 'You cancelled the SSLCommerz checkout session. Your cart items are still saved.',
        successButton: { label: 'Schedule Your Session Slot →', path: '/booking' },
        retryButton: { label: 'Return to Checkout', path: '/checkout' },
        backButton: { label: 'Back to Coaching Store', path: '/coaching-sessions' },
        extraBlocks: []
      }
    }
  };
}
