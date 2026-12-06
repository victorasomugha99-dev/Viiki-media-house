import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Palette,
  Building2,
  Newspaper,
  Tv,
  Banknote,
  Scale,
  Globe,
  Calculator,
  LayoutDashboard,
  ArrowLeft,
  RefreshCw,
  Mail,
  Sparkles,
  Link2,
} from 'lucide-react';
import type { PhaseItem, VikisStoreState } from '../types/vikis';
import { BrandAssetsPanel } from './BrandAssetsPanel';
import { BrandSocialStudio } from './BrandSocialStudio';
import { NewsroomCmsDesk } from './NewsroomCmsDesk';
import { RevenueAndSalesDesk } from './RevenueAndSalesDesk';
import { FinanceLegalGrowthDesk } from './FinanceLegalGrowthDesk';
import { WorkspaceDesk } from './WorkspaceDesk';
import { DomainLaunchDesk } from './DomainLaunchDesk';
import { BRAND_COLORS } from '../data/vikisBlueprint';

export type OperationsTab =
  | 'overview'
  | 'brand-assets'
  | 'workspace'
  | 'domain'
  | 'brand'
  | 'org'
  | 'newsroom'
  | 'vikis-tv'
  | 'revenue'
  | 'finance'
  | 'legal'
  | 'growth';

interface OperationsHubProps {
  store: VikisStoreState;
  initialTab?: OperationsTab;
  onRefreshState: () => Promise<void>;
  onReturnToPublic: () => void;
}

const NAV_ITEMS: Array<{ id: OperationsTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: '8-Phase Build & Audit', icon: LayoutDashboard },
  { id: 'brand-assets', label: 'Brand Assets', icon: Sparkles },
  { id: 'workspace', label: 'Gmail & Google Docs', icon: Mail },
  { id: 'domain', label: 'Domain & SEO Launch', icon: Link2 },
  { id: 'brand', label: 'Brand & Social Studio', icon: Palette },
  { id: 'org', label: 'Organisation & 18 Depts', icon: Building2 },
  { id: 'newsroom', label: 'Newsroom CMS & AI Desk', icon: Newspaper },
  { id: 'vikis-tv', label: 'Vikis TV Blueprint', icon: Tv },
  { id: 'revenue', label: 'Revenue & Ad Sales', icon: Banknote },
  { id: 'finance', label: 'Financial Ledger & CSV', icon: Calculator },
  { id: 'legal', label: 'Legal & Journalism Ethics', icon: Scale },
  { id: 'growth', label: '12-Month Growth Plan', icon: Globe },
];

export const OperationsHub: React.FC<OperationsHubProps> = ({
  store,
  initialTab = 'overview',
  onRefreshState,
  onReturnToPublic,
}) => {
  const [activeTab, setActiveTab] = useState<OperationsTab>(initialTab);
  const [wixSyncing, setWixSyncing] = useState(false);
  const [wixSyncMsg, setWixSyncMsg] = useState<string | null>(null);

  const handlePhaseStatusChange = async (phase: PhaseItem, status: PhaseItem['status']) => {
    await fetch(`/api/phases/${phase.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await onRefreshState();
  };

  const handleSyncWixNow = async () => {
    setWixSyncing(true);
    setWixSyncMsg(null);
    try {
      const res = await fetch('/api/wix/sync', { method: 'POST' });
      const data = await res.json();
      await onRefreshState();
      if (data.audit?.syncError) {
        setWixSyncMsg(`Sync warning: ${data.audit.syncError}`);
      } else {
        setWixSyncMsg(
          `Synced ${data.audit?.livePostCount ?? 0} live Wix Headless stories (${data.audit?.categoriesFound?.length ?? 0} categories).`
        );
      }
    } catch {
      setWixSyncMsg('Could not reach /api/wix/sync.');
    } finally {
      setWixSyncing(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F4F6F4] flex flex-col lg:flex-row">
      {/* Left Sidebar Navigation (256px on desktop) */}
      <aside className="lg:w-64 bg-[#0B291D] text-white shrink-0 border-r border-[#123D2A] no-print">
        <div className="p-5 border-b border-white/10">
          <p className="text-[11px] uppercase tracking-widest text-[#D4AF37] font-semibold">
            Executive Command
          </p>
          <p className="font-editorial font-bold text-lg text-white mt-0.5">
            Vikis Operations Hub
          </p>
          <button
            onClick={onReturnToPublic}
            className="mt-3 inline-flex items-center gap-1.5 text-xs text-neutral-300 hover:text-[#D4AF37] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Public Website
          </button>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 text-left ${
                  active
                    ? 'bg-[#123D2A] text-[#D4AF37] border border-[#D4AF37]/40'
                    : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Operations Canvas */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="border-b border-neutral-200 pb-5">
              <p className="text-xs uppercase tracking-widest text-[#123D2A] font-semibold">
                Honest Implementation Status & Founder Approvals
              </p>
              <h1 className="text-2xl sm:text-3xl font-editorial font-bold text-neutral-900 mt-1">
                8-Phase Vikis Media House Build-Up Tracker
              </h1>
              <p className="text-xs text-neutral-600 mt-1 max-w-3xl">
                Every internal system (website front-end, CMS workflow, Gemini AI editorial desk, brand studio, media kit, invoice builder, CRM, and financial ledger) is live here. External steps requiring your Wix login, CAC filing, or payment accounts are explicitly marked.
              </p>
            </div>

            {/* Live Counters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white border border-neutral-200 rounded-lg p-4">
                <p className="text-[11px] text-neutral-500">Verified Published Stories</p>
                <p className="text-2xl font-mono font-bold tabular-nums text-[#123D2A] mt-1">
                  {store.stories.filter((s) => s.workflowStage === 'Published').length}
                </p>
              </div>
              <div className="bg-white border border-neutral-200 rounded-lg p-4">
                <p className="text-[11px] text-neutral-500">Newsletter Subscribers</p>
                <p className="text-2xl font-mono font-bold tabular-nums text-neutral-900 mt-1">
                  {store.subscribers.length}
                </p>
              </div>
              <div className="bg-white border border-neutral-200 rounded-lg p-4">
                <p className="text-[11px] text-neutral-500">Advertiser CRM Records</p>
                <p className="text-2xl font-mono font-bold tabular-nums text-neutral-900 mt-1">
                  {store.adEnquiries.length}
                </p>
              </div>
              <div className="bg-white border border-neutral-200 rounded-lg p-4">
                <p className="text-[11px] text-neutral-500">Financial Ledger Rows</p>
                <p className="text-2xl font-mono font-bold tabular-nums text-neutral-900 mt-1">
                  {store.financialEntries.length}
                </p>
              </div>
            </div>

            {/* Live Wix Headless Audit & Connection Status */}
            <div className="bg-white border border-neutral-300 rounded-lg p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-neutral-200 pb-4">
                <div>
                  <h2 className="text-lg font-editorial font-bold text-[#123D2A]">
                    Live Wix Headless Website Audit & Read-Sync
                  </h2>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    Connected read-only via Wix Headless public visitor OAuth (<span className="font-mono">clientId: {store.wixAudit?.clientId || 'ce42cbdd-a1ef-4563-97ce-f6a2b800e001'}</span>). No Wix password required.
                  </p>
                </div>
                <button
                  onClick={handleSyncWixNow}
                  disabled={wixSyncing}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${wixSyncing ? 'animate-spin' : ''}`} />
                  {wixSyncing ? 'Syncing Wix...' : 'Sync Live Wix Stories Now'}
                </button>
              </div>

              {wixSyncMsg && (
                <p className="text-xs font-medium text-[#123D2A] bg-[#F4F6F4] border border-[#123D2A]/20 rounded px-3 py-2">
                  {wixSyncMsg}
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-neutral-700">
                <div className="p-4 bg-[#F4F6F4] rounded border border-neutral-200 space-y-2">
                  <p className="font-semibold text-neutral-900">1. Audited Wix Headless Site State</p>
                  <p>
                    <strong>Target Host:</strong>{' '}
                    <a
                      href={store.wixAudit?.siteUrl || 'https://headless-hrxxhqkjvdy-victorasomugha99-1410.wix-site-host.com/'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#123D2A] underline break-all"
                    >
                      {store.wixAudit?.siteUrl || 'https://headless-hrxxhqkjvdy-victorasomugha99-1410.wix-site-host.com/'}
                    </a>
                  </p>
                  <p className="tabular-nums">
                    <strong>Live Synced Posts:</strong> {store.wixAudit?.livePostCount ?? store.stories.filter((s) => s.id.startsWith('wix-')).length}
                    {' · '}
                    <strong>Categories:</strong> {store.wixAudit?.categoriesFound?.length ?? 14}
                  </p>
                  {store.wixAudit?.lastSyncedAt && (
                    <p className="text-[11px] text-neutral-500">
                      Last synced: {store.wixAudit.lastSyncedAt}
                    </p>
                  )}
                  {store.wixAudit?.syncError && (
                    <p className="text-[11px] text-red-700">
                      Sync notice: {store.wixAudit.syncError}
                    </p>
                  )}
                  {store.wixAudit?.categoriesFound && store.wixAudit.categoriesFound.length > 0 && (
                    <p className="text-[11px] text-neutral-600 leading-relaxed">
                      <strong>Wix Categories:</strong> {store.wixAudit.categoriesFound.join(' · ')}
                    </p>
                  )}
                </div>

                <div className="p-4 bg-[#F4F6F4] rounded border border-neutral-200 space-y-2">
                  <p className="font-semibold text-neutral-900">2. Gaps Found on Wix & Upgraded Here</p>
                  <ul className="list-disc list-inside space-y-1 text-neutral-700">
                    <li>Static Wix host <span className="font-mono">/admin/</span> returned 404 — replaced here with a working Newsroom CMS & AI Copy Desk.</li>
                    <li>Missing Privacy (NDPA), Editorial, Corrections, Terms & Advertise pages — now published under <strong>Policies</strong>.</li>
                    <li>Missing dedicated interactive broadcast player & crest logo — now live in <strong>Vikis TV</strong> and <strong>Brand & Social Studio</strong>.</li>
                    <li>For your security, Gmail & social account creation remains founder-owned (2FA on <strong>08120498966</strong>).</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* 8 Phases Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {store.phases.map((phase) => (
                <div key={phase.id} className="bg-white border border-neutral-200 rounded-lg p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-editorial font-bold text-neutral-900">
                      {phase.title}
                    </h3>
                    <select
                      value={phase.status}
                      onChange={(e) =>
                        handlePhaseStatusChange(phase, e.target.value as PhaseItem['status'])
                      }
                      className="text-[11px] font-medium px-2.5 py-1 border border-neutral-300 rounded bg-[#F4F6F4]"
                    >
                      <option>Completed in System</option>
                      <option>In Progress</option>
                      <option>Requires Founder Action</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs">
                    {phase.status === 'Completed in System' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#123D2A]" />
                    ) : phase.status === 'In Progress' ? (
                      <Clock className="w-4 h-4 text-amber-600" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-600" />
                    )}
                    <span className="font-medium text-neutral-700">{phase.status}</span>
                  </div>

                  <ul className="space-y-1 text-xs text-neutral-700 list-disc list-inside">
                    {phase.deliverables.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>

                  <p className="text-[11px] text-neutral-600 bg-[#F4F6F4] p-2.5 rounded">
                    <strong>Next Action:</strong> {phase.ownerNote}
                  </p>
                </div>
              ))}
            </div>
            {/* Brand Assets Quick Overview Strip */}
            <div className="bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-neutral-200 pb-4">
                <div>
                  <h2 className="text-lg font-editorial font-bold text-[#123D2A]">
                    Brand Assets · Color Palette, Typography & Official Logos
                  </h2>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    Trusted News. Global Perspective. — Standardized brand system for all newsroom and social output.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('brand-assets')}
                  className="px-4 py-2 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D] transition-colors whitespace-nowrap shrink-0"
                >
                  Open Brand Assets Panel
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                <div className="lg:col-span-4 rounded-md overflow-hidden border border-neutral-200 bg-[#0B291D]">
                  <img
                    src="/src/assets/images/vikis_masthead_logo_1796552629209.jpg"
                    alt="Vikis Media House Official Logo"
                    referrerPolicy="no-referrer"
                    className="w-full h-32 object-cover"
                  />
                </div>
                <div className="lg:col-span-8 space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {BRAND_COLORS.map((c) => (
                      <div
                        key={c.hex}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded border border-neutral-200 bg-[#F4F6F4] text-xs"
                      >
                        <span className={`w-4 h-4 rounded border border-neutral-300 ${c.swatchClass}`} />
                        <span className="font-medium text-neutral-900">{c.name}</span>
                        <span className="font-mono text-[11px] text-neutral-600">{c.hex}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-neutral-600">
                    <strong>Typography Stack:</strong> <span className="font-editorial font-bold text-[#123D2A]">Playfair Display</span> (Mastheads & Headlines) · <span className="font-sans font-medium text-neutral-900">Plus Jakarta Sans</span> (Editorial Body & Social) · <span className="font-mono text-neutral-800">JetBrains Mono</span> (Ledgers & Timestamps)
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'brand-assets' && (
          <BrandAssetsPanel onOpenSocialStudio={() => setActiveTab('brand')} />
        )}
        {activeTab === 'workspace' && (
          <WorkspaceDesk
            stories={store.stories}
            subscribers={store.subscribers}
            onRefreshState={onRefreshState}
          />
        )}
        {activeTab === 'domain' && <DomainLaunchDesk />}
        {activeTab === 'brand' && <BrandSocialStudio />}
        {activeTab === 'org' && (
          <FinanceLegalGrowthDesk
            section="org"
            financialEntries={store.financialEntries}
            onRefreshState={onRefreshState}
          />
        )}
        {activeTab === 'newsroom' && (
          <NewsroomCmsDesk stories={store.stories} onRefreshState={onRefreshState} />
        )}
        {activeTab === 'vikis-tv' && (
          <FinanceLegalGrowthDesk
            section="vikis-tv"
            financialEntries={store.financialEntries}
            onRefreshState={onRefreshState}
          />
        )}
        {activeTab === 'revenue' && (
          <RevenueAndSalesDesk
            adEnquiries={store.adEnquiries}
            onRefreshState={onRefreshState}
          />
        )}
        {activeTab === 'finance' && (
          <FinanceLegalGrowthDesk
            section="finance"
            financialEntries={store.financialEntries}
            onRefreshState={onRefreshState}
          />
        )}
        {activeTab === 'legal' && (
          <FinanceLegalGrowthDesk
            section="legal"
            financialEntries={store.financialEntries}
            onRefreshState={onRefreshState}
          />
        )}
        {activeTab === 'growth' && (
          <FinanceLegalGrowthDesk
            section="growth"
            financialEntries={store.financialEntries}
            onRefreshState={onRefreshState}
          />
        )}
      </main>
    </div>
  );
};
