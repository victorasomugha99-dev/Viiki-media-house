import React, { useCallback, useEffect, useState } from 'react';
import type { VikisStoreState } from './types/vikis';
import { PublicNewsroom } from './components/PublicNewsroom';
import { OperationsHub, type OperationsTab } from './components/OperationsHub';

export default function App() {
  const [store, setStore] = useState<VikisStoreState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'public' | 'operations'>('public');
  const [publicSectionKey, setPublicSectionKey] = useState<{ section: string; seq: number }>({
    section: 'All',
    seq: 0,
  });
  const [opsTab, setOpsTab] = useState<OperationsTab>('overview');

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch('/api/state');
      if (!res.ok) throw new Error('Failed to load Vikis Media House data.');
      const data = (await res.json()) as VikisStoreState;
      setStore(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach server.');
    }
  }, []);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  const openPublicSection = (section: string) => {
    setMode('public');
    setPublicSectionKey((prev) => ({ section, seq: prev.seq + 1 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openOperations = (tab?: string) => {
    setOpsTab((tab as OperationsTab) || 'overview');
    setMode('operations');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSubscribe = () => {
    setMode('public');
    setPublicSectionKey((prev) => ({ section: 'All', seq: prev.seq + 1 }));
    setTimeout(() => {
      document.getElementById('newsletter-signup')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="border-b border-neutral-200 bg-white no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            onClick={() => openPublicSection('All')}
            className="text-xl sm:text-2xl font-editorial font-bold tracking-tight text-[#123D2A] whitespace-nowrap shrink-0"
          >
            Vikis Media House
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-700">
            <button
              onClick={() => openPublicSection('All')}
              className="hover:text-[#123D2A] transition-colors whitespace-nowrap shrink-0"
            >
              Newsroom
            </button>
            <button
              onClick={() => openPublicSection('Vikis TV')}
              className="hover:text-[#123D2A] transition-colors whitespace-nowrap shrink-0"
            >
              Vikis TV
            </button>
            <button
              onClick={() => openPublicSection('Opinion')}
              className="hover:text-[#123D2A] transition-colors whitespace-nowrap shrink-0"
            >
              Opinion
            </button>
            <button
              onClick={() => openPublicSection('Policies')}
              className="hover:text-[#123D2A] transition-colors whitespace-nowrap shrink-0"
            >
              Policies
            </button>
            <button
              onClick={() => openOperations('overview')}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                mode === 'operations' ? 'text-[#123D2A] font-semibold underline underline-offset-4' : 'hover:text-[#123D2A]'
              }`}
            >
              Operations
            </button>
          </nav>

          {/* Zone 3: Primary actions (keeps Operations accessible on mobile & narrow preview panes) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={() => openOperations(mode === 'operations' ? opsTab : 'overview')}
              className="md:hidden px-3 py-2 text-xs font-semibold text-[#123D2A] border border-[#123D2A]/30 rounded-md hover:bg-[#F4F6F4] transition-colors whitespace-nowrap shrink-0"
            >
              Operations
            </button>
            <button
              onClick={scrollToSubscribe}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#123D2A] rounded-md hover:bg-[#0B291D] transition-colors whitespace-nowrap shrink-0"
            >
              Subscribe
            </button>
          </div>
        </div>
      </header>

      {error && (
        <div className="max-w-3xl mx-auto my-12 p-6 border border-red-200 bg-red-50 rounded-md text-sm text-red-800">
          {error}
        </div>
      )}

      {!store && !error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
          <div className="h-10 w-64 bg-[#F4F6F4] rounded animate-pulse" />
          <div className="h-72 w-full bg-[#F4F6F4] rounded animate-pulse" />
        </div>
      )}

      {store && mode === 'public' && (
        <PublicNewsroom
          key={`${publicSectionKey.section}-${publicSectionKey.seq}`}
          stories={store.stories}
          initialSection={publicSectionKey.section}
          onSwitchToOperations={openOperations}
          onRefreshState={fetchState}
        />
      )}

      {store && mode === 'operations' && (
        <OperationsHub
          key={opsTab}
          store={store}
          initialTab={opsTab}
          onRefreshState={fetchState}
          onReturnToPublic={() => openPublicSection('All')}
        />
      )}
    </div>
  );
}
