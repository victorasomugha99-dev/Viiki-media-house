import React, { useMemo, useState } from 'react';
import {
  Building,
  Download,
  Globe,
  Scale,
  Tv,
  Trash2,
  Plus,
} from 'lucide-react';
import type { FinancialEntry } from '../types/vikis';
import { DEPARTMENTS_18 } from '../data/vikisBlueprint';
import { VikisTvStudio } from './VikisTvStudio';

interface FinanceLegalGrowthDeskProps {
  section: 'org' | 'vikis-tv' | 'legal' | 'growth' | 'finance';
  financialEntries: FinancialEntry[];
  onRefreshState: () => Promise<void>;
}

const ORG_STAGES = {
  startup: {
    label: 'Stage 1: Lean Startup (Founder + AI + Freelancers)',
    summary:
      'Keep fixed payroll near zero. Founder anchors Strategy, Brand, Partnerships, and Final Editorial Sign-Off, supported by AI copy-desk tools and commissioned per-story/per-shoot freelancers.',
    groups: [
      {
        head: 'Founder / Chief Executive & Managing Editor',
        roles: ['Editorial Sign-Off & Standards', 'Commercial Sales & PR', 'Finance Oversight (with Adult Signatory if <18)'],
      },
      {
        head: 'Commissioned Freelance Pool (Pay-Per-Deliverable)',
        roles: ['2–3 Beat Reporters (Abuja Politics, Lagos Business, Tech)', '1 Part-Time Video Editor / Shooter', '1 Part-Time Social Media Coordinator'],
      },
      {
        head: 'AI & Automation Layer (Human-Reviewed)',
        roles: ['Headline & SEO Suggestions', 'Transcription & Subtitling', 'Newsletter Digest Formatting'],
      },
    ],
  },
  growing: {
    label: 'Stage 2: Growing Media Organisation (8–14 Core & Part-Time)',
    summary:
      'Transition once recurring monthly revenue consistently covers core retainers. Separate Newsroom Leadership from Commercial Sales.',
    groups: [
      {
        head: 'Executive & Commercial',
        roles: ['CEO / Publisher', 'Commercial & Ad Executive', 'External Accountant / Bookkeeper'],
      },
      {
        head: 'Editorial Desk',
        roles: ['Managing Editor', 'Business & Politics Reporters', 'Africa / Tech Contributors'],
      },
      {
        head: 'Vikis TV & Audience',
        roles: ['Video Producer / Editor', 'Social Media & Newsletter Lead', 'Wix Webmaster (Retainer)'],
      },
    ],
  },
  established: {
    label: 'Stage 3: Established International Media Group (35+ Staff)',
    summary:
      'Full 18-department executive structure with dedicated Abuja & Lagos bureaus, Investigative Unit, Broadcast Studio Crew, and International Correspondents.',
    groups: [
      {
        head: 'Editorial Directorate',
        roles: ['Editor-in-Chief', 'Investigations Unit', 'Politics, Business, Tech, Sports, Culture, Africa & World Desks'],
      },
      {
        head: 'Vikis TV Broadcast Division',
        roles: ['Head of Video', 'Studio Producers, Anchors, Camera & Lighting Crew, Post-Production'],
      },
      {
        head: 'Commercial, Growth & Governance',
        roles: ['Commercial Director & Account Execs', 'Audience & PR Heads', 'Finance, Legal/DPO & Tech Engineering'],
      },
    ],
  },
};

export const FinanceLegalGrowthDesk: React.FC<FinanceLegalGrowthDeskProps> = ({
  section,
  financialEntries,
  onRefreshState,
}) => {
  const [orgStage, setOrgStage] = useState<'startup' | 'growing' | 'established'>('startup');
  const [deptSearch, setDeptSearch] = useState('');

  // Financial form state
  const [finDate, setFinDate] = useState(new Date().toISOString().slice(0, 10));
  const [finCategory, setFinCategory] = useState('Direct Advertising');
  const [finDesc, setFinDesc] = useState('');
  const [finType, setFinType] = useState<FinancialEntry['type']>('Actual Income');
  const [finCurrency, setFinCurrency] = useState<'NGN' | 'USD'>('NGN');
  const [finAmount, setFinAmount] = useState('');

  const filteredDepts = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    if (!q) return DEPARTMENTS_18;
    return DEPARTMENTS_18.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.purpose.toLowerCase().includes(q) ||
        d.startupOwner.toLowerCase().includes(q)
    );
  }, [deptSearch]);

  const totalsNgn = useMemo(() => {
    const ngnRows = financialEntries.filter((e) => e.currency === 'NGN');
    const sum = (t: FinancialEntry['type']) =>
      ngnRows.filter((r) => r.type === t).reduce((a, b) => a + b.amount, 0);
    const projIn = sum('Projected Income');
    const actIn = sum('Actual Income');
    const projOut = sum('Projected Expense');
    const actOut = sum('Actual Expense');
    return {
      projIn,
      actIn,
      projOut,
      actOut,
      actualNet: actIn - actOut,
    };
  }, [financialEntries]);

  const handleAddFinance = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(finAmount);
    if (!finDesc.trim() || Number.isNaN(numeric)) return;
    await fetch('/api/finance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: finDate,
        category: finCategory,
        description: finDesc,
        type: finType,
        currency: finCurrency,
        amount: numeric,
        status: finType.startsWith('Actual') ? 'Cleared' : 'Planned',
      }),
    });
    setFinDesc('');
    setFinAmount('');
    await onRefreshState();
  };

  const handleDeleteFinance = async (id: string) => {
    await fetch(`/api/finance/${id}`, { method: 'DELETE' });
    await onRefreshState();
  };

  const exportCsvLedger = () => {
    const headers = ['Date', 'Type', 'Category', 'Description', 'Currency', 'Amount', 'Status'];
    const rows = financialEntries.map((r) => [
      r.date,
      r.type,
      `"${r.category.replace(/"/g, '""')}"`,
      `"${r.description.replace(/"/g, '""')}"`,
      r.currency,
      r.amount,
      r.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vikis-media-house-financial-ledger.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (section === 'org') {
    const stageData = ORG_STAGES[orgStage];
    return (
      <div className="space-y-8">
        <div className="border-b border-neutral-200 pb-5">
          <p className="text-xs uppercase tracking-widest text-[#123D2A] font-semibold">
            Phase 2 Deliverables
          </p>
          <h2 className="text-2xl sm:text-3xl font-editorial font-bold text-neutral-900 mt-1">
            Organisational Chart & All 18 Media Departments
          </h2>
        </div>

        {/* Scalable Org Chart */}
        <div className="border border-neutral-200 rounded-lg p-6 bg-white space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
              <Building className="w-4 h-4 text-[#123D2A]" />
              <span>Scalable Organisational Structure</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['startup', 'growing', 'established'] as const).map((k) => (
                <button
                  key={k}
                  onClick={() => setOrgStage(k)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    orgStage === k
                      ? 'bg-[#123D2A] text-white'
                      : 'bg-[#F4F6F4] text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {k === 'startup' ? 'Stage 1: Lean Startup' : k === 'growing' ? 'Stage 2: Growing' : 'Stage 3: Established'}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-[#F4F6F4] rounded-md text-xs text-neutral-700">
            <p className="font-semibold text-[#123D2A]">{stageData.label}</p>
            <p className="mt-1">{stageData.summary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {stageData.groups.map((grp) => (
              <div key={grp.head} className="border border-neutral-200 rounded-md p-4 bg-white">
                <p className="text-xs font-bold uppercase tracking-wider text-[#123D2A] pb-2 border-b border-neutral-200">
                  {grp.head}
                </p>
                <ul className="mt-3 space-y-2 text-xs text-neutral-700 list-disc list-inside">
                  {grp.roles.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* 18 Departments Directory */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h3 className="text-xl font-editorial font-bold text-neutral-900">
              18-Department Operational Matrix
            </h3>
            <input
              type="search"
              value={deptSearch}
              onChange={(e) => setDeptSearch(e.target.value)}
              placeholder="Filter departments..."
              className="px-3.5 py-2 text-xs border border-neutral-300 rounded-md w-full sm:w-64"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredDepts.map((dept) => (
              <div key={dept.id} className="border border-neutral-200 rounded-lg p-5 bg-white space-y-2.5 text-xs">
                <div className="flex items-baseline justify-between gap-2 border-b border-neutral-100 pb-2">
                  <h4 className="text-base font-editorial font-bold text-[#123D2A]">
                    {String(dept.id).padStart(2, '0')}. {dept.name}
                  </h4>
                </div>
                <p className="text-neutral-700 leading-relaxed">{dept.purpose}</p>
                <p className="text-neutral-600"><strong>Startup Owner:</strong> {dept.startupOwner}</p>
                <p className="text-neutral-600"><strong>Scaling Lead:</strong> {dept.scalingLead}</p>
                <p className="text-neutral-600"><strong>Needs:</strong> {dept.needs.join(', ')}</p>
                <p className="text-neutral-600"><strong>Software:</strong> {dept.software.join(', ')}</p>
                <p className="text-neutral-600"><strong>Works With:</strong> {dept.worksWith.join(', ')}</p>
                <p className="text-[#123D2A] bg-[#F4F6F4] p-2.5 rounded">
                  <strong>AI Assistance:</strong> {dept.aiRole}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (section === 'vikis-tv') {
    return (
      <div className="space-y-8">
        <div className="border-b border-neutral-200 pb-5">
          <p className="text-xs uppercase tracking-widest text-[#123D2A] font-semibold">
            Phase 4 Broadcast Deliverables
          </p>
          <h2 className="text-2xl sm:text-3xl font-editorial font-bold text-neutral-900 mt-1">
            Vikis TV Production Architecture, Equipment & YouTube Strategy
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 rounded-lg overflow-hidden border border-neutral-200 bg-[#0B291D]">
            <img
              src="/src/assets/images/vikis_tv_studio_1796546678310.jpg"
              alt="Vikis TV Studio Direction"
              referrerPolicy="no-referrer"
              className="w-full h-64 object-cover"
            />
            <div className="p-5 text-white space-y-2 text-xs">
              <p className="text-[#D4AF37] uppercase tracking-widest font-semibold">
                Video Intro / Outro & Broadcast Graphics Spec
              </p>
              <p className="text-neutral-300 leading-relaxed">
                <strong>Intro (4 seconds):</strong> Deep Green (#0B291D) sweep → Gold Crest animation → Crisp chimes → “VIKIS TV — TRUSTED NEWS. GLOBAL PERSPECTIVE.”
              </p>
              <p className="text-neutral-300 leading-relaxed">
                <strong>Lower-Thirds:</strong> Forest Green (#123D2A) bar with Gold 2px top border; speaker name in Playfair Display White, role in Plus Jakarta Sans Gold.
              </p>
              <p className="text-neutral-300 leading-relaxed">
                <strong>Thumbnails (1280×720):</strong> High-contrast subject portrait + max 3 bold words + subtle Vikis Crest corner lockup.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 border border-neutral-200 rounded-lg p-6 bg-white space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
              <Tv className="w-4 h-4 text-[#123D2A]" />
              <span>Affordable Nigerian Startup Equipment Tiers</span>
            </div>
            <div className="divide-y divide-neutral-200 text-xs">
              <div className="py-3 space-y-1">
                <p className="font-semibold text-[#123D2A]">Tier 1: Starter Mobile Studio (~NGN 180,000 – 320,000)</p>
                <p className="text-neutral-700">Existing 1080p/4K smartphone + Boya/Hollyland dual wireless mic + 1 LED softbox/ring light + sturdy tripod + acoustic curtain backdrop + CapCut / DaVinci Resolve (Free).</p>
              </div>
              <div className="py-3 space-y-1">
                <p className="font-semibold text-[#123D2A]">Tier 2: Growing Studio Desk (~NGN 1.1M – 2.2M)</p>
                <p className="text-neutral-700">Sony ZV-E10 or Canon EOS R50 + Rode Wireless GO II + 2-point Godox key/fill lights + lapel mics + teleprompter glass + OBS Studio livestreaming.</p>
              </div>
              <div className="py-3 space-y-1">
                <p className="font-semibold text-[#123D2A]">YouTube & Multi-Platform Publishing Strategy</p>
                <p className="text-neutral-700">Publish 3 horizontal shows weekly on YouTube, slice 1 vertical highlight clip (45–60s) from each episode for TikTok, Instagram Reels, and YouTube Shorts, and embed episodes directly in Vikis web articles.</p>
              </div>
            </div>
          </div>
        </div>

        <VikisTvStudio onRefreshState={onRefreshState} />
      </div>
    );
  }

  if (section === 'legal') {
    return (
      <div className="space-y-8">
        <div className="border-b border-neutral-200 pb-5">
          <p className="text-xs uppercase tracking-widest text-[#123D2A] font-semibold">
            Compliance & Governance Foundation
          </p>
          <h2 className="text-2xl sm:text-3xl font-editorial font-bold text-neutral-900 mt-1">
            Nigerian Legal Requirements & Journalism Ethics Framework
          </h2>
          <p className="text-xs text-neutral-600 mt-1">
            This guide distinguishes statutory legal obligations from recommended professional standards. Engage a qualified Nigerian corporate lawyer and chartered accountant before signing major contracts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {[
            {
              tag: 'Statutory Legal Requirement',
              title: '1. Business Structure & CAC Incorporation (CAMA 2020)',
              body: 'Register with the Corporate Affairs Commission (CAC). A Business Name is lowest-cost for solo beginnings, while a Private Limited Company (Ltd) provides liability separation and is strongly preferred by Nigerian banks, telcos, and international sponsors. Minimum adult age (18+) applies for company directors.',
            },
            {
              tag: 'Statutory Legal Requirement',
              title: '2. Tax Registration & Accounting (FIRS / State IRS)',
              body: 'Obtain your Tax Identification Number (TIN) upon CAC registration. File annual returns, maintain clean expense receipts, charge 7.5% VAT once applicable under Finance Act thresholds, and separate company funds from personal accounts.',
            },
            {
              tag: 'Statutory Legal Requirement',
              title: '3. Data Protection (NDPA 2023 & NDPC)',
              body: 'Under the Nigeria Data Protection Act 2023, publish a clear Privacy Policy, capture explicit consent on newsletter and ad-enquiry forms, protect subscriber data, and register with the Nigeria Data Protection Commission (NDPC) if processing thresholds apply.',
            },
            {
              tag: 'Statutory Legal Requirement',
              title: '4. Advertising Regulation (ARCON)',
              body: 'Commercial advertisements, advertorials, and regulated claims (financial products, health, alcohol) fall under the Advertising Regulatory Council of Nigeria (ARCON) Act. Clearly label all sponsored content and verify client ARCON clearance where required.',
            },
            {
              tag: 'Statutory Legal Requirement',
              title: '5. Copyright, Licensing & Defamation Liability',
              body: 'Use only Vikis-shot photos, written-permission images, or properly licensed stock assets (never scrape random web photos). Obtain signed model/interview release forms. Mitigate defamation/libel risk via documented proof, fair right-of-reply before publication, and immediate corrections.',
            },
            {
              tag: 'Recommended Professional Standard',
              title: '6. NPC / NUJ Journalism Ethics & Freelance Contracts',
              body: 'Align with the Nigerian Press Council (NPC) / NUJ Code of Ethics: editorial independence, accuracy, non-plagiarism, and privacy. Issue written freelance contributor agreements covering payment terms, original work warranties, and IP licensing.',
            },
          ].map((card) => (
            <div key={card.title} className="border border-neutral-200 rounded-lg p-5 bg-white space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#123D2A]">
                <Scale className="w-3.5 h-3.5" />
                <span>{card.tag}</span>
              </div>
              <h3 className="text-base font-editorial font-bold text-neutral-900">{card.title}</h3>
              <p className="text-neutral-700 leading-relaxed">{card.body}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'growth') {
    return (
      <div className="space-y-8">
        <div className="border-b border-neutral-200 pb-5">
          <p className="text-xs uppercase tracking-widest text-[#123D2A] font-semibold">
            Phase 7 & 8 Deliverables
          </p>
          <h2 className="text-2xl sm:text-3xl font-editorial font-bold text-neutral-900 mt-1">
            12-Month Nigerian, Pan-African & International Expansion Roadmap
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
          {[
            {
              quarter: 'Months 1–3 · Foundation & Nigeria Core',
              focus: 'Lagos & Abuja Credibility',
              items: [
                'Complete CAC registration, corporate banking & Wix CMS feed link',
                'Publish 3 verified articles/week + 2 Vikis TV clips/week',
                'Launch Morning Briefing newsletter & WhatsApp Channel',
                'Close first 2–3 Media Production or SME Direct Ad clients',
              ],
            },
            {
              quarter: 'Months 4–6 · Search & Video Velocity',
              focus: 'SEO & YouTube Authority',
              items: [
                'Optimize evergreen Nigeria Policy & Business explainers for Google Search',
                'Scale Vikis TV to 3 weekly shows + daily Shorts/Reels',
                'Publish first original mini-documentary & investigative feature',
                'Begin outreach to Nigerian banks, fintechs, and universities',
              ],
            },
            {
              quarter: 'Months 7–9 · Pan-African & Diaspora Reach',
              focus: 'ECOWAS, AfCFTA & UK/US Diaspora',
              items: [
                'Add part-time stringers/correspondents in Accra, Nairobi, and London',
                'Launch diaspora-focused USD newsletter & business briefings',
                'Apply for YouTube Partner Program once organic thresholds are met',
                'Host first virtual Pan-African Business & Policy Roundtable',
              ],
            },
            {
              quarter: 'Months 10–12 · Institutional Authority',
              focus: 'Retainers & Regional Recognition',
              items: [
                'Package quarterly/annual corporate brand partnerships',
                'Evaluate optional reader membership tier for deep-dive reports',
                'Publish Year-1 Transparency & Impact Report',
                'Expand Tier-2 Vikis TV studio hardware from retained earnings',
              ],
            },
          ].map((q) => (
            <div key={q.quarter} className="border border-neutral-200 rounded-lg p-5 bg-white space-y-3">
              <div className="flex items-center gap-1.5 text-[#123D2A] font-semibold">
                <Globe className="w-4 h-4" />
                <span>{q.quarter}</span>
              </div>
              <p className="font-editorial font-bold text-base text-neutral-900">{q.focus}</p>
              <ul className="space-y-1.5 text-neutral-700 list-disc list-inside leading-relaxed">
                {q.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Finance Ledger View
  return (
    <div className="space-y-8">
      <div className="border-b border-neutral-200 pb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#123D2A] font-semibold">
            Financial Governance
          </p>
          <h2 className="text-2xl sm:text-3xl font-editorial font-bold text-neutral-900 mt-1">
            Financial Management, Budgets & Actual vs Projected Ledger
          </h2>
        </div>
        <button
          onClick={exportCsvLedger}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D] whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" /> Download Spreadsheet (CSV)
        </button>
      </div>

      {/* KPI Strip strictly separating Projected vs Actual */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Projected Income (NGN)', value: totalsNgn.projIn, tone: 'text-neutral-700' },
          { label: 'Actual Income (NGN)', value: totalsNgn.actIn, tone: 'text-[#123D2A]' },
          { label: 'Projected Expenses (NGN)', value: totalsNgn.projOut, tone: 'text-neutral-700' },
          { label: 'Actual Expenses (NGN)', value: totalsNgn.actOut, tone: 'text-amber-800' },
          {
            label: 'Actual Net Cash Flow (NGN)',
            value: totalsNgn.actualNet,
            tone: totalsNgn.actualNet >= 0 ? 'text-[#123D2A]' : 'text-red-700',
          },
        ].map((kpi) => (
          <div key={kpi.label} className="border border-neutral-200 rounded-lg p-4 bg-white">
            <p className="text-[11px] text-neutral-500">{kpi.label}</p>
            <p className={`text-lg font-mono font-bold tabular-nums mt-1 ${kpi.tone}`}>
              ₦{kpi.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 border border-neutral-200 rounded-lg p-5 bg-white space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
            <Plus className="w-4 h-4 text-[#123D2A]" />
            <span>Record Financial Entry</span>
          </div>
          <form onSubmit={handleAddFinance} className="space-y-3 text-xs">
            <input
              type="date"
              value={finDate}
              onChange={(e) => setFinDate(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded font-mono"
            />
            <select
              value={finType}
              onChange={(e) => setFinType(e.target.value as FinancialEntry['type'])}
              className="w-full px-3 py-2 border border-neutral-300 rounded bg-white"
            >
              <option>Actual Income</option>
              <option>Actual Expense</option>
              <option>Projected Income</option>
              <option>Projected Expense</option>
            </select>
            <select
              value={finCategory}
              onChange={(e) => setFinCategory(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded bg-white"
            >
              <option>Direct Advertising</option>
              <option>Sponsored Content</option>
              <option>Media Production Services</option>
              <option>Newsletter / Video Sponsorship</option>
              <option>Staff & Freelancer Payments</option>
              <option>Equipment Purchases</option>
              <option>Software & Website Hosting</option>
              <option>Startup Legal & CAC</option>
            </select>
            <input
              type="text"
              required
              value={finDesc}
              onChange={(e) => setFinDesc(e.target.value)}
              placeholder="Description (e.g., Invoice #001 cleared)"
              className="w-full px-3 py-2 border border-neutral-300 rounded"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={finCurrency}
                onChange={(e) => setFinCurrency(e.target.value as 'NGN' | 'USD')}
                className="px-2.5 py-2 border border-neutral-300 rounded bg-white"
              >
                <option value="NGN">NGN</option>
                <option value="USD">USD</option>
              </select>
              <input
                type="number"
                required
                min={0}
                value={finAmount}
                onChange={(e) => setFinAmount(e.target.value)}
                placeholder="Amount"
                className="col-span-2 px-3 py-2 border border-neutral-300 rounded font-mono"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-[#123D2A] text-white font-semibold rounded hover:bg-[#0B291D]"
            >
              Save to Ledger
            </button>
          </form>
        </div>

        <div className="lg:col-span-8 border border-neutral-200 rounded-lg overflow-hidden bg-white">
          <div className="px-5 py-3.5 border-b border-neutral-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-900">
              Projected vs Actual Cash-Flow Register
            </h3>
            <span className="text-xs text-neutral-500">Seed rows marked (Projected)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F6F4] text-neutral-700 border-b border-neutral-200">
                <tr>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {financialEntries.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F4F6F4]/50">
                    <td className="py-2.5 px-3 font-mono tabular-nums text-neutral-600">{row.date}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`font-medium ${
                          row.type.includes('Income') ? 'text-[#123D2A]' : 'text-amber-800'
                        }`}
                      >
                        {row.type}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-neutral-800">
                      <span className="font-medium">{row.category}:</span> {row.description}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold">
                      {row.currency} {row.amount.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => handleDeleteFinance(row.id)}
                        className="text-neutral-400 hover:text-red-700"
                        aria-label="Delete entry"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
