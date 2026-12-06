import React, { useState } from 'react';
import {
  Banknote,
  Building2,
  Copy,
  Check,
  FileSpreadsheet,
  Printer,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { AdEnquiry } from '../types/vikis';
import { REVENUE_STREAMS, SCENARIOS_3 } from '../data/vikisBlueprint';
import { VikisCrestSvg } from './VikisLogo';

interface RevenueAndSalesDeskProps {
  adEnquiries: AdEnquiry[];
  onRefreshState: () => Promise<void>;
}

const RATE_CARD = [
  { package: 'Homepage Leaderboard Banner (970×90)', duration: '30 Days', ngn: '180,000', usd: '125' },
  { package: 'In-Article Mid-Page Banner (728×90)', duration: '30 Days', ngn: '120,000', usd: '85' },
  { package: 'Section Exclusive Sponsor (Business / Tech / Politics)', duration: '30 Days', ngn: '280,000', usd: '195' },
  { package: 'Clearly Labelled Sponsored Feature Article', duration: 'Permanent Archive', ngn: '150,000', usd: '110' },
  { package: 'Official Press Release Distribution (Labelled)', duration: 'Single Release', ngn: '65,000', usd: '45' },
  { package: 'Vikis Morning Briefing Newsletter Sponsor', duration: '1 Weekly Edition', ngn: '55,000', usd: '40' },
  { package: 'Vikis TV Show Title Sponsor (4 Episodes)', duration: '4 Weeks', ngn: '360,000', usd: '250' },
  { package: 'Corporate Video / Executive Interview Production', duration: 'Per Shoot', ngn: '250,000', usd: '180' },
];

const OUTREACH_TEMPLATES = [
  {
    sector: 'Nigerian Banks & FinTechs',
    subject: 'Partnership Opportunity: Reaching Nigerian & Diaspora Decision-Makers via Vikis Business Desk',
    body: `Dear [Marketing / Corporate Communications Lead],\n\nI am writing from Vikis Media House (Trusted News. Global Perspective.), an independent Nigerian digital news and video platform covering Business, Policy, and Technology across Nigeria, Africa, and the diaspora.\n\nWe are opening Q1/Q2 commercial slots for our Business & Economy Desk and Lagos Markets Live video programme—including clearly labelled financial literacy series and executive briefings.\n\nPlease note we share verified live analytics from Google Analytics and YouTube Studio prior to any campaign booking. Would you be open to a 15-minute call this week to review our Media Kit and Rate Card?\n\nWarm regards,\n[Your Name], Vikis Media House`,
  },
  {
    sector: 'Telecoms & Technology Companies',
    subject: 'Vikis Tech & Vikis TV Sponsorship Proposal — [Brand Name]',
    body: `Dear [Brand Partnerships Team],\n\nVikis Media House covers Nigerian digital infrastructure, fintech engineering, and consumer technology through verified reporting and Vikis TV explainers.\n\nWe would love to explore a transparent brand partnership around our Tech & Innovation section or a sponsored product literacy video series.\n\nI have attached our Rate Card and Media Kit. Let us know a convenient time to discuss alignment.\n\nBest regards,\n[Your Name], Vikis Media House`,
  },
  {
    sector: 'Universities & Educational Institutions',
    subject: 'Admissions & Executive Education Visibility on Vikis Media House',
    body: `Dear [Admissions / PR Director],\n\nVikis Media House connects Nigerian students, parents, and young professionals with trusted educational, career, and policy news.\n\nWe offer dedicated admissions campaign banners, clearly labelled institutional press releases, and campus coverage video packages through Vikis TV.\n\nMay we send over our starter academic campaign package?\n\nSincerely,\n[Your Name], Vikis Media House`,
  },
  {
    sector: 'International & Diaspora Brands',
    subject: 'Connecting [Brand Name] with Global Nigerian & Pan-African Readers',
    body: `Dear [Growth / International Marketing Lead],\n\nVikis Media House delivers verified Nigerian and Pan-African news, business analysis, and video journalism tailored to both domestic professionals and the UK/US/European diaspora.\n\nOur USD commercial packages cover newsletter sponsorships, Vikis TV pre-roll integrations, and branded diaspora briefings.\n\nHappy to share our current Media Kit and verified audience metrics.\n\nBest regards,\n[Your Name], Vikis Media House`,
  },
];

export const RevenueAndSalesDesk: React.FC<RevenueAndSalesDeskProps> = ({
  adEnquiries,
  onRefreshState,
}) => {
  const [subTab, setSubTab] = useState<'streams' | 'scenarios' | 'mediakit' | 'outreach' | 'invoice' | 'crm'>('streams');
  const [selectedStream, setSelectedStream] = useState(REVENUE_STREAMS[0].code);
  const [copiedEmailIdx, setCopiedEmailIdx] = useState<number | null>(null);

  // Invoice generator state
  const [invClient, setInvClient] = useState('Sample Corporate Partner Ltd');
  const [invNumber, setInvNumber] = useState('VMH-INV-2026-001');
  const [invCurrency, setInvCurrency] = useState<'NGN' | 'USD'>('NGN');
  const [applyVat, setApplyVat] = useState(true);
  const [invItems, setInvItems] = useState([
    { desc: 'Homepage Leaderboard Banner Placement (30 Days)', qty: 1, rate: 180000 },
    { desc: 'Clearly Labelled Sponsored Feature Article', qty: 1, rate: 150000 },
  ]);

  // Add CRM prospect state
  const [newCompany, setNewCompany] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPkg, setNewPkg] = useState('Direct Display Advertising');

  const activeStream = REVENUE_STREAMS.find((s) => s.code === selectedStream) || REVENUE_STREAMS[0];
  const subtotal = invItems.reduce((sum, item) => sum + item.qty * item.rate, 0);
  const vatAmount = applyVat ? subtotal * 0.075 : 0;
  const totalAmount = subtotal + vatAmount;

  const updateEnquiryStatus = async (id: string, status: AdEnquiry['status']) => {
    await fetch(`/api/ad-enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await onRefreshState();
  };

  const handleQuickAddCrm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newContact.trim() || !newEmail.trim()) return;
    await fetch('/api/ad-enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        companyName: newCompany,
        contactName: newContact,
        email: newEmail,
        packageInterest: newPkg,
        budgetRange: 'NGN 250,000 - 1,000,000',
      }),
    });
    setNewCompany('');
    setNewContact('');
    setNewEmail('');
    await onRefreshState();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-neutral-200 pb-5">
        <p className="text-xs uppercase tracking-widest text-[#123D2A] font-semibold">
          Phase 6 Deliverables
        </p>
        <h2 className="text-2xl sm:text-3xl font-editorial font-bold text-neutral-900 mt-1">
          Revenue Engine & Commercial Advertising Department
        </h2>
        <p className="text-xs text-neutral-600 mt-1">
          Realistic Nigerian & international monetisation architecture—zero invented audience figures or guaranteed income claims.
        </p>
      </div>

      {/* Important Account Holder / Age Compliance Notice */}
      <div className="border border-neutral-300 bg-[#F4F6F4] rounded-md p-4 flex items-start gap-3 text-xs text-neutral-800">
        <ShieldCheck className="w-5 h-5 text-[#123D2A] shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-[#123D2A]">
            Legal Payment & Identity Verification Readiness (Founder Age: 24)
          </p>
          <p className="mt-0.5 leading-relaxed">
            As an adult Nigerian citizen (24), Victor Uchechukwu Asomugha is legally eligible to register CAC Business Name / Ltd directly, open corporate bank accounts, activate Paystack/Flutterwave settlement, and verify Google AdSense / YouTube Partner payouts in his own name using valid NIN/BVN. Complete these commercial setups whenever you are ready to activate the revenue phase.
          </p>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5 border-b border-neutral-200 pb-3">
        {[
          { id: 'streams', label: '11 Revenue Streams (A–K)' },
          { id: 'scenarios', label: '3 Business Scenarios' },
          { id: 'mediakit', label: 'Media Kit & Rate Card' },
          { id: 'outreach', label: 'Proposals & Outreach Emails' },
          { id: 'invoice', label: 'Invoice Builder' },
          { id: 'crm', label: `Advertiser CRM (${adEnquiries.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id as typeof subTab)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === t.id
                ? 'bg-[#123D2A] text-white'
                : 'bg-[#F4F6F4] text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'streams' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-1.5">
            {REVENUE_STREAMS.map((stream) => (
              <button
                key={stream.code}
                onClick={() => setSelectedStream(stream.code)}
                className={`w-full text-left px-3.5 py-2.5 text-xs rounded-md border transition-colors flex items-center justify-between ${
                  selectedStream === stream.code
                    ? 'bg-[#123D2A] text-white border-[#123D2A]'
                    : 'bg-white text-neutral-800 border-neutral-200 hover:bg-[#F4F6F4]'
                }`}
              >
                <span className="font-medium">
                  {stream.code}. {stream.name}
                </span>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 border border-neutral-200 rounded-lg p-6 bg-white space-y-4">
            <div className="border-b border-neutral-200 pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#123D2A]">
                Revenue Stream {activeStream.code}
              </span>
              <h3 className="text-2xl font-editorial font-bold text-neutral-900 mt-1">
                {activeStream.name}
              </h3>
            </div>

            <dl className="divide-y divide-neutral-200 text-xs">
              {[
                ['How It Works', activeStream.howItWorks],
                ['What You Must Set Up', activeStream.setup],
                ['Required Accounts', activeStream.accounts],
                ['Equipment / Software', activeStream.tools],
                ['Estimated Startup Cost', activeStream.startupCost],
                ['Eligibility Requirements', activeStream.eligibility],
                ['Target Customers', activeStream.customers],
                ['Pricing Guidance', activeStream.pricing],
                ['Legal Payment Collection', activeStream.payments],
                ['Success Metrics (KPIs)', activeStream.kpis],
              ].map(([label, val]) => (
                <div key={label} className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="font-semibold text-neutral-900">{label}</dt>
                  <dd className="sm:col-span-2 text-neutral-700 leading-relaxed">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}

      {subTab === 'scenarios' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SCENARIOS_3.map((sc) => (
            <div key={sc.tier} className="border border-neutral-200 rounded-lg p-6 bg-white flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <h3 className="text-lg font-editorial font-bold text-[#123D2A]">{sc.tier}</h3>
                <p className="text-xs font-mono font-semibold text-neutral-900 bg-[#F4F6F4] p-2.5 rounded">
                  {sc.budget}
                </p>
                <div className="space-y-2 text-xs text-neutral-700">
                  <p><strong>Team Structure:</strong> {sc.team}</p>
                  <p><strong>Equipment & Tools:</strong> {sc.gear}</p>
                  <p><strong>Priority Income Streams:</strong> {sc.primaryRevenue}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-neutral-200 text-xs text-neutral-600">
                <strong>Target Milestone:</strong> {sc.milestone}
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'mediakit' && (
        <div className="space-y-8">
          <div className="border border-neutral-200 rounded-lg p-6 bg-[#0B291D] text-white space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#D4AF37] font-semibold">
                  Vikis Media House Official Media Kit (Honest Metrics Policy)
                </p>
                <h3 className="text-2xl font-editorial font-bold mt-1">
                  Trusted News. Global Perspective.
                </h3>
              </div>
              <VikisCrestSvg size={44} />
            </div>
            <p className="text-xs text-neutral-300 max-w-2xl leading-relaxed">
              Vikis Media House connects brands with Nigerian professionals, business founders, policy watchers, and international diaspora readers. Attach verified live screenshots from Google Analytics 4 and YouTube Studio when sending this kit—never estimate or invent traffic figures.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
              <div className="bg-white/10 p-3.5 rounded">
                <p className="text-[#D4AF37] font-semibold">Monthly Web Readers</p>
                <p className="font-mono mt-1">[Insert Verified GA4 Export]</p>
              </div>
              <div className="bg-white/10 p-3.5 rounded">
                <p className="text-[#D4AF37] font-semibold">Newsletter Subscribers</p>
                <p className="font-mono mt-1">[Insert Verified ESP Count]</p>
              </div>
              <div className="bg-white/10 p-3.5 rounded">
                <p className="text-[#D4AF37] font-semibold">Vikis TV Watch Hours</p>
                <p className="font-mono mt-1">[Insert Verified YouTube Studio]</p>
              </div>
            </div>
          </div>

          <div className="border border-neutral-200 rounded-lg overflow-hidden bg-white">
            <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
              <h3 className="text-lg font-editorial font-bold text-neutral-900">
                Commercial Advertising Rate Card (NGN & USD)
              </h3>
              <span className="text-xs text-neutral-500">Excludes 7.5% VAT where applicable</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F6F4] text-neutral-700 border-b border-neutral-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Placement / Package</th>
                    <th className="py-3 px-4 font-semibold">Duration</th>
                    <th className="py-3 px-4 font-semibold text-right">NGN Rate (₦)</th>
                    <th className="py-3 px-4 font-semibold text-right">USD Rate ($)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 tabular-nums font-mono">
                  {RATE_CARD.map((row) => (
                    <tr key={row.package} className="hover:bg-[#F4F6F4]/50">
                      <td className="py-3 px-4 font-sans font-medium text-neutral-900">{row.package}</td>
                      <td className="py-3 px-4 font-sans text-neutral-600">{row.duration}</td>
                      <td className="py-3 px-4 text-right text-[#123D2A] font-semibold">₦{row.ngn}</td>
                      <td className="py-3 px-4 text-right text-neutral-800">${row.usd}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'outreach' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {OUTREACH_TEMPLATES.map((tpl, idx) => (
            <div key={tpl.sector} className="border border-neutral-200 rounded-lg p-5 bg-white space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#123D2A]">
                  {tpl.sector}
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`Subject: ${tpl.subject}\n\n${tpl.body}`);
                    setCopiedEmailIdx(idx);
                    setTimeout(() => setCopiedEmailIdx(null), 1500);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#123D2A] hover:underline"
                >
                  {copiedEmailIdx === idx ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedEmailIdx === idx ? 'Copied' : 'Copy Email'}
                </button>
              </div>
              <p className="text-xs font-semibold text-neutral-900">Subject: {tpl.subject}</p>
              <pre className="whitespace-pre-wrap font-sans text-xs text-neutral-700 bg-[#F4F6F4] p-3.5 rounded border border-neutral-200 leading-relaxed">
                {tpl.body}
              </pre>
            </div>
          ))}
        </div>
      )}

      {subTab === 'invoice' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 border border-neutral-200 rounded-lg p-5 bg-white space-y-4 no-print">
            <h3 className="text-base font-editorial font-bold text-neutral-900">
              Configure Client Invoice
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-neutral-700 mb-1">Client / Brand Name</label>
                <input
                  type="text"
                  value={invClient}
                  onChange={(e) => setInvClient(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Invoice No.</label>
                  <input
                    type="text"
                    value={invNumber}
                    onChange={(e) => setInvNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Currency</label>
                  <select
                    value={invCurrency}
                    onChange={(e) => setInvCurrency(e.target.value as 'NGN' | 'USD')}
                    className="w-full px-3 py-2 border border-neutral-300 rounded bg-white"
                  >
                    <option value="NGN">NGN (₦)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-neutral-700">
                <input
                  type="checkbox"
                  checked={applyVat}
                  onChange={(e) => setApplyVat(e.target.checked)}
                />
                <span>Include 7.5% Nigerian VAT</span>
              </label>

              <div className="space-y-2 pt-2 border-t border-neutral-200">
                <p className="font-semibold text-neutral-800">Line Items</p>
                {invItems.map((it, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={it.desc}
                      onChange={(e) => {
                        const next = [...invItems];
                        next[i].desc = e.target.value;
                        setInvItems(next);
                      }}
                      className="col-span-7 px-2.5 py-1.5 border border-neutral-300 rounded"
                    />
                    <input
                      type="number"
                      min={1}
                      value={it.qty}
                      onChange={(e) => {
                        const next = [...invItems];
                        next[i].qty = Math.max(1, Number(e.target.value));
                        setInvItems(next);
                      }}
                      className="col-span-2 px-2 py-1.5 border border-neutral-300 rounded font-mono"
                    />
                    <input
                      type="number"
                      min={0}
                      value={it.rate}
                      onChange={(e) => {
                        const next = [...invItems];
                        next[i].rate = Math.max(0, Number(e.target.value));
                        setInvItems(next);
                      }}
                      className="col-span-3 px-2 py-1.5 border border-neutral-300 rounded font-mono"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setInvItems([...invItems, { desc: 'New Media Placement', qty: 1, rate: 100000 }])
                  }
                  className="text-xs font-medium text-[#123D2A] underline"
                >
                  + Add Line Item
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 border border-neutral-300 rounded-lg p-8 bg-white space-y-6">
            <div className="flex items-start justify-between border-b-2 border-[#123D2A] pb-4">
              <div className="flex items-center gap-3">
                <VikisCrestSvg size={38} />
                <div>
                  <h4 className="font-editorial font-bold text-xl text-[#123D2A]">VIKIS MEDIA HOUSE</h4>
                  <p className="text-[11px] text-neutral-500">Commercial & Advertising Department · Nigeria</p>
                </div>
              </div>
              <div className="text-right text-xs">
                <p className="font-bold text-neutral-900">COMMERCIAL INVOICE</p>
                <p className="font-mono text-neutral-600">{invNumber}</p>
              </div>
            </div>

            <div className="flex justify-between text-xs text-neutral-700">
              <div>
                <p className="text-neutral-500">Billed To:</p>
                <p className="font-semibold text-neutral-900 text-sm">{invClient}</p>
              </div>
              <div className="text-right">
                <p className="text-neutral-500">Issue Date:</p>
                <p className="font-mono">{new Date().toISOString().slice(0, 10)}</p>
              </div>
            </div>

            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#F4F6F4] border-y border-neutral-200 text-neutral-700">
                  <th className="py-2 px-3 text-left">Description</th>
                  <th className="py-2 px-3 text-right">Qty</th>
                  <th className="py-2 px-3 text-right">Unit ({invCurrency})</th>
                  <th className="py-2 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 tabular-nums font-mono">
                {invItems.map((it, i) => (
                  <tr key={i}>
                    <td className="py-2.5 px-3 font-sans text-neutral-900">{it.desc}</td>
                    <td className="py-2.5 px-3 text-right">{it.qty}</td>
                    <td className="py-2.5 px-3 text-right">{it.rate.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right">{(it.qty * it.rate).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex flex-col items-end text-xs space-y-1 font-mono tabular-nums pt-2 border-t border-neutral-200">
              <div className="flex justify-between w-56">
                <span className="font-sans text-neutral-600">Subtotal</span>
                <span>{invCurrency} {subtotal.toLocaleString()}</span>
              </div>
              {applyVat && (
                <div className="flex justify-between w-56">
                  <span className="font-sans text-neutral-600">VAT (7.5%)</span>
                  <span>{invCurrency} {vatAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between w-56 text-sm font-bold text-[#123D2A] pt-1 border-t border-neutral-300">
                <span className="font-sans">Total Due</span>
                <span>{invCurrency} {totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200 flex items-center justify-between text-[11px] text-neutral-500">
              <span>Vikis Media House · HQ: Umuahia, Abia State · Tel: 08120498966, 09017134610</span>
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#123D2A] text-white rounded font-sans font-semibold"
              >
                <Printer className="w-3.5 h-3.5" /> Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {subTab === 'crm' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 border border-neutral-200 rounded-lg p-5 bg-white space-y-3">
            <h3 className="text-base font-editorial font-bold text-neutral-900">
              Log Commercial Prospect
            </h3>
            <form onSubmit={handleQuickAddCrm} className="space-y-3 text-xs">
              <input
                type="text"
                required
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
                placeholder="Company Name"
                className="w-full px-3 py-2 border border-neutral-300 rounded"
              />
              <input
                type="text"
                required
                value={newContact}
                onChange={(e) => setNewContact(e.target.value)}
                placeholder="Contact Person"
                className="w-full px-3 py-2 border border-neutral-300 rounded"
              />
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Corporate Email"
                className="w-full px-3 py-2 border border-neutral-300 rounded"
              />
              <select
                value={newPkg}
                onChange={(e) => setNewPkg(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded bg-white"
              >
                <option>Direct Display Advertising</option>
                <option>Sponsored Feature / Press Release</option>
                <option>Vikis TV Show Sponsorship</option>
                <option>Corporate Media Production</option>
              </select>
              <button
                type="submit"
                className="w-full py-2 px-4 bg-[#123D2A] text-white font-semibold rounded hover:bg-[#0B291D]"
              >
                Add to Advertiser CRM
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 border border-neutral-200 rounded-lg p-5 bg-white space-y-3">
            <h3 className="text-base font-editorial font-bold text-neutral-900">
              Advertiser & Sponsorship Pipeline
            </h3>
            {adEnquiries.length === 0 ? (
              <div className="p-8 text-center bg-[#F4F6F4] rounded text-xs text-neutral-600">
                No advertiser enquiries logged yet. Prospects submitted on the public “Advertise With Us” page or logged here will appear in this CRM database.
              </div>
            ) : (
              <div className="divide-y divide-neutral-200">
                {adEnquiries.map((adv) => (
                  <div key={adv.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-neutral-900">
                        {adv.companyName} · <span className="font-normal text-neutral-600">{adv.contactName}</span>
                      </p>
                      <p className="text-neutral-500">
                        {adv.packageInterest} · {adv.budgetRange} · {adv.email}
                      </p>
                    </div>
                    <select
                      value={adv.status}
                      onChange={(e) =>
                        updateEnquiryStatus(adv.id, e.target.value as AdEnquiry['status'])
                      }
                      className="px-2.5 py-1.5 border border-neutral-300 rounded bg-white text-xs shrink-0"
                    >
                      <option>New</option>
                      <option>Qualified</option>
                      <option>Proposal Sent</option>
                      <option>Active Campaign</option>
                      <option>Archived</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
