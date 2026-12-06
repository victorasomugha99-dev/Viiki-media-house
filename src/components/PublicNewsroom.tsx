import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ArrowRight,
  X,
  ShieldCheck,
  Mail,
  Camera,
  FileText,
  Phone,
  MapPin,
} from 'lucide-react';
import type { NewsCategory, NewsStory } from '../types/vikis';
import { VikisCrestSvg } from './VikisLogo';
import { VikisVideoPlayer } from './VikisVideoPlayer';

interface PublicNewsroomProps {
  stories: NewsStory[];
  initialSection?: string;
  onSwitchToOperations: (tab?: string) => void;
  onRefreshState: () => Promise<void>;
}

const NEWS_SECTIONS: Array<'All' | NewsCategory | 'Vikis TV' | 'Photojournalism' | 'Press Releases' | 'Policies'> = [
  'All',
  'Nigeria',
  'Abia',
  'Africa',
  'World',
  'Politics',
  'Business',
  'Entertainment',
  'Sports',
  'Technology',
  'Health',
  'Lifestyle',
  'Investigations',
  'Opinion',
  'Vikis Smart Class',
  'Vikis Good News',
  'Vikis TV',
  'Photojournalism',
  'Press Releases',
  'Policies',
];

const PHOTOJOURNALISM_GALLERY = [
  {
    src: '/src/assets/images/hero_lagos_skyline_1796546677671.jpg',
    title: 'Lagos Commercial & Maritime Corridor',
    caption: 'Victoria Island and Lekki-Ikoyi link at sunrise.',
  },
  {
    src: '/src/assets/images/news_abuja_governance_1796546678993.jpg',
    title: 'Abuja Policy Briefing Chamber',
    caption: 'Legislative and communications policy submissions in Abuja.',
  },
  {
    src: '/src/assets/images/news_tech_innovation_1796546679254.jpg',
    title: 'Nigerian Engineering & Product Builders',
    caption: 'Software teams designing low-bandwidth fintech tools.',
  },
  {
    src: '/src/assets/images/news_pan_africa_trade_1796546679368.jpg',
    title: 'West African Deepwater Port Operations',
    caption: 'Automated gantry cranes serving regional ECOWAS trade.',
  },
  {
    src: '/src/assets/images/news_culture_cinema_1796546680500.jpg',
    title: 'Independent Nigerian Cinema Production',
    caption: 'On-location camera and sound crew filming in mainland Lagos.',
  },
  {
    src: '/src/assets/images/vikis_sports_stadium_nigeria_1796547783885.jpg',
    title: 'Nigerian Football Under Floodlights',
    caption: 'Youth and national football pathways under competitive stadium play.',
  },
  {
    src: '/src/assets/images/vikis_world_diplomacy_1796547781843.jpg',
    title: 'Multilateral Diplomatic Assembly',
    caption: 'International policy negotiations on climate and infrastructure finance.',
  },
  {
    src: '/src/assets/images/vikis_founder_studio_desk_1796547782822.jpg',
    title: 'Vikis Executive Editorial Desk',
    caption: 'Headquartered in Umuahia, Abia State with national coverage.',
  },
];

export const PublicNewsroom: React.FC<PublicNewsroomProps> = ({
  stories,
  initialSection = 'All',
  onSwitchToOperations,
  onRefreshState,
}) => {
  const [activeSection, setActiveSection] = useState<string>(initialSection);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStory, setSelectedStory] = useState<NewsStory | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<(typeof PHOTOJOURNALISM_GALLERY)[number] | null>(null);
  const [activePolicyTab, setActivePolicyTab] = useState<
    'about' | 'contact' | 'advertise' | 'editorial' | 'corrections' | 'privacy' | 'terms'
  >('about');

  // Newsletter state
  const [subName, setSubName] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [subFocus, setSubFocus] = useState('Daily Nigeria & Global Briefing');
  const [subStatus, setSubStatus] = useState<{ type: 'idle' | 'ok' | 'err'; msg?: string }>({ type: 'idle' });
  const [subSubmitting, setSubSubmitting] = useState(false);

  // Ad Enquiry state
  const [adCompany, setAdCompany] = useState('');
  const [adContact, setAdContact] = useState('');
  const [adEmail, setAdEmail] = useState('');
  const [adPhone, setAdPhone] = useState('');
  const [adPackage, setAdPackage] = useState('Direct Display Advertising');
  const [adBudget, setAdBudget] = useState('NGN 250,000 - 1,000,000');
  const [adNotes, setAdNotes] = useState('');
  const [adStatus, setAdStatus] = useState<{ type: 'idle' | 'ok' | 'err'; msg?: string }>({ type: 'idle' });
  const [adSubmitting, setAdSubmitting] = useState(false);

  const publishedStories = useMemo(
    () => stories.filter((s) => s.workflowStage === 'Published' && s.humanVerified),
    [stories]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const storyId = params.get('story');
    if (storyId) {
      const matched = publishedStories.find((s) => s.id === storyId);
      if (matched) setSelectedStory(matched);
    }
  }, [publishedStories]);

  const breakingStories = useMemo(
    () => publishedStories.filter((s) => s.isBreaking),
    [publishedStories]
  );

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedStories.filter((story) => {
      const matchesSection =
        activeSection === 'All'
          ? true
          : activeSection === 'Nigeria'
          ? ['Nigeria', 'Abia', 'Politics', 'Business', 'Sports', 'Technology', 'Entertainment'].includes(story.category)
          : activeSection === 'Vikis TV'
          ? story.format === 'Video Journalism'
          : activeSection === 'Photojournalism'
          ? Boolean(story.imageUrl)
          : activeSection === 'Press Releases'
          ? story.format === 'Press Release' || Boolean(story.isSponsored)
          : story.category === activeSection;

      const matchesSearch =
        !q ||
        story.title.toLowerCase().includes(q) ||
        story.deck.toLowerCase().includes(q) ||
        story.author.toLowerCase().includes(q) ||
        story.category.toLowerCase().includes(q);

      return matchesSection && matchesSearch;
    });
  }, [publishedStories, activeSection, searchQuery]);

  const leadStory = filteredStories[0];
  const secondaryStories = filteredStories.slice(1, 5);
  const wireStories = filteredStories.slice(5);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubSubmitting(true);
    setSubStatus({ type: 'idle' });
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: subName, email: subEmail, focus: subFocus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubStatus({ type: 'err', msg: data.error || 'Could not subscribe.' });
      } else {
        setSubStatus({ type: 'ok', msg: data.message || 'Subscribed to Vikis Briefings.' });
        setSubName('');
        setSubEmail('');
        await onRefreshState();
      }
    } catch {
      setSubStatus({ type: 'err', msg: 'Network error while subscribing.' });
    } finally {
      setSubSubmitting(false);
    }
  };

  const handleAdEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdSubmitting(true);
    setAdStatus({ type: 'idle' });
    try {
      const res = await fetch('/api/ad-enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: adCompany,
          contactName: adContact,
          email: adEmail,
          phone: adPhone,
          packageInterest: adPackage,
          budgetRange: adBudget,
          notes: adNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdStatus({ type: 'err', msg: data.error || 'Could not submit enquiry.' });
      } else {
        setAdStatus({
          type: 'ok',
          msg: 'Commercial enquiry logged in the Vikis Advertising CRM. Our desk will follow up.',
        });
        setAdCompany('');
        setAdContact('');
        setAdEmail('');
        setAdPhone('');
        setAdNotes('');
        await onRefreshState();
      }
    } catch {
      setAdStatus({ type: 'err', msg: 'Network error submitting enquiry.' });
    } finally {
      setAdSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-neutral-900">
      {/* Masthead Editorial Strip */}
      <div className="border-b border-neutral-200 bg-[#F4F6F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-600">
            <span className="font-semibold tracking-wider uppercase text-[#123D2A]">
              Inform. Educate. Entertain.
            </span>
            <span aria-hidden="true">·</span>
            <span>Trusted News. Global Perspective.</span>
            <span aria-hidden="true">·</span>
            <span>HQ: Umuahia, Abia State, Nigeria</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search verified stories..."
                aria-label="Search verified stories"
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-neutral-300 rounded-md focus:outline-none focus:border-[#123D2A]"
              />
            </div>
            <button
              onClick={() => onSwitchToOperations('newsroom')}
              className="px-3 py-1.5 text-xs font-medium text-[#123D2A] border border-[#123D2A]/30 rounded-md hover:bg-[#123D2A] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Newsroom Desk
            </button>
          </div>
        </div>
      </div>

      {/* Breaking News Strip */}
      {breakingStories.length > 0 && (
        <div className="bg-[#0B291D] text-white border-b border-[#D4AF37]/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-4 overflow-x-auto">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#D4AF37] whitespace-nowrap shrink-0">
              Verified Breaking Desk
            </span>
            <span className="text-neutral-500" aria-hidden="true">|</span>
            <div className="flex items-center gap-6 text-xs whitespace-nowrap">
              {breakingStories.map((b) => (
                <button
                  key={b.id}
                  onClick={() => setSelectedStory(b)}
                  className="text-neutral-100 hover:text-[#D4AF37] transition-colors text-left"
                >
                  {b.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Horizontal Section Bar */}
      <nav
        aria-label="Editorial sections"
        className="border-b border-neutral-200 bg-white sticky top-0 z-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto py-2">
          {NEWS_SECTIONS.map((sec) => {
            const active = activeSection === sec;
            return (
              <button
                key={sec}
                onClick={() => setActiveSection(sec)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#123D2A] text-white'
                    : 'text-neutral-700 hover:bg-[#F4F6F4] hover:text-[#123D2A]'
                }`}
              >
                {sec}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content Area */}
      {activeSection === 'Policies' ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="border-b border-neutral-200 pb-6 mb-8">
            <p className="text-xs uppercase tracking-widest text-[#123D2A] font-semibold">
              Institutional Governance & Public Accountability
            </p>
            <h1 className="text-3xl sm:text-4xl font-editorial font-bold text-neutral-900 mt-2">
              Vikis Media House Standards, Policies & Official Contact
            </h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-3 flex flex-col gap-1">
              {[
                { id: 'about', label: 'About Us' },
                { id: 'contact', label: 'Contact & Bureaus' },
                { id: 'advertise', label: 'Advertise With Us' },
                { id: 'editorial', label: 'Editorial Policy' },
                { id: 'corrections', label: 'Corrections Policy' },
                { id: 'privacy', label: 'Privacy Policy (NDPA)' },
                { id: 'terms', label: 'Terms & Conditions' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActivePolicyTab(item.id as typeof activePolicyTab)}
                  className={`text-left px-4 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                    activePolicyTab === item.id
                      ? 'bg-[#123D2A] text-white'
                      : 'text-neutral-700 hover:bg-[#F4F6F4]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="lg:col-span-9 border border-neutral-200 rounded-lg p-6 sm:p-8 bg-white">
              {activePolicyTab === 'about' && (
                <div className="space-y-5 max-w-prose">
                  <div className="rounded-md overflow-hidden border border-neutral-200 bg-[#0B291D]">
                    <img
                      src="/src/assets/images/vikis_masthead_logo_1796552629209.jpg"
                      alt="Vikis Media House — Trusted News. Global Perspective."
                      referrerPolicy="no-referrer"
                      className="w-full h-44 sm:h-52 object-cover"
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <img
                      src="/src/assets/images/vikis_brand_emblem_1796552628740.jpg"
                      alt="Vikis Media House Crest"
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-md object-cover border border-[#D4AF37]/50 shrink-0"
                    />
                    <div>
                      <h2 className="text-2xl font-editorial font-bold text-[#123D2A]">
                        About Vikis Media House
                      </h2>
                      <p className="text-xs text-neutral-500">
                        Founded by Victor Uchechukwu Asomugha · Umuahia, Abia State, Nigeria
                      </p>
                    </div>
                  </div>
                  <p className="text-neutral-700 leading-relaxed">
                    Vikis Media House is an independent Nigerian digital news, broadcast, and analysis organisation founded by Computer Science graduate <strong>Victor Uchechukwu Asomugha</strong> in <strong>Umuahia, Abia State, Nigeria</strong>, serving readers across Nigeria, Africa, and the global diaspora.
                  </p>
                  <p className="text-neutral-700 leading-relaxed">
                    Guided by our motto — <strong>Inform. Educate. Entertain.</strong> — and our positioning — <strong>Trusted News. Global Perspective.</strong> — we combine technology-enabled newsroom workflows with strict human editorial verification, original video journalism on Vikis TV, and transparent commercial standards.
                  </p>
                </div>
              )}

              {activePolicyTab === 'contact' && (
                <div className="space-y-4 max-w-prose">
                  <h2 className="text-2xl font-editorial font-bold text-[#123D2A]">
                    Newsroom & Official Contact Desk
                  </h2>
                  <dl className="divide-y divide-neutral-200 text-sm">
                    <div className="py-3 grid grid-cols-3 gap-4">
                      <dt className="font-semibold text-neutral-900">Founder & CEO</dt>
                      <dd className="col-span-2 text-neutral-700">Victor Uchechukwu Asomugha</dd>
                    </div>
                    <div className="py-3 grid grid-cols-3 gap-4">
                      <dt className="font-semibold text-neutral-900">Headquarters</dt>
                      <dd className="col-span-2 text-neutral-700">
                        Umuahia, Abia State, Nigeria (with Lagos & Abuja Reporting Desks)
                      </dd>
                    </div>
                    <div className="py-3 grid grid-cols-3 gap-4">
                      <dt className="font-semibold text-neutral-900">Phone & WhatsApp Lines</dt>
                      <dd className="col-span-2 text-neutral-700 font-mono tabular-nums space-y-1">
                        <p>08120498966 (+234 812 049 8966)</p>
                        <p>09017134610 (+234 901 713 4610)</p>
                        <p>08139960254 (+234 813 996 0254)</p>
                      </dd>
                    </div>
                    <div className="py-3 grid grid-cols-3 gap-4">
                      <dt className="font-semibold text-neutral-900">Newsroom & Executive Emails</dt>
                      <dd className="col-span-2 text-neutral-700 space-y-1">
                        <p>news@vikismediahouse.com</p>
                        <p>victorasomugha99@gmail.com</p>
                      </dd>
                    </div>
                  </dl>
                </div>
              )}

              {activePolicyTab === 'advertise' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-editorial font-bold text-[#123D2A]">
                      Advertise With Vikis Media House
                    </h2>
                    <p className="text-sm text-neutral-600 mt-1">
                      Connect with Nigerian executives, Southeast & national markets, and global African diaspora readers. Direct desk lines: 08120498966 · 09017134610 · 08139960254.
                    </p>
                  </div>
                  <form onSubmit={handleAdEnquirySubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      value={adCompany}
                      onChange={(e) => setAdCompany(e.target.value)}
                      placeholder="Company / Organisation Name"
                      className="px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#123D2A]"
                    />
                    <input
                      type="text"
                      required
                      value={adContact}
                      onChange={(e) => setAdContact(e.target.value)}
                      placeholder="Contact Person & Role"
                      className="px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#123D2A]"
                    />
                    <input
                      type="email"
                      required
                      value={adEmail}
                      onChange={(e) => setAdEmail(e.target.value)}
                      placeholder="Corporate Email"
                      className="px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#123D2A]"
                    />
                    <input
                      type="tel"
                      value={adPhone}
                      onChange={(e) => setAdPhone(e.target.value)}
                      placeholder="Phone / WhatsApp Number"
                      className="px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#123D2A]"
                    />
                    <select
                      value={adPackage}
                      onChange={(e) => setAdPackage(e.target.value)}
                      className="px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-[#123D2A]"
                    >
                      <option>Direct Display Advertising</option>
                      <option>Sponsored Content / Labelled Press Release</option>
                      <option>Vikis TV Show Sponsorship</option>
                      <option>Newsletter Sponsorship</option>
                      <option>Corporate Media Production Services</option>
                    </select>
                    <select
                      value={adBudget}
                      onChange={(e) => setAdBudget(e.target.value)}
                      className="px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-[#123D2A]"
                    >
                      <option>NGN 80,000 - 250,000</option>
                      <option>NGN 250,000 - 1,000,000</option>
                      <option>NGN 1,000,000 - 4,000,000</option>
                      <option>USD $500 - $3,000+ (International)</option>
                    </select>
                    <textarea
                      rows={3}
                      value={adNotes}
                      onChange={(e) => setAdNotes(e.target.value)}
                      placeholder="Campaign goals, preferred dates, or ARCON clearance status..."
                      className="sm:col-span-2 px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#123D2A]"
                    />
                    <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
                      <button
                        type="submit"
                        disabled={adSubmitting}
                        className="px-6 py-2.5 text-sm font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D] transition-colors disabled:opacity-50"
                      >
                        {adSubmitting ? 'Submitting...' : 'Submit Advertising Enquiry'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSwitchToOperations('revenue')}
                        className="text-xs font-medium text-[#123D2A] underline"
                      >
                        View Full Media Kit & Rate Card in Operations Hub
                      </button>
                    </div>
                  </form>
                  {adStatus.type !== 'idle' && (
                    <p
                      className={`text-sm ${
                        adStatus.type === 'ok' ? 'text-[#123D2A]' : 'text-red-700'
                      }`}
                    >
                      {adStatus.msg}
                    </p>
                  )}
                </div>
              )}

              {activePolicyTab === 'editorial' && (
                <div className="space-y-4 max-w-prose">
                  <h2 className="text-2xl font-editorial font-bold text-[#123D2A]">Editorial Policy</h2>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    1. <strong>Verification Before Speed:</strong> No story publishes on Vikis Media House without verified primary or corroborated sources and explicit human editor sign-off.
                  </p>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    2. <strong>Strict AI Boundary:</strong> Artificial intelligence assists exclusively with transcription, headline ideation, and grammar review from verified reporter notes. AI is strictly prohibited from inventing sources, statistics, quotes, or news events.
                  </p>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    3. <strong>Right of Reply & Commercial Firewall:</strong> Subjects of investigative criticism are offered fair right of reply before publication. Advertisers and sponsors hold zero influence over newsroom coverage.
                  </p>
                </div>
              )}

              {activePolicyTab === 'corrections' && (
                <div className="space-y-4 max-w-prose">
                  <h2 className="text-2xl font-editorial font-bold text-[#123D2A]">Corrections Policy</h2>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    When Vikis Media House makes a factual error, we correct it promptly, transparently, and prominently at the top or base of the affected report with a timestamped correction note. Contact our desk immediately on 08120498966, news@vikismediahouse.com, or victorasomugha99@gmail.com.
                  </p>
                </div>
              )}

              {activePolicyTab === 'privacy' && (
                <div className="space-y-4 max-w-prose">
                  <h2 className="text-2xl font-editorial font-bold text-[#123D2A]">
                    Privacy Policy (Nigeria Data Protection Act 2023)
                  </h2>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    Vikis Media House respects reader privacy in alignment with the Nigeria Data Protection Act (NDPA) 2023. Newsletter emails and commercial enquiry details are collected solely with explicit consent, stored securely, and never sold to third-party data brokers.
                  </p>
                </div>
              )}

              {activePolicyTab === 'terms' && (
                <div className="space-y-4 max-w-prose">
                  <h2 className="text-2xl font-editorial font-bold text-[#123D2A]">Terms & Conditions</h2>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    All original reporting, photography, and Vikis TV broadcasts are copyright Vikis Media House unless otherwise credited. Commercial advertising placements must comply with Nigerian ARCON standards.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      ) : (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
          {/* Tier 1: Lead Story Split */}
          {leadStory ? (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pb-10 border-b border-neutral-200">
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 mb-3">
                    <span className="font-semibold text-[#123D2A] uppercase tracking-wider">
                      {leadStory.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{leadStory.format}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadStory.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadStory.readTime}</span>
                  </div>

                  <button onClick={() => setSelectedStory(leadStory)} className="text-left group">
                    <h1 className="text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] font-editorial font-bold text-neutral-900 group-hover:text-[#123D2A] transition-colors">
                      {leadStory.title}
                    </h1>
                  </button>

                  <p className="text-base sm:text-lg text-neutral-600 leading-relaxed mt-4 max-w-2xl">
                    {leadStory.deck}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-xs text-neutral-600">
                    <span className="font-semibold text-neutral-900">{leadStory.author}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{leadStory.authorRole}</span>
                    {leadStory.verifiedBy && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="text-[#123D2A] font-medium">
                          Verified by {leadStory.verifiedBy}
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    onClick={() => setSelectedStory(leadStory)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D] transition-colors whitespace-nowrap shrink-0"
                  >
                    Read Full Report <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col">
                <div className="relative flex-1 min-h-[260px] rounded-md overflow-hidden bg-[#F4F6F4] border border-neutral-200">
                  {leadStory.imageUrl ? (
                    <img
                      src={leadStory.imageUrl}
                      alt={leadStory.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#0B291D] text-white">
                      <VikisCrestSvg size={52} className="mb-3" />
                      <p className="font-editorial text-lg">{leadStory.title}</p>
                    </div>
                  )}
                </div>
                {leadStory.imageCaption && (
                  <p className="text-xs font-serif italic text-neutral-500 mt-2">
                    {leadStory.imageCaption}
                  </p>
                )}
              </div>
            </section>
          ) : (
            <div className="border border-neutral-200 rounded-md p-10 text-center bg-[#F4F6F4]">
              <p className="text-sm text-neutral-700">
                No verified stories match “{searchQuery}” in {activeSection}.
              </p>
              <button
                onClick={() => {
                  setActiveSection('All');
                  setSearchQuery('');
                }}
                className="mt-3 px-4 py-2 text-xs font-semibold bg-[#123D2A] text-white rounded-md"
              >
                Reset Newsroom Filter
              </button>
            </div>
          )}

          {/* Tier 2: Secondary Editorial Features */}
          {secondaryStories.length > 0 && (
            <section>
              <div className="flex items-baseline justify-between border-b border-neutral-200 pb-3 mb-6">
                <h2 className="text-xl font-editorial font-bold text-neutral-900">
                  Featured Desks & Visual Journalism
                </h2>
                <span className="text-xs text-neutral-500">Human-Verified Reporting</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {secondaryStories.map((story) => (
                  <article
                    key={story.id}
                    className="flex flex-col justify-between border border-neutral-200 rounded-md overflow-hidden bg-white hover:border-[#123D2A]/50 transition-colors"
                  >
                    <div>
                      <div className="aspect-[4/3] bg-[#0B291D] overflow-hidden relative">
                        {story.imageUrl ? (
                          <img
                            src={story.imageUrl}
                            alt={story.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center text-white">
                            <VikisCrestSvg size={36} className="mb-2" />
                            <span className="text-xs text-[#D4AF37] uppercase tracking-wider">
                              {story.category}
                            </span>
                          </div>
                        )}
                        {story.videoDuration && (
                          <span className="absolute bottom-2 right-2 bg-[#0B291D]/90 text-white text-[11px] font-mono tabular-nums px-2 py-0.5 rounded">
                            {story.videoDuration}
                          </span>
                        )}
                      </div>

                      <div className="p-4">
                        <div className="text-[11px] text-neutral-500 mb-1.5">
                          <span className="font-semibold text-[#123D2A] uppercase tracking-wider">
                            {story.category}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>{story.format}</span>
                        </div>
                        <button onClick={() => setSelectedStory(story)} className="text-left">
                          <h3 className="text-base font-editorial font-bold text-neutral-900 hover:text-[#123D2A] leading-snug">
                            {story.title}
                          </h3>
                        </button>
                        <p className="text-xs text-neutral-600 mt-2 line-clamp-3 leading-relaxed">
                          {story.deck}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-neutral-100 text-[11px] text-neutral-500 flex items-center justify-between">
                      <span className="truncate">{story.author}</span>
                      <span className="shrink-0 ml-2">{story.readTime}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Interactive Vikis TV Broadcast Player */}
          <VikisVideoPlayer onOpenStudioBlueprint={() => onSwitchToOperations('vikis-tv')} />

          {/* Rich Photojournalism Gallery Grid */}
          <section>
            <div className="flex items-baseline justify-between border-b border-neutral-200 pb-3 mb-6">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-[#123D2A]" />
                <h2 className="text-xl font-editorial font-bold text-neutral-900">
                  Photojournalism & Visual Dispatches
                </h2>
              </div>
              <span className="text-xs text-neutral-500">Click any frame to inspect</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {PHOTOJOURNALISM_GALLERY.map((photo) => (
                <button
                  key={photo.src}
                  onClick={() => setLightboxPhoto(photo)}
                  className="group text-left border border-neutral-200 rounded-md overflow-hidden bg-white hover:border-[#123D2A] transition-colors"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#0B291D]">
                    <img
                      src={photo.src}
                      alt={photo.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-semibold text-neutral-900 truncate">{photo.title}</p>
                    <p className="text-[11px] text-neutral-500 truncate mt-0.5">{photo.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Tier 3: Wire & Department Archive + Newsletter Sidebar */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
            <div className="lg:col-span-8">
              <div className="flex items-baseline justify-between border-b border-neutral-200 pb-3 mb-4">
                <h2 className="text-xl font-editorial font-bold text-neutral-900">
                  Latest Wire, Investigations, Opinion & Clearly Labelled Releases
                </h2>
                <span className="text-xs text-neutral-500 tabular-nums">
                  {wireStories.length > 0 ? `${wireStories.length} reports` : `${publishedStories.length} archived`}
                </span>
              </div>

              <div className="divide-y divide-neutral-200">
                {(wireStories.length > 0 ? wireStories : publishedStories.slice(0, 6)).map((item) => (
                  <article key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full sm:w-28 h-20 object-cover rounded border border-neutral-200 shrink-0"
                      />
                    )}
                    <div className="space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                        <span className="font-semibold text-[#123D2A] uppercase tracking-wider">
                          {item.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={item.isSponsored ? 'font-semibold text-amber-800' : ''}>
                          {item.isSponsored ? `Paid Press Release (${item.sponsorName || 'Commercial'})` : item.format}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.publishedAt}</span>
                      </div>
                      <button onClick={() => setSelectedStory(item)} className="text-left">
                        <h3 className="text-base font-editorial font-bold text-neutral-900 hover:text-[#123D2A]">
                          {item.title}
                        </h3>
                      </button>
                      <p className="text-xs text-neutral-600 max-w-2xl">{item.deck}</p>
                    </div>
                    <button
                      onClick={() => setSelectedStory(item)}
                      className="text-xs font-semibold text-[#123D2A] hover:underline whitespace-nowrap shrink-0 self-start mt-1"
                    >
                      Open Story →
                    </button>
                  </article>
                ))}
              </div>
            </div>

            {/* Newsletter & Direct Contact Box */}
            <aside id="newsletter-signup" className="lg:col-span-4 space-y-6">
              <div className="border border-neutral-200 rounded-lg p-6 bg-[#F4F6F4]">
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#123D2A] font-semibold">
                  <Mail className="w-4 h-4" />
                  <span>Vikis Daily Briefing</span>
                </div>
                <h3 className="text-xl font-editorial font-bold text-neutral-900 mt-2">
                  Verified Nigerian & Global Intelligence in Your Inbox
                </h3>
                <p className="text-xs text-neutral-600 mt-2 leading-relaxed">
                  Zero spam. Double-verified briefings covering policy, economy, tech, and Pan-African affairs.
                </p>

                <form onSubmit={handleNewsletterSubmit} className="mt-4 space-y-3">
                  <input
                    type="text"
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full px-3 py-2 text-xs bg-white border border-neutral-300 rounded-md focus:outline-none focus:border-[#123D2A]"
                  />
                  <input
                    type="email"
                    required
                    value={subEmail}
                    onChange={(e) => setSubEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full px-3 py-2 text-xs bg-white border border-neutral-300 rounded-md focus:outline-none focus:border-[#123D2A]"
                  />
                  <select
                    value={subFocus}
                    onChange={(e) => setSubFocus(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-neutral-300 rounded-md focus:outline-none focus:border-[#123D2A]"
                  >
                    <option>Daily Nigeria & Global Briefing</option>
                    <option>Business, Markets & Tech Digest</option>
                    <option>Vikis TV Weekly Programme Alerts</option>
                  </select>
                  <button
                    type="submit"
                    disabled={subSubmitting}
                    className="w-full py-2.5 px-4 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D] transition-colors disabled:opacity-50"
                  >
                    {subSubmitting ? 'Subscribing...' : 'Subscribe to Briefing'}
                  </button>
                </form>

                {subStatus.type !== 'idle' && (
                  <p
                    className={`text-xs mt-3 ${
                      subStatus.type === 'ok' ? 'text-[#123D2A] font-medium' : 'text-red-700'
                    }`}
                  >
                    {subStatus.msg}
                  </p>
                )}
              </div>

              <div className="border border-neutral-200 rounded-lg p-6 bg-white space-y-2.5 text-xs">
                <div className="flex items-center gap-2 uppercase tracking-widest text-[#123D2A] font-semibold">
                  <Phone className="w-4 h-4" />
                  <span>Direct Newsroom Desk</span>
                </div>
                <p className="text-neutral-700 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#123D2A] shrink-0" />
                  <span>Umuahia, Abia State, Nigeria</span>
                </p>
                <p className="font-mono tabular-nums text-neutral-800">
                  08120498966 · 09017134610 · 08139960254
                </p>
                <p className="text-neutral-600">news@vikismediahouse.com · victorasomugha99@gmail.com</p>
              </div>
            </aside>
          </section>
        </main>
      )}

      {/* Institutional Footer */}
      <footer className="bg-[#0B291D] text-neutral-300 border-t border-[#123D2A] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/src/assets/images/vikis_brand_emblem_1796552628740.jpg"
                alt="Vikis Media House Emblem"
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-md object-cover border border-[#D4AF37]/50 shrink-0"
              />
              <div>
                <p className="font-editorial font-bold text-white text-lg leading-tight">
                  Vikis Media House
                </p>
                <p className="text-[11px] uppercase tracking-widest text-[#D4AF37]">
                  Inform. Educate. Entertain.
                </p>
              </div>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Trusted News. Global Perspective. Headquartered in Umuahia, Abia State, Nigeria.
            </p>
            <p className="text-xs font-mono tabular-nums text-neutral-300">
              Tel: 08120498966 · 09017134610 · 08139960254
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Editorial Sections
            </p>
            <ul className="space-y-1.5 text-xs">
              {['Nigeria', 'Abia', 'Africa', 'World', 'Politics', 'Business', 'Technology'].map((item) => (
                <li key={item}>
                  <button
                    onClick={() => {
                      setActiveSection(item);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-[#D4AF37] transition-colors"
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Governance & Commercial
            </p>
            <ul className="space-y-1.5 text-xs">
              {[
                { label: 'About Us', tab: 'about' },
                { label: 'Contact & Bureaus', tab: 'contact' },
                { label: 'Advertise With Us', tab: 'advertise' },
                { label: 'Editorial Policy', tab: 'editorial' },
                { label: 'Corrections Policy', tab: 'corrections' },
                { label: 'Privacy Policy (NDPA)', tab: 'privacy' },
                { label: 'Terms & Conditions', tab: 'terms' },
              ].map((link) => (
                <li key={link.tab}>
                  <button
                    onClick={() => {
                      setActiveSection('Policies');
                      setActivePolicyTab(link.tab as typeof activePolicyTab);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-[#D4AF37] transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Executive Operations
            </p>
            <p className="text-xs text-neutral-400 leading-relaxed mb-3">
              Access your Brand & Social Launch Pack, Newsroom CMS, AI Copy Desk, Media Kit, and Wix Connector.
            </p>
            <button
              onClick={() => onSwitchToOperations('overview')}
              className="px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0B291D] rounded-md hover:bg-white transition-colors whitespace-nowrap"
            >
              Open Operations Hub
            </button>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 px-4 sm:px-6 lg:px-8 text-center text-[11px] text-neutral-400">
          © {new Date().getFullYear()} Vikis Media House · Founded by Victor Uchechukwu Asomugha · Umuahia, Abia State, Nigeria
        </div>
      </footer>

      {/* Photo Lightbox Modal */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-lg max-w-3xl w-full overflow-hidden border border-neutral-200">
            <div className="px-5 py-3 flex items-center justify-between border-b border-neutral-200">
              <p className="text-sm font-editorial font-bold text-[#123D2A]">{lightboxPhoto.title}</p>
              <button
                onClick={() => setLightboxPhoto(null)}
                className="p-1 rounded hover:bg-neutral-100 text-neutral-600"
                aria-label="Close photo"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={lightboxPhoto.src}
              alt={lightboxPhoto.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[70vh] object-cover"
            />
            <p className="p-4 text-xs font-serif italic text-neutral-600">
              {lightboxPhoto.caption} · Vikis Media House Photojournalism Desk
            </p>
          </div>
        </div>
      )}

      {/* Article Reader Modal */}
      {selectedStory && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedStory.title}
        >
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-neutral-200">
            <div className="sticky top-0 bg-white border-b border-neutral-200 px-6 py-4 flex items-center justify-between gap-4">
              <div className="text-xs text-neutral-500">
                <span className="font-semibold text-[#123D2A] uppercase tracking-wider">
                  {selectedStory.category}
                </span>
                <span aria-hidden="true"> · </span>
                <span>{selectedStory.format}</span>
              </div>
              <button
                onClick={() => setSelectedStory(null)}
                className="p-1.5 rounded-md hover:bg-neutral-100 text-neutral-600"
                aria-label="Close article"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-10 space-y-6">
              {selectedStory.isSponsored && (
                <div className="border border-amber-300 bg-amber-50 rounded-md px-4 py-3 text-xs text-amber-900">
                  <strong>Commercial Disclosure:</strong> This content is a clearly identified{' '}
                  {selectedStory.format} ({selectedStory.sponsorName || 'Commercial Partner'}). It is separate from Vikis Media House independent news reporting.
                </div>
              )}

              {selectedStory.correctionNote && (
                <div className="border border-neutral-300 bg-[#F4F6F4] rounded-md px-4 py-3 text-xs text-neutral-800">
                  <strong>Correction Record:</strong> {selectedStory.correctionNote}
                </div>
              )}

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-editorial font-bold text-neutral-900 leading-tight">
                {selectedStory.title}
              </h1>

              <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
                {selectedStory.deck}
              </p>

              <div className="py-3 border-y border-neutral-200 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-600">
                <div>
                  <span className="font-semibold text-neutral-900">{selectedStory.author}</span>
                  <span> · {selectedStory.authorRole}</span>
                  <span> · {selectedStory.publishedAt}</span>
                </div>
                <div className="inline-flex items-center gap-1.5 text-[#123D2A] font-medium">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verified: {selectedStory.verifiedBy || 'Editorial Desk'}</span>
                </div>
              </div>

              {selectedStory.imageUrl && (
                <figure>
                  <img
                    src={selectedStory.imageUrl}
                    alt={selectedStory.title}
                    referrerPolicy="no-referrer"
                    className="w-full rounded-md border border-neutral-200 object-cover max-h-[380px]"
                  />
                  <figcaption className="text-xs font-serif italic text-neutral-500 mt-2">
                    {selectedStory.imageCaption || selectedStory.title} · Rights:{' '}
                    {selectedStory.imageRightsHolder}
                  </figcaption>
                </figure>
              )}

              <div className="max-w-prose space-y-4 text-[15px] sm:text-base text-neutral-800 leading-[1.75]">
                {selectedStory.body.map((para, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'first-letter:text-5xl first-letter:font-editorial first-letter:font-bold first-letter:text-[#123D2A] first-letter:float-left first-letter:mr-3 first-letter:mt-1'
                        : ''
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>

              <div className="pt-6 border-t border-neutral-200">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2">
                  <FileText className="w-4 h-4 text-[#123D2A]" />
                  <span>Sources & Verification Trail</span>
                </div>
                <ul className="list-disc list-inside text-xs text-neutral-600 space-y-1">
                  {selectedStory.sourcesCited.map((src, i) => (
                    <li key={i}>{src}</li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500">
                  <span>
                    Source System: {selectedStory.sourceSystem || 'Vikis Editorial Desk'}
                  </span>
                  {selectedStory.wixUrl && (
                    <a
                      href={selectedStory.wixUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#123D2A] hover:underline"
                    >
                      Open Original Story on Wix Newsroom →
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
