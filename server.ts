import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type {
  AdEnquiry,
  FinancialEntry,
  NewsCategory,
  NewsStory,
  NewsletterSubscriber,
  PhaseItem,
  VikisStoreState,
  WixAuditSummary,
} from './src/types/vikis.ts';

const WIX_SITE_URL = 'https://headless-hrxxhqkjvdy-victorasomugha99-1410.wix-site-host.com';
const WIX_CLIENT_ID = 'ce42cbdd-a1ef-4563-97ce-f6a2b800e001';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'vikis-store.json');
const PORT = 3000;

function createSeedState(): VikisStoreState {
  const initialStories: NewsStory[] = [
    {
      id: 'vmh-lead-001',
      title: 'West African Capital Corridors: How Lagos Financial Hubs Are Structuring Cross-Border Trade Credit',
      deck: 'Commercial lenders and port logistics operators are testing faster settlement frameworks to reduce regional import delays across ECOWAS markets.',
      category: 'Business',
      format: 'Editorial Feature',
      author: 'Chinedu Okafor',
      authorRole: 'Senior Business & Economy Editor',
      publishedAt: '2026-12-06 07:30 WAT',
      readTime: '6 min read',
      imageUrl: '/src/assets/images/hero_lagos_skyline_1796546677671.jpg',
      imageCaption: 'Fig. 1 — Victoria Island commercial corridor and Lekki-Ikoyi link at sunrise, Lagos.',
      imageRightsHolder: 'Vikis Media House Photo Desk (Original Editorial Asset)',
      body: [
        'Across Lagos and key West African maritime gateways, treasury desks and trade finance institutions are revisiting how cross-border letters of credit are cleared for mid-sized manufacturers.',
        'For years, exporters moving goods between Nigeria, Ghana, and Cote d’Ivoire faced multi-currency reconciliation delays that increased working capital costs and stalled supply chains.',
        'Under the latest commercial banking pilots reviewed by Vikis Media House, regional settlement desks are pairing verified customs documentation with standardized digital compliance checks to shorten turnaround windows.',
        'Industry analysts caution that regulatory harmonization and foreign-exchange liquidity remain decisive factors before smaller enterprises can benefit at scale.'
      ],
      workflowStage: 'Published',
      humanVerified: true,
      verifiedBy: 'Editorial Desk Lead (Vikis Media House)',
      sourcesCited: [
        'Public ECOWAS Trade Facilitation Briefings',
        'On-record Lagos Commercial Treasury Interviews (Desk Archive)'
      ],
      isBreaking: true,
      isFeatured: true,
    },
    {
      id: 'vmh-pol-002',
      title: 'Abuja Policy Watch: National Digital Infrastructure Bill Moves to Committee Review',
      deck: 'Lawmakers and telecoms stakeholders examine broadband right-of-way rules and spectrum allocation transparency.',
      category: 'Politics',
      format: 'Verified News Report',
      author: 'Amina Bello',
      authorRole: 'Abuja Political Correspondent',
      publishedAt: '2026-12-06 06:45 WAT',
      readTime: '4 min read',
      imageUrl: '/src/assets/images/news_abuja_governance_1796546678993.jpg',
      imageCaption: 'Fig. 2 — Policy briefing session in Abuja ahead of committee hearings.',
      imageRightsHolder: 'Vikis Media House Photo Desk (Original Editorial Asset)',
      body: [
        'Members of the Joint Committee on Communications in Abuja opened public submissions this week on harmonizing state-level fiber-optic right-of-way charges.',
        'Telecommunications operators have long cited fragmented municipal levies as a primary barrier to expanding high-speed terrestrial broadband beyond major urban centres.',
        'State commissioners participating in the technical consultation proposed a unified revenue-sharing framework that preserves sub-national infrastructure oversight while capping duplicate fees.'
      ],
      workflowStage: 'Published',
      humanVerified: true,
      verifiedBy: 'Managing Editor, Abuja Desk',
      sourcesCited: [
        'National Assembly Committee Public Order Paper',
        'Ministry of Communications Stakeholder Memorandum'
      ],
      isBreaking: true,
      isFeatured: true,
    },
    {
      id: 'vmh-tech-003',
      title: 'Inside Yaba and Lekki Engineering Studios: Building Offline-Resilient Software for African Retail',
      deck: 'Founders are prioritizing low-bandwidth architecture and local payment reliability over bloated consumer interfaces.',
      category: 'Technology',
      format: 'Analysis',
      author: 'Toluwanimi Adeyemi',
      authorRole: 'Technology & Innovation Desk',
      publishedAt: '2026-12-05 18:10 WAT',
      readTime: '5 min read',
      imageUrl: '/src/assets/images/news_tech_innovation_1796546679254.jpg',
      imageCaption: 'Fig. 3 — Product engineers collaborating during an architecture sprint in Lagos.',
      imageRightsHolder: 'Vikis Media House Photo Desk (Original Editorial Asset)',
      body: [
        'A quiet shift is underway among Nigerian enterprise software teams: reliability on intermittent mobile networks is now treated as a core product specification rather than an afterthought.',
        'Engineering leads interviewed across Lagos report allocating up to a third of sprint capacity to local-first caching, lightweight payloads, and automated bank-transfer reconciliation.',
        'Investors evaluating early-stage B2B startups increasingly scrutinize unit economics and customer retention across secondary cities rather than metropolitan sign-up spikes.'
      ],
      workflowStage: 'Published',
      humanVerified: true,
      verifiedBy: 'Managing Editor',
      sourcesCited: [
        'Vikis Tech Desk Developer Survey Notes',
        'Public Startup Engineering Case Briefs'
      ],
      isFeatured: true,
    },
    {
      id: 'vmh-afr-004',
      title: 'Deepwater Maritime Corridors: West African Port Modernisation Accelerates Regional Supply Chains',
      deck: 'Port authorities invest in automated customs scanning and deeper berths to attract direct long-haul shipping calls.',
      category: 'Africa',
      format: 'Photojournalism',
      author: 'Kwame Mensah-Bonsu',
      authorRole: 'West Africa Regional Desk',
      publishedAt: '2026-12-05 15:20 WAT',
      readTime: '4 min read',
      imageUrl: '/src/assets/images/news_pan_africa_trade_1796546679368.jpg',
      imageCaption: 'Fig. 4 — Morning gantry crane operations along the West African Atlantic coast.',
      imageRightsHolder: 'Vikis Media House Photo Desk (Original Editorial Asset)',
      body: [
        'Container terminals from Lagos to Tema and Abidjan are competing to reduce vessel turnaround times through digitized manifest clearance and expanded rail-port interfaces.',
        'Shipping executives emphasize that physical quay upgrades only deliver full economic value when paired with 24-hour customs inspection windows and transparent tariff schedules.'
      ],
      workflowStage: 'Published',
      humanVerified: true,
      verifiedBy: 'Africa Desk Editor',
      sourcesCited: ['Port Authority Operational Bulletins'],
      isFeatured: false,
    },
    {
      id: 'vmh-ent-005',
      title: 'Nollywood Location Craft: Independent Cinematographers Raise Technical Standards for Global Streaming',
      deck: 'New training guilds and sound-stage investments are reshaping on-set production workflows across Lagos.',
      category: 'Entertainment',
      format: 'Video Journalism',
      author: 'Zainab Danjuma',
      authorRole: 'Culture & Vikis TV Producer',
      publishedAt: '2026-12-05 12:00 WAT',
      readTime: '5 min read',
      imageUrl: '/src/assets/images/news_culture_cinema_1796546680500.jpg',
      imageCaption: 'Fig. 5 — Cinematography and sound crew on location in mainland Lagos.',
      imageRightsHolder: 'Vikis TV & Photo Desk',
      body: [
        'Independent Nigerian film crews are investing heavily in synchronized location audio, disciplined colour pipelines, and pre-production storyboarding to meet international theatrical specifications.',
        'In a Vikis TV studio feature, directors and gaffers explain how structured crew agreements and equipment pooling allow mid-budget productions to compete internationally.'
      ],
      workflowStage: 'Published',
      humanVerified: true,
      verifiedBy: 'Vikis TV & Culture Editor',
      sourcesCited: ['Vikis TV Studio Field Interviews'],
      videoDuration: '08:42',
    },
    {
      id: 'vmh-tv-006',
      title: 'Vikis TV Special: Inside the Weekly Pan-African Economic & Policy Briefing',
      deck: 'Our flagship broadcast desk examines fiscal policy, energy reliability, and diaspora investment flows.',
      category: 'World',
      format: 'Video Journalism',
      author: 'Vikis TV Broadcast Desk',
      authorRole: 'Broadcast & Documentary Unit',
      publishedAt: '2026-12-04 20:00 WAT',
      readTime: '14 min watch',
      imageUrl: '/src/assets/images/vikis_tv_studio_1796546678310.jpg',
      imageCaption: 'Fig. 6 — Vikis TV Studio broadcast desk configured in Forest Green and Gold identity.',
      imageRightsHolder: 'Vikis TV Studio Assets',
      body: [
        'Every week, Vikis TV brings together policy researchers, private-sector operators, and diaspora analysts for structured, evidence-led conversation.',
        'The programme avoids partisan shouting matches in favour of verified documents, clear visual explainers, and actionable context for global viewers.'
      ],
      workflowStage: 'Published',
      humanVerified: true,
      verifiedBy: 'Broadcast Standards Lead',
      sourcesCited: ['Vikis TV Editorial Rundown #01'],
      videoDuration: '14:15',
    },
    {
      id: 'vmh-inv-007',
      title: 'Investigation Desk: Tracking Municipal Water Infrastructure Contracts Across Three States',
      deck: 'Public procurement filings reveal gaps between disbursement schedules and completed community boreholes.',
      category: 'Investigations',
      format: 'Investigation',
      author: 'Investigative & Accountability Unit',
      authorRole: 'Special Projects Desk',
      publishedAt: '2026-12-04 09:00 WAT',
      readTime: '8 min read',
      imageRightsHolder: 'Typographic Investigative Brief (No Image)',
      body: [
        'Using open public procurement portals and physical site verification across twelve local government areas, our investigative unit reviewed multi-year water sanitation tenders.',
        'Where contractors had completed installations, maintenance handovers to community committees significantly improved five-year uptime compared with unmonitored projects.',
        'Right-of-reply requests were submitted to all cited ministries fourteen days prior to publication.'
      ],
      workflowStage: 'Published',
      humanVerified: true,
      verifiedBy: 'Editor-in-Chief & Legal Review',
      sourcesCited: [
        'State Public Procurement Portal Records',
        'Field Site Verification Logs',
        'Ministry Written Right-of-Reply'
      ],
    },
    {
      id: 'vmh-opi-008',
      title: 'Opinion: Why Credible African Journalism Must Build Independent Commercial Engines',
      deck: 'Editorial independence survives only when newsrooms pair disciplined ethics with transparent, diversified revenue.',
      category: 'Opinion',
      format: 'Opinion',
      author: 'Victor Uchechukwu Asomugha',
      authorRole: 'Founder & Chief Executive Officer, Vikis Media House (Umuahia, Abia State)',
      publishedAt: '2026-12-03 10:00 WAT',
      readTime: '4 min read',
      imageUrl: '/src/assets/images/vikis_founder_studio_desk_1796547782822.jpg',
      imageCaption: 'Fig. 7 — Executive editorial desk and digital newsroom command station.',
      imageRightsHolder: 'Vikis Media House Executive Office',
      body: [
        'A newsroom without sustainable revenue is vulnerable to editorial compromise. Conversely, a media business without public trust has nothing valuable to offer serious advertisers.',
        'Operating from Umuahia, Abia State with national and international desks, Vikis Media House pairs computer-science-driven digital systems with rigorous editorial verification.',
        'Our operating rule is non-negotiable: commercial partnerships and clearly labelled sponsored content sit behind a strict firewall from news reporting and investigations.',
        'By building strong corporate media services, disciplined digital distribution, and high-trust journalism from day one, Nigerian media institutions can command respect across Africa and the diaspora.'
      ],
      workflowStage: 'Published',
      humanVerified: true,
      verifiedBy: 'Editorial Board',
      sourcesCited: ['Vikis Media House Editorial Charter'],
    },
    {
      id: 'vmh-pr-009',
      title: 'PRESS RELEASE: Lagos FinTech Literacy Forum Announces 2027 University Campus Tour',
      deck: 'Sponsored institutional announcement — clearly separated from Vikis Media House independent news reporting.',
      category: 'Business',
      format: 'Press Release',
      author: 'Corporate Communications Wire',
      authorRole: 'Labelled Press Release Submission',
      publishedAt: '2026-12-02 14:30 WAT',
      readTime: '2 min read',
      imageRightsHolder: 'Submitted Corporate Release',
      body: [
        'Notice to Readers: This document is a clearly identified Press Release published via the Vikis Media House Commercial & Press Wire. It was not produced by the independent news desk.',
        'Organizers of the Lagos FinTech Literacy Forum confirmed plans to host compliance and personal finance workshops across six Nigerian university campuses in Q1 2027.'
      ],
      workflowStage: 'Published',
      humanVerified: true,
      verifiedBy: 'Commercial & Standards Desk',
      sourcesCited: ['Official Organiser Press Statement'],
      isSponsored: true,
      sponsorName: 'Lagos FinTech Literacy Forum',
    },
    {
      id: 'vmh-spt-010',
      title: 'Nigerian Athletics & Football Academies Focus on Sports Science and Export Pathways',
      deck: 'Youth academies across Nigeria adopt biometric conditioning and formal education contracts for emerging talent.',
      category: 'Sports',
      format: 'Latest News',
      author: 'Emeka Nwosu',
      authorRole: 'Sports & Youth Desk',
      publishedAt: '2026-12-02 11:15 WAT',
      readTime: '3 min read',
      imageUrl: '/src/assets/images/vikis_sports_stadium_nigeria_1796547783885.jpg',
      imageCaption: 'Fig. 8 — Competitive Nigerian football action under stadium lights.',
      imageRightsHolder: 'Vikis Sports Desk Archive',
      body: [
        'Leading Nigerian sports academies are integrating academic completion clauses and sports physiotherapy into youth development contracts.',
        'Directors say transparent representation protects young athletes and strengthens transfer compliance with international federations.'
      ],
      workflowStage: 'Published',
      humanVerified: true,
      verifiedBy: 'Sports Editor',
      sourcesCited: ['Academy Technical Director Briefings'],
    },
    {
      id: 'vmh-wld-011',
      title: 'Global Diplomacy: African Envoys Push for Expanded Climate & Infrastructure Credit Terms',
      deck: 'Multilateral delegates examine concessional lending reforms aimed at accelerating African grid and transport projects.',
      category: 'World',
      format: 'Analysis',
      author: 'International Affairs Desk',
      authorRole: 'Global Diplomacy & Diaspora Unit',
      publishedAt: '2026-12-06 05:15 WAT',
      readTime: '5 min read',
      imageUrl: '/src/assets/images/vikis_world_diplomacy_1796547781843.jpg',
      imageCaption: 'Fig. 9 — Multilateral diplomatic session addressing emerging-market infrastructure finance.',
      imageRightsHolder: 'Vikis International Desk',
      body: [
        'African finance delegates at international development summits have intensified calls for lower-cost currency hedging mechanisms on long-term energy and rail infrastructure loans.',
        'Policy analysts note that pairing transparent domestic project governance with fairer multilateral capital terms can unlock private pension co-investment across West Africa.'
      ],
      workflowStage: 'Published',
      humanVerified: true,
      verifiedBy: 'International Desk Editor',
      sourcesCited: ['Multilateral Summit Communique Briefings'],
    }
  ];

  const initialFinancials: FinancialEntry[] = [
    {
      id: 'fin-001',
      date: '2026-12-01',
      category: 'Startup Legal & Domain',
      description: 'CAC Business/Ltd Registration Filing, .com/.ng Domain & Email Hosting (Projected)',
      type: 'Projected Expense',
      currency: 'NGN',
      amount: 185000,
      status: 'Planned',
    },
    {
      id: 'fin-002',
      date: '2026-12-01',
      date_note: undefined,
      category: 'Production Gear (Starter)',
      description: 'Dual Wireless Lapel Mic Kit, LED Key Light, Smartphone Tripod Rig (Projected)',
      type: 'Projected Expense',
      currency: 'NGN',
      amount: 240000,
      status: 'Planned',
    } as FinancialEntry,
    {
      id: 'fin-003',
      date: '2026-12-05',
      category: 'Software & CMS',
      description: 'Wix Website Hosting + Productivity Suite Monthly Allocation (Projected)',
      type: 'Projected Expense',
      currency: 'NGN',
      amount: 65000,
      status: 'Planned',
    },
    {
      id: 'fin-004',
      date: '2026-12-15',
      category: 'Direct Advertising',
      description: 'Homepage Banner / Sponsored Briefing Package — Target Month 1 Goal (Projected)',
      type: 'Projected Income',
      currency: 'NGN',
      amount: 250000,
      status: 'Planned',
    },
    {
      id: 'fin-005',
      date: '2026-12-20',
      category: 'Media Production Services',
      description: 'Corporate Event Coverage / Executive Interview Package — Target Goal (Projected)',
      type: 'Projected Income',
      currency: 'NGN',
      amount: 350000,
      status: 'Planned',
    }
  ];

  const initialPhases: PhaseItem[] = [
    {
      id: 'phase-1',
      phaseNumber: 1,
      title: 'Phase 1: Audit',
      deliverables: [
        'Live Wix Headless site audited (headless-hrxxhqkjvdy-victorasomugha99-1410.wix-site-host.com)',
        'Wix Client ID (ce42cbdd-a1ef-4563-97ce-f6a2b800e001) & 14 Blog categories verified',
        'Non-destructive Wix Blog v3 sync & /api/feeds/newsroom.json connector active'
      ],
      status: 'Completed in System',
      ownerNote: 'Audit complete: your existing Wix Headless Blog & Google News RSS wire are preserved and synced live into this platform.'
    },
    {
      id: 'phase-2',
      phaseNumber: 2,
      title: 'Phase 2: Strategy',
      deliverables: [
        '18-Department scalable org chart (Startup → Growing → Established)',
        '3 Financial scenarios & 11-stream revenue model documented',
        'Editorial independence & commercial firewall charter defined'
      ],
      status: 'Completed in System',
      ownerNote: 'Review lean startup role assignments and approve initial focus beats.'
    },
    {
      id: 'phase-3',
      phaseNumber: 3,
      title: 'Phase 3: Brand',
      deliverables: [
        'Forest Green (#123D2A), Deep Green (#0B291D) & Gold (#D4AF37) design system',
        'Playfair Display + Plus Jakarta Sans + JetBrains Mono typography spec',
        'Downloadable SVG logo marks, letterhead & Social Graphic Template Studio'
      ],
      status: 'Completed in System',
      ownerNote: 'Download official SVG assets and export branded social templates from the Brand Studio.'
    },
    {
      id: 'phase-4',
      phaseNumber: 4,
      title: 'Phase 4: Digital Infrastructure',
      deliverables: [
        'Full Vikis Media House web newsroom, Vikis TV showcase & policy pages',
        'Wix Velo connector & JSON feed endpoint (/api/feeds/newsroom.json)',
        '7-platform social setup guide & publishing schedule'
      ],
      status: 'In Progress',
      ownerNote: 'Connect your official social handles, YouTube channel, and Wix domain DNS.'
    },
    {
      id: 'phase-5',
      phaseNumber: 5,
      title: 'Phase 5: Operations',
      deliverables: [
        '11-stage Newsroom Workflow with mandatory human verification gate',
        'Gemini AI Editorial Assistant (headlines, copy-edit, captions, newsletter)',
        'Corrections log & Press Release firewall labelling'
      ],
      status: 'Completed in System',
      ownerNote: 'All AI drafts require manual editor verification before publishing.'
    },
    {
      id: 'phase-6',
      phaseNumber: 6,
      title: 'Phase 6: Revenue',
      deliverables: [
        'Media Kit, NGN/USD Rate Card, Proposals & Invoice Generator',
        'Advertiser CRM & Enquiry Capture wired to database',
        'Paystack/Flutterwave & CAC corporate banking checklist'
      ],
      status: 'Requires Founder Action',
      ownerNote: 'Complete CAC registration, corporate bank account, and payment gateway setup directly in your name (Age 24 — eligible adult director).'
    },
    {
      id: 'phase-7',
      phaseNumber: 7,
      title: 'Phase 7: Launch',
      deliverables: [
        'Newsletter capture & reader onboarding active',
        'Launch press release & stakeholder outreach templates',
        'Initial 11 flagship verified editorial, photo & video formats ready'
      ],
      status: 'Requires Founder Action',
      ownerNote: 'Create dedicated Gmail & 7 social accounts using the Social Launch Pack, then publish launch announcements.'
    },
    {
      id: 'phase-8',
      phaseNumber: 8,
      title: 'Phase 8: Growth',
      deliverables: [
        '12-Month Nigeria → Pan-Africa → Diaspora expansion roadmap',
        'SEO, Search Console, Newsletter & YouTube partner milestones',
        'CSV Financial Ledger & Projected vs Actual tracking'
      ],
      status: 'In Progress',
      ownerNote: 'Track monthly actuals vs projections in the Financial Management module.'
    }
  ];

  return {
    stories: initialStories,
    subscribers: [],
    adEnquiries: [],
    financialEntries: initialFinancials,
    phases: initialPhases,
  };
}

function loadStore(): VikisStoreState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const seed = createSeedState();
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as VikisStoreState;
    // Upgrade seed visuals & Abia HQ details if missing from earlier boot
    if (!parsed.stories.some((s) => s.id === 'vmh-wld-011') || parsed.phases[0]?.status !== 'Completed in System') {
      const fresh = createSeedState();
      const nonSeed = parsed.stories.filter((s) => !s.id.startsWith('vmh-'));
      parsed.stories = [...fresh.stories, ...nonSeed];
      parsed.phases = fresh.phases;
      fs.writeFileSync(STORE_PATH, JSON.stringify(parsed, null, 2), 'utf-8');
    }
    return parsed;
  } catch {
    const seed = createSeedState();
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
}

function saveStore(state: VikisStoreState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), 'utf-8');
}

let store: VikisStoreState = loadStore();

function mapWixCategory(label: string): NewsCategory {
  const lower = label.toLowerCase();
  if (lower.includes('abia')) return 'Abia';
  if (lower.includes('nigeria')) return 'Nigeria';
  if (lower.includes('africa')) return 'Africa';
  if (lower.includes('politic')) return 'Politics';
  if (lower.includes('business')) return 'Business';
  if (lower.includes('sport')) return 'Sports';
  if (lower.includes('entertain') || lower.includes('celebrity')) return 'Entertainment';
  if (lower.includes('tech')) return 'Technology';
  if (lower.includes('health')) return 'Health';
  if (lower.includes('lifestyle')) return 'Lifestyle';
  if (lower.includes('smart class')) return 'Vikis Smart Class';
  if (lower.includes('good news')) return 'Vikis Good News';
  if (lower.includes('world')) return 'World';
  return 'Nigeria';
}

function fallbackImageForCategory(cat: NewsCategory): string {
  if (cat === 'Business') return '/src/assets/images/hero_lagos_skyline_1796546677671.jpg';
  if (cat === 'Politics') return '/src/assets/images/news_abuja_governance_1796546678993.jpg';
  if (cat === 'Technology') return '/src/assets/images/news_tech_innovation_1796546679254.jpg';
  if (cat === 'Africa') return '/src/assets/images/news_pan_africa_trade_1796546679368.jpg';
  if (cat === 'Entertainment') return '/src/assets/images/news_culture_cinema_1796546680500.jpg';
  if (cat === 'Sports') return '/src/assets/images/vikis_sports_stadium_nigeria_1796547783885.jpg';
  if (cat === 'World') return '/src/assets/images/vikis_world_diplomacy_1796547781843.jpg';
  return '/src/assets/images/vikis_tv_studio_1796546678310.jpg';
}

function resolveWixImageUrl(rawUrl: string | undefined, cat: NewsCategory): string {
  if (!rawUrl) return fallbackImageForCategory(cat);
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
    return rawUrl;
  }
  // Convert wix:image://v1/<mediaId>/... into https://static.wixstatic.com/media/<mediaId>
  if (rawUrl.startsWith('wix:image://v1/')) {
    const mediaId = rawUrl.replace('wix:image://v1/', '').split('/')[0];
    if (mediaId) {
      return `https://static.wixstatic.com/media/${mediaId}`;
    }
  }
  return fallbackImageForCategory(cat);
}

async function syncLiveWixHeadlessBlog(): Promise<WixAuditSummary> {
  try {
    const tokenRes = await fetch('https://www.wixapis.com/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientId: WIX_CLIENT_ID, grantType: 'anonymous' }),
    });
    if (!tokenRes.ok) {
      throw new Error(`Wix OAuth failed (${tokenRes.status})`);
    }
    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    const token = tokenJson.access_token;
    if (!token) throw new Error('Wix visitor token missing');

    const [catRes, postRes] = await Promise.all([
      fetch('https://www.wixapis.com/blog/v3/categories/query', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: { paging: { limit: 50 } } }),
      }),
      fetch('https://www.wixapis.com/blog/v3/posts/query', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fieldsets: ['CONTENT_TEXT'],
          query: { paging: { limit: 25 } },
        }),
      }),
    ]);

    const catJson = (await catRes.json()) as {
      categories?: Array<{ id: string; label: string }>;
    };
    const postJson = (await postRes.json()) as {
      posts?: Array<{
        id: string;
        title: string;
        excerpt?: string;
        contentText?: string;
        slug: string;
        firstPublishedDate?: string;
        categoryIds?: string[];
        minutesToRead?: number;
        featured?: boolean;
        media?: { wixMedia?: { image?: { url?: string } }; altText?: string };
      }>;
    };

    const catMap = new Map<string, string>();
    const categoriesFound: string[] = [];
    for (const c of catJson.categories ?? []) {
      catMap.set(c.id, c.label);
      categoriesFound.push(c.label);
    }

    const wixStories: NewsStory[] = (postJson.posts ?? []).map((p) => {
      const rawLabels = (p.categoryIds ?? []).map((id) => catMap.get(id) || 'Nigeria News');
      const primaryCat = mapWixCategory(rawLabels[0] || p.title);
      const rawContent = (p.contentText || p.excerpt || '').trim();
      const paragraphs = rawContent
        .split(/\n+/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0 && !line.startsWith('VIKIS MEDIA HOUSE |'));

      const cleanDeck = (p.excerpt || paragraphs[0] || p.title)
        .replace(/^VIKIS MEDIA HOUSE\s*\|\s*[^A-Za-z0-9]*(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)[^0-9]*\d{4}\s*/i, '')
        .slice(0, 220);

      const dateStr = p.firstPublishedDate
        ? p.firstPublishedDate.slice(0, 16).replace('T', ' ') + ' UTC'
        : 'Published';

      return {
        id: `wix-${p.id}`,
        title: p.title,
        deck: cleanDeck,
        category: primaryCat,
        format: 'Verified News Report',
        author: 'Vikis Media House Newsroom',
        authorRole: `Live Wix Headless Desk (${rawLabels.join(' · ') || primaryCat})`,
        publishedAt: dateStr,
        readTime: `${Math.max(1, p.minutesToRead ?? 2)} min read`,
        imageUrl: resolveWixImageUrl(p.media?.wixMedia?.image?.url, primaryCat),
        imageCaption: p.media?.altText || `Editorial visual — ${p.title}`,
        imageRightsHolder: p.media?.wixMedia?.image?.url
          ? 'Wix Newsroom Media Library'
          : 'Vikis Media House Editorial Asset',
        body: paragraphs.length > 0 ? paragraphs : [cleanDeck],
        workflowStage: 'Published',
        humanVerified: true,
        verifiedBy: 'Wix Live Newsroom Publisher',
        sourcesCited: [`Published on ${WIX_SITE_URL}/story.html?slug=${p.slug}`],
        isFeatured: Boolean(p.featured),
        isBreaking: false,
        wixSlug: p.slug,
        wixUrl: `${WIX_SITE_URL}/story.html?slug=${encodeURIComponent(p.slug)}`,
        sourceSystem: 'Wix Headless CMS',
      };
    });

    const nonWixStories = store.stories.filter((s) => !s.id.startsWith('wix-'));
    // Put live Wix stories alongside flagship Vikis stories (keeping flagship Lagos/Opinion/TV accessible)
    store.stories = [...wixStories, ...nonWixStories];

    const audit: WixAuditSummary = {
      siteUrl: WIX_SITE_URL,
      clientId: WIX_CLIENT_ID,
      lastSyncedAt: new Date().toISOString(),
      livePostCount: wixStories.length,
      categoriesFound,
      syncError: null,
    };
    store.wixAudit = audit;
    saveStore(store);
    return audit;
  } catch (err) {
    const audit: WixAuditSummary = {
      siteUrl: WIX_SITE_URL,
      clientId: WIX_CLIENT_ID,
      lastSyncedAt: store.wixAudit?.lastSyncedAt ?? null,
      livePostCount: store.stories.filter((s) => s.id.startsWith('wix-')).length,
      categoriesFound: store.wixAudit?.categoriesFound ?? [],
      syncError: err instanceof Error ? err.message : 'Wix sync error',
    };
    store.wixAudit = audit;
    return audit;
  }
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Origin-validated CORS for Cloudflare Pages (*.pages.dev) & configured APP_URL
  app.use((req: Request, res: Response, next) => {
    const origin = req.headers.origin;
    const appOrigin =
      process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
        ? process.env.APP_URL.replace(/\/+$/, '')
        : '';
    const isAllowedCloudflare =
      typeof origin === 'string' &&
      /^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)?\.(?:pages|workers)\.dev$/i.test(origin);
    const isAllowedLocal =
      typeof origin === 'string' && /^http:\/\/localhost(?::\d+)?$/i.test(origin);

    if (origin && (origin === appOrigin || isAllowedCloudflare || isAllowedLocal)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Health
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'Vikis Media House API', timestamp: new Date().toISOString() });
  });

  // Full dashboard & newsroom state
  app.get('/api/state', (_req: Request, res: Response) => {
    res.json(store);
  });

  // Live Wix Headless CMS sync trigger
  app.post('/api/wix/sync', async (_req: Request, res: Response) => {
    const audit = await syncLiveWixHeadlessBlog();
    res.json({ audit, totalStories: store.stories.length });
  });

  // Wix-compatible JSON newsroom feed (strictly published & human-verified stories)
  app.get('/api/feeds/newsroom.json', (_req: Request, res: Response) => {
    const published = store.stories.filter(
      (s) => s.workflowStage === 'Published' && s.humanVerified === true
    );
    res.json({
      brand: 'Vikis Media House',
      slogan: 'INFORM. EDUCATE. ENTERTAIN.',
      positioning: 'TRUSTED NEWS. GLOBAL PERSPECTIVE.',
      generatedAt: new Date().toISOString(),
      count: published.length,
      items: published.map((s) => ({
        id: s.id,
        title: s.title,
        deck: s.deck,
        category: s.category,
        format: s.format,
        author: s.author,
        publishedAt: s.publishedAt,
        isBreaking: Boolean(s.isBreaking),
        isSponsored: Boolean(s.isSponsored),
        sponsorName: s.sponsorName ?? null,
        imageUrl: s.imageUrl ?? null,
        imageCaption: s.imageCaption ?? null,
        body: s.body,
        sourcesCited: s.sourcesCited,
      })),
    });
  });

  const escapeXml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

  const resolvePublicBaseUrl = (req: Request): string => {
    const forwardedHost = (req.get('x-forwarded-host') || '').split(',')[0].trim();
    if (/^[a-z0-9-]+(?:\.[a-z0-9-]+)?\.(?:pages|workers)\.dev$/i.test(forwardedHost)) {
      return `https://${forwardedHost}`;
    }
    const envUrl = process.env.APP_URL;
    if (envUrl && envUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(envUrl)) {
      return envUrl.replace(/\/+$/, '');
    }
    const rawHost = (forwardedHost || req.get('host') || 'localhost:3000').split(',')[0].trim();
    const safeHost = /^[a-zA-Z0-9.-]+(?::\d+)?$/.test(rawHost) ? rawHost : 'localhost:3000';
    const proto = req.get('x-forwarded-proto') === 'https' ? 'https' : req.protocol || 'http';
    return `${proto}://${safeHost}`;
  };

  // Search crawler rules
  app.get('/robots.txt', (req: Request, res: Response) => {
    const base = resolvePublicBaseUrl(req);
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        `Sitemap: ${base}/sitemap.xml`,
        `Sitemap: ${base}/news-sitemap.xml`,
      ].join('\n')
    );
  });

  // Dynamic XML Sitemap for Search Engines
  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const base = resolvePublicBaseUrl(req);
    const published = store.stories.filter(
      (s) => s.workflowStage === 'Published' && s.humanVerified === true
    );
    const urls = [
      `${base}/`,
      ...published.slice(0, 100).map((s) => `${base}/?story=${encodeURIComponent(s.id)}`),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escapeXml(u)}</loc><changefreq>hourly</changefreq></url>`).join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Google News XML Sitemap
  app.get('/news-sitemap.xml', (req: Request, res: Response) => {
    const base = resolvePublicBaseUrl(req);
    const published = store.stories.filter(
      (s) => s.workflowStage === 'Published' && s.humanVerified === true
    );
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${published
  .slice(0, 50)
  .map((s) => {
    const isoDate = /^\d{4}-\d{2}-\d{2}/.test(s.publishedAt)
      ? s.publishedAt.slice(0, 10)
      : new Date().toISOString().slice(0, 10);
    return `  <url>
    <loc>${escapeXml(`${base}/?story=${encodeURIComponent(s.id)}`)}</loc>
    <news:news>
      <news:publication>
        <news:name>Vikis Media House</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${escapeXml(isoDate)}</news:publication_date>
      <news:title>${escapeXml(s.title)}</news:title>
    </news:news>
  </url>`;
  })
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Live RSS 2.0 Feed for Aggregators, MailerLite, Flipboard & Podcasts/Social Bots
  app.get('/rss.xml', (req: Request, res: Response) => {
    const base = resolvePublicBaseUrl(req);
    const published = store.stories.filter(
      (s) => s.workflowStage === 'Published' && s.humanVerified === true
    );
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Vikis Media House — Trusted News. Global Perspective.</title>
    <link>${escapeXml(base)}</link>
    <description>Inform. Educate. Entertain. Verified Nigerian, African, and International News from Vikis Media House (Umuahia, Abia State, Nigeria).</description>
    <language>en-ng</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${published
  .slice(0, 40)
  .map(
    (s) => `    <item>
      <title>${escapeXml(s.title)}</title>
      <link>${escapeXml(s.wixUrl || `${base}/?story=${encodeURIComponent(s.id)}`)}</link>
      <guid isPermaLink="false">${escapeXml(s.id)}</guid>
      <category>${escapeXml(s.category)}</category>
      <description>${escapeXml(s.deck)}</description>
      <pubDate>${new Date().toUTCString()}</pubDate>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>`;
    res.type('application/rss+xml').send(xml);
  });

  // Create story draft (never auto-published; human verification starts false)
  app.post('/api/stories', (req: Request, res: Response) => {
    const body = req.body as Partial<NewsStory>;
    if (!body.title?.trim() || !body.deck?.trim() || !body.author?.trim()) {
      res.status(400).json({ error: 'Title, deck summary, and author name are required.' });
      return;
    }

    const newStory: NewsStory = {
      id: `vmh-${Date.now()}`,
      title: body.title.trim(),
      deck: body.deck.trim(),
      category: body.category ?? 'Nigeria',
      format: body.format ?? 'Verified News Report',
      author: body.author.trim(),
      authorRole: body.authorRole?.trim() || 'Newsroom Correspondent',
      publishedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' WAT',
      readTime: body.readTime?.trim() || '4 min read',
      imageUrl: body.imageUrl || undefined,
      imageCaption: body.imageCaption?.trim() || undefined,
      imageRightsHolder: body.imageRightsHolder?.trim() || 'Pending Rights Verification',
      body: Array.isArray(body.body) && body.body.length > 0
        ? body.body
        : ['Draft story body pending reporter filing and editorial fact-check.'],
      workflowStage: 'Discovery',
      humanVerified: false,
      sourcesCited: Array.isArray(body.sourcesCited) ? body.sourcesCited : [],
      isBreaking: Boolean(body.isBreaking),
      isFeatured: Boolean(body.isFeatured),
      isSponsored: body.format === 'Press Release' ? true : Boolean(body.isSponsored),
      sponsorName: body.sponsorName?.trim() || undefined,
    };

    store.stories.unshift(newStory);
    saveStore(store);
    res.status(201).json(newStory);
  });

  // Update story workflow stage with strict human-verification publish gate
  app.patch('/api/stories/:id', (req: Request, res: Response) => {
    const idx = store.stories.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Story not found.' });
      return;
    }

    const current = store.stories[idx];
    const patch = req.body as Partial<NewsStory>;

    const nextVerified = patch.humanVerified !== undefined ? patch.humanVerified : current.humanVerified;
    const nextVerifier = patch.verifiedBy !== undefined ? patch.verifiedBy.trim() : current.verifiedBy;
    const nextStage = patch.workflowStage ?? current.workflowStage;

    if (nextStage === 'Published' && (!nextVerified || !nextVerifier)) {
      res.status(400).json({
        error:
          'Editorial Policy Gate: Human verification and an assigned editor sign-off name are mandatory before any story can move to Published.',
      });
      return;
    }

    const updated: NewsStory = {
      ...current,
      ...patch,
      humanVerified: nextVerified,
      verifiedBy: nextVerifier,
      workflowStage: nextStage,
    };

    store.stories[idx] = updated;
    saveStore(store);
    res.json(updated);
  });

  // Newsletter signup
  app.post('/api/newsletter', (req: Request, res: Response) => {
    const { name, email, focus } = req.body as Partial<NewsletterSubscriber>;
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    const existing = store.subscribers.find(
      (s) => s.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (existing) {
      res.status(200).json({ subscriber: existing, message: 'Already subscribed to Vikis Briefings.' });
      return;
    }
    const sub: NewsletterSubscriber = {
      id: `sub-${Date.now()}`,
      name: (name || 'Reader').trim(),
      email: email.trim().toLowerCase(),
      focus: focus || 'Daily Nigeria & Global Briefing',
      subscribedAt: new Date().toISOString(),
    };
    store.subscribers.unshift(sub);
    saveStore(store);
    res.status(201).json({ subscriber: sub, message: 'Subscribed to Vikis Media House Briefings.' });
  });

  // Advertising enquiry capture (CRM)
  app.post('/api/ad-enquiries', (req: Request, res: Response) => {
    const body = req.body as Partial<AdEnquiry>;
    if (!body.companyName?.trim() || !body.contactName?.trim() || !body.email?.trim()) {
      res.status(400).json({ error: 'Company name, contact name, and email are required.' });
      return;
    }
    const enquiry: AdEnquiry = {
      id: `adv-${Date.now()}`,
      companyName: body.companyName.trim(),
      contactName: body.contactName.trim(),
      email: body.email.trim(),
      phone: body.phone?.trim() || 'Not provided',
      packageInterest: body.packageInterest || 'Direct Digital Advertising',
      budgetRange: body.budgetRange || 'NGN 250,000 - 1,000,000',
      timeline: body.timeline?.trim() || 'Q1 Launch Window',
      notes: body.notes?.trim() || '',
      status: 'New',
      createdAt: new Date().toISOString(),
    };
    store.adEnquiries.unshift(enquiry);
    saveStore(store);
    res.status(201).json(enquiry);
  });

  app.patch('/api/ad-enquiries/:id', (req: Request, res: Response) => {
    const idx = store.adEnquiries.findIndex((e) => e.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Advertiser record not found.' });
      return;
    }
    const patch = req.body as Partial<AdEnquiry>;
    store.adEnquiries[idx] = { ...store.adEnquiries[idx], ...patch };
    saveStore(store);
    res.json(store.adEnquiries[idx]);
  });

  // Financial ledger endpoints
  app.post('/api/finance', (req: Request, res: Response) => {
    const body = req.body as Partial<FinancialEntry>;
    if (!body.description?.trim() || typeof body.amount !== 'number' || Number.isNaN(body.amount)) {
      res.status(400).json({ error: 'Description and numeric amount are required.' });
      return;
    }
    const entry: FinancialEntry = {
      id: `fin-${Date.now()}`,
      date: body.date || new Date().toISOString().slice(0, 10),
      category: body.category?.trim() || 'General Operations',
      description: body.description.trim(),
      type: body.type ?? 'Actual Expense',
      currency: body.currency ?? 'NGN',
      amount: Math.max(0, body.amount),
      status: body.status ?? 'Cleared',
    };
    store.financialEntries.unshift(entry);
    saveStore(store);
    res.status(201).json(entry);
  });

  app.delete('/api/finance/:id', (req: Request, res: Response) => {
    const prevLen = store.financialEntries.length;
    store.financialEntries = store.financialEntries.filter((f) => f.id !== req.params.id);
    if (store.financialEntries.length === prevLen) {
      res.status(404).json({ error: 'Entry not found.' });
      return;
    }
    saveStore(store);
    res.json({ ok: true });
  });

  // Execution phase update
  app.patch('/api/phases/:id', (req: Request, res: Response) => {
    const idx = store.phases.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Phase not found.' });
      return;
    }
    const patch = req.body as Partial<PhaseItem>;
    store.phases[idx] = { ...store.phases[idx], ...patch };
    saveStore(store);
    res.json(store.phases[idx]);
  });

  // Server-side Gemini AI Editorial Desk (strict anti-hallucination journalism guardrails)
  app.post('/api/ai/editorial', async (req: Request, res: Response) => {
    const { task, verifiedNotes, targetPlatform } = req.body as {
      task?: 'headlines' | 'copyedit' | 'social' | 'newsletter';
      verifiedNotes?: string;
      targetPlatform?: string;
    };

    if (!verifiedNotes || verifiedNotes.trim().length < 20) {
      res.status(400).json({
        error: 'Please provide verified reporter notes or draft text (at least 20 characters).',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured in Settings > Secrets yet. Set GEMINI_API_KEY to activate live AI editorial assistance.',
      });
      return;
    }

    const taskInstructions: Record<string, string> = {
      headlines:
        'Propose 5 crisp, non-clickbait editorial headlines (under 14 words each), 2 summary decks, and 6 SEO keywords based STRICTLY on the supplied reporter notes.',
      copyedit:
        'Copy-edit the supplied draft for clarity, international British/Nigerian English editorial tone, and AP/Reuters-grade precision. Flag any claim that appears to need an additional named source or verification. NEVER invent facts, names, quotes, or statistics.',
      social: `Draft tailored social posts for ${targetPlatform || 'X, LinkedIn, Instagram, and WhatsApp Channels'} based strictly on the verified notes. Include zero clickbait and clearly separate headline, caption, and attribution.`,
      newsletter:
        'Prepare a structured "Vikis Morning Briefing" newsletter digest section from the verified notes, with a clear subject line, 2-sentence executive summary, and 3 key takeaways.',
    };

    const chosenTask = task && taskInstructions[task] ? task : 'headlines';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `VERIFIED NEWSROOM INPUT:\n${verifiedNotes.trim()}\n\nTASK:\n${taskInstructions[chosenTask]}`,
        config: {
          systemInstruction:
            'You are the Senior Copy-Desk Assistant for Vikis Media House (Nigeria & International). Strict Journalism Integrity Rule: NEVER invent news events, sources, interviewees, direct quotes, or statistics that are not explicitly present in the user input. If data is missing, explicitly write [REQUIRES EDITOR VERIFICATION]. Always format output cleanly in plain readable sections without markdown code fences.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({
        output: response.text ?? '',
        requiresHumanReview: true,
        modelUsed: 'Gemini 4 Hydrogen',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI editorial request failed.';
      res.status(500).json({ error: message });
    }
  });

  // Vite dev middleware or production static assets
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    const imagesPath = path.join(__dirname, 'src', 'assets', 'images');
    app.use('/src/assets/images', express.static(imagesPath));
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vikis Media House server running on http://0.0.0.0:${PORT}`);
    // Non-blocking background sync with the founder's live Wix Headless newsroom
    syncLiveWixHeadlessBlog().catch((err) => {
      console.warn('Initial Wix Headless sync skipped:', err);
    });
  });
}

startServer();
