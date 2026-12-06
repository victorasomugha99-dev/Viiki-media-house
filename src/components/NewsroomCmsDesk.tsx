import React, { useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  Plus,
  Cpu,
  Code2,
  Copy,
  Check,
  AlertTriangle,
} from 'lucide-react';
import type { ContentFormat, NewsCategory, NewsStory, WorkflowStage } from '../types/vikis';
import { WIX_VELO_INTEGRATION_CODE } from '../data/vikisBlueprint';

interface NewsroomCmsDeskProps {
  stories: NewsStory[];
  onRefreshState: () => Promise<void>;
}

const WORKFLOW_STAGES: WorkflowStage[] = [
  'Discovery',
  'Assigned',
  'Research & Verification',
  'Fact-Checked',
  'Editing & Headline',
  'Rights Cleared',
  'Published',
  'Correction Logged',
];

const CONTENT_FORMATS: ContentFormat[] = [
  'Breaking News',
  'Latest News',
  'Verified News Report',
  'Editorial Feature',
  'Interview',
  'Investigation',
  'Analysis',
  'Opinion',
  'Press Release',
  'Photojournalism',
  'Video Journalism',
  'News Archive',
];

const CATEGORIES: NewsCategory[] = [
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
];

const AI_TOOL_STACK = [
  {
    tool: 'Gemini (Server-Side Editorial Desk)',
    price: 'Free tier / Pay-as-you-go API',
    strengths: 'Fast copy-editing, headline options, structured JSON digests, audio transcription.',
    limits: 'Never allow autonomous publishing; requires verified reporter notes.',
  },
  {
    tool: 'CapCut Pro / DaVinci Resolve',
    price: 'Free – ~USD $10/mo',
    strengths: 'Automated multi-language video captions, quick vertical 9:16 clipping for Vikis TV.',
    limits: 'Human editor must verify Nigerian names & Pidgin/local terms in subtitles.',
  },
  {
    tool: 'MailerLite / Brevo',
    price: 'Free up to 500–1,000 subscribers',
    strengths: 'Automated RSS-to-email digest, audience tagging, NDPA unsubscribe links.',
    limits: 'Requires custom domain DKIM/SPF authentication to avoid spam folders.',
  },
  {
    tool: 'Wix Velo + Make.com',
    price: 'Free tier / ~USD $9/mo',
    strengths: 'Connects verified Vikis CMS feed directly to existing Wix collections & social drafts.',
    limits: 'Always insert into staging/draft queue first—never auto-publish breaking claims.',
  },
];

export const NewsroomCmsDesk: React.FC<NewsroomCmsDeskProps> = ({ stories, onRefreshState }) => {
  // New story draft form
  const [title, setTitle] = useState('');
  const [deck, setDeck] = useState('');
  const [category, setCategory] = useState<NewsCategory>('Nigeria');
  const [format, setFormat] = useState<ContentFormat>('Verified News Report');
  const [author, setAuthor] = useState('');
  const [sources, setSources] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [rightsHolder, setRightsHolder] = useState('Vikis Media House Photo Desk');
  const [isBreakingWire, setIsBreakingWire] = useState(false);
  const [queueFilter, setQueueFilter] = useState<'all' | 'breaking' | 'abia' | 'pending' | 'published'>('all');
  const [draftMsg, setDraftMsg] = useState<{ type: 'idle' | 'ok' | 'err'; text?: string }>({
    type: 'idle',
  });

  // Verification modal/inline editor per story
  const [verifierInput, setVerifierInput] = useState<Record<string, string>>({});
  const [stageError, setStageError] = useState<string | null>(null);

  // Gemini AI Editorial Assistant state
  const [aiTask, setAiTask] = useState<'headlines' | 'copyedit' | 'social' | 'newsletter'>('headlines');
  const [verifiedNotes, setVerifiedNotes] = useState('');
  const [targetPlatform, setTargetPlatform] = useState('X, LinkedIn, Instagram & WhatsApp Channels');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiOutput, setAiOutput] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Wix code copy
  const [copiedWix, setCopiedWix] = useState(false);

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setDraftMsg({ type: 'idle' });
    try {
      const res = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          deck,
          category,
          format,
          author,
          isBreaking: isBreakingWire,
          imageRightsHolder: rightsHolder,
          sourcesCited: sources
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          body: bodyText
            .split('\n\n')
            .map((p) => p.trim())
            .filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDraftMsg({ type: 'err', text: data.error });
      } else {
        setDraftMsg({
          type: 'ok',
          text: 'Story logged into Newsroom Workflow (Discovery stage, awaiting human verification).',
        });
        setTitle('');
        setDeck('');
        setAuthor('');
        setSources('');
        setBodyText('');
        setIsBreakingWire(false);
        await onRefreshState();
      }
    } catch {
      setDraftMsg({ type: 'err', text: 'Network error creating draft.' });
    }
  };

  const handleUpdateStory = async (
    story: NewsStory,
    patch: Partial<NewsStory>
  ) => {
    setStageError(null);
    try {
      const res = await fetch(`/api/stories/${story.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        setStageError(data.error || 'Could not update story.');
      } else {
        await onRefreshState();
      }
    } catch {
      setStageError('Network error updating story stage.');
    }
  };

  const runAiAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    setAiError(null);
    setAiOutput(null);
    try {
      const res = await fetch('/api/ai/editorial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: aiTask,
          verifiedNotes,
          targetPlatform,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'AI Assistant error.');
      } else {
        setAiOutput(data.output);
      }
    } catch {
      setAiError('Could not connect to server-side AI Editorial Desk.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-neutral-200 pb-5">
        <p className="text-xs uppercase tracking-widest text-[#123D2A] font-semibold">
          Phase 4 & 5 Deliverables
        </p>
        <h2 className="text-2xl sm:text-3xl font-editorial font-bold text-neutral-900 mt-1">
          Digital Newsroom CMS, Verification Workflow & AI Copy Desk
        </h2>
        <p className="text-xs text-neutral-600 mt-1 max-w-3xl">
          Enforces the Vikis 11-step newsroom workflow: Story Discovery → Assignment → Research → Source Verification → Fact-Checking → Writing → Editing → Headline Approval → Image Rights Check → Publication → Social Distribution & Corrections.
        </p>
      </div>

      {/* Editorial Firewall Notice */}
      <div className="border border-amber-300 bg-amber-50 rounded-md p-4 flex items-start gap-3 text-xs text-amber-950">
        <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">Mandatory Human Editorial Gate Active</p>
          <p className="mt-0.5">
            AI never invents news, quotes, sources, or statistics. Both the client interface and backend API block any story from entering <strong>Published</strong> until a human editor confirms fact-checking and enters their sign-off name.
          </p>
        </div>
      </div>

      {/* Gemini AI Editorial Desk */}
      <section className="border border-neutral-200 rounded-lg p-6 bg-white space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-neutral-200 pb-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#123D2A]" />
            <div>
              <h3 className="text-lg font-editorial font-bold text-neutral-900">
                AI Editorial & Operations Desk (Human-Reviewed Only)
              </h3>
              <p className="text-xs text-neutral-600">
                Paste verified reporter notes below to generate headlines, copy-edits, platform social captions, or newsletter summaries.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={runAiAssistant} className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'headlines', label: 'Headline & SEO Brief' },
                { id: 'copyedit', label: 'Copy-Edit & Source Gap Check' },
                { id: 'social', label: 'Social Captions (7 Channels)' },
                { id: 'newsletter', label: 'Morning Briefing Digest' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setAiTask(t.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  aiTask === t.id
                    ? 'bg-[#123D2A] text-white'
                    : 'bg-[#F4F6F4] text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {aiTask === 'social' && (
            <input
              type="text"
              value={targetPlatform}
              onChange={(e) => setTargetPlatform(e.target.value)}
              placeholder="Target social channels..."
              className="w-full px-3.5 py-2 text-xs border border-neutral-300 rounded-md"
            />
          )}

          <textarea
            rows={4}
            required
            value={verifiedNotes}
            onChange={(e) => setVerifiedNotes(e.target.value)}
            placeholder="Paste verified reporter notes, official press release text, or interview transcript excerpts (minimum 20 characters)..."
            className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#123D2A]"
          />

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={aiLoading}
              className="px-5 py-2 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D] transition-colors disabled:opacity-50"
            >
              {aiLoading ? 'Generating Editorial Draft...' : 'Run AI Desk Assist'}
            </button>
            <span className="text-[11px] text-neutral-500">
              Processed server-side via Gemini 4 Hydrogen · Requires human sign-off
            </span>
          </div>
        </form>

        {aiError && (
          <div className="border border-red-200 bg-red-50 rounded-md p-3 text-xs text-red-800">
            {aiError}
          </div>
        )}

        {aiOutput && (
          <div className="border border-[#123D2A]/30 bg-[#F4F6F4] rounded-md p-4 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#123D2A]">
              AI Draft Output — Verify Every Fact Before Use
            </p>
            <pre className="whitespace-pre-wrap font-sans text-xs text-neutral-800 leading-relaxed">
              {aiOutput}
            </pre>
          </div>
        )}
      </section>

      {/* Story Submission & CMS Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Create Draft / Abia & Breaking Wire Filer */}
        <div className="lg:col-span-5 border border-neutral-200 rounded-lg p-6 bg-white space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
              <Plus className="w-4 h-4 text-[#123D2A]" />
              <span>File Story / Abia Breaking Wire</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setCategory('Abia');
                setFormat('Breaking News');
                setIsBreakingWire(true);
                setRightsHolder('Vikis Umuahia Field Desk');
                if (!author) setAuthor('Umuahia Regional Correspondent');
              }}
              className="px-2.5 py-1 text-[11px] font-semibold bg-[#F4F6F4] text-[#123D2A] border border-[#123D2A]/30 rounded hover:bg-[#123D2A] hover:text-white transition-colors"
            >
              Abia Breaking Preset
            </button>
          </div>

          <form onSubmit={handleCreateDraft} className="space-y-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Working Headline"
              className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
            />
            <textarea
              rows={2}
              required
              value={deck}
              onChange={(e) => setDeck(e.target.value)}
              placeholder="1-sentence verified deck summary"
              className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NewsCategory)}
                className="px-3 py-2 text-xs border border-neutral-300 rounded-md bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as ContentFormat)}
                className="px-3 py-2 text-xs border border-neutral-300 rounded-md bg-white"
              >
                {CONTENT_FORMATS.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              required
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Reporter / Byline Name"
              className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
            />
            <input
              type="text"
              value={rightsHolder}
              onChange={(e) => setRightsHolder(e.target.value)}
              placeholder="Image / Video Rights Holder"
              className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
            />
            <textarea
              rows={2}
              value={sources}
              onChange={(e) => setSources(e.target.value)}
              placeholder="Primary sources (one per line)"
              className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
            />
            <textarea
              rows={3}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder="Draft paragraphs (separate paragraphs with blank line)"
              className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
            />
            <label className="flex items-center gap-2 text-xs text-neutral-800">
              <input
                type="checkbox"
                checked={isBreakingWire}
                onChange={(e) => setIsBreakingWire(e.target.checked)}
                className="rounded border-neutral-300"
              />
              <span>Flag for Top Breaking Wire Strip (publishes only after human editor verification)</span>
            </label>
            <button
              type="submit"
              className="w-full py-2.5 px-4 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D]"
            >
              Log Story to Editorial Queue
            </button>
          </form>

          {draftMsg.type !== 'idle' && (
            <p className={`text-xs ${draftMsg.type === 'ok' ? 'text-[#123D2A]' : 'text-red-700'}`}>
              {draftMsg.text}
            </p>
          )}
        </div>

        {/* Active Editorial Queue */}
        <div className="lg:col-span-7 border border-neutral-200 rounded-lg p-6 bg-white space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-base font-editorial font-bold text-neutral-900">
              Editorial Verification & Publishing Queue ({stories.length} total items)
            </h3>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'abia', label: 'Abia' },
                  { id: 'breaking', label: 'Breaking' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'published', label: 'Published' },
                ] as const
              ).map((qf) => (
                <button
                  key={qf.id}
                  type="button"
                  onClick={() => setQueueFilter(qf.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded ${
                    queueFilter === qf.id
                      ? 'bg-[#123D2A] text-white'
                      : 'bg-[#F4F6F4] text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {qf.label}
                </button>
              ))}
            </div>
          </div>

          {stageError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{stageError}</span>
            </div>
          )}

          <div className="divide-y divide-neutral-200 max-h-[540px] overflow-y-auto pr-1">
            {stories
              .filter((s) => {
                if (queueFilter === 'abia') return s.category === 'Abia';
                if (queueFilter === 'breaking') return Boolean(s.isBreaking);
                if (queueFilter === 'pending') return s.workflowStage !== 'Published';
                if (queueFilter === 'published') return s.workflowStage === 'Published';
                return true;
              })
              .map((story) => (
              <div key={story.id} className="py-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-neutral-500">
                      <span className="font-semibold text-[#123D2A]">{story.category}</span>
                      <span> · {story.format} · By {story.author}</span>
                      {story.sourceSystem && <span> · {story.sourceSystem}</span>}
                    </div>
                    <p className="text-sm font-semibold text-neutral-900 mt-0.5">{story.title}</p>
                  </div>
                  <span
                    className={`text-[11px] font-medium px-2 py-0.5 rounded shrink-0 ${
                      story.workflowStage === 'Published'
                        ? 'bg-[#123D2A]/10 text-[#123D2A]'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {story.workflowStage}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <label className="inline-flex items-center gap-1.5 text-neutral-700">
                    <input
                      type="checkbox"
                      checked={story.humanVerified}
                      onChange={(e) =>
                        handleUpdateStory(story, {
                          humanVerified: e.target.checked,
                          verifiedBy:
                            verifierInput[story.id] || story.verifiedBy || 'Managing Editor',
                        })
                      }
                      className="rounded border-neutral-300"
                    />
                    <span>Human Verified</span>
                  </label>

                  <input
                    type="text"
                    value={verifierInput[story.id] ?? story.verifiedBy ?? ''}
                    onChange={(e) =>
                      setVerifierInput((prev) => ({ ...prev, [story.id]: e.target.value }))
                    }
                    onBlur={() => {
                      if (verifierInput[story.id]) {
                        handleUpdateStory(story, { verifiedBy: verifierInput[story.id] });
                      }
                    }}
                    placeholder="Editor Sign-Off Name"
                    className="px-2.5 py-1 text-xs border border-neutral-300 rounded w-44"
                  />

                  <select
                    value={story.workflowStage}
                    onChange={(e) =>
                      handleUpdateStory(story, {
                        workflowStage: e.target.value as WorkflowStage,
                        verifiedBy: verifierInput[story.id] ?? story.verifiedBy,
                      })
                    }
                    className="px-2.5 py-1 text-xs border border-neutral-300 rounded bg-white"
                  >
                    {WORKFLOW_STAGES.map((st) => (
                      <option key={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Wix Preservation Audit & AI Tool Stack */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 border border-neutral-200 rounded-lg p-6 bg-[#F4F6F4] space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-[#123D2A]" />
              <h3 className="text-base font-editorial font-bold text-neutral-900">
                Wix Newsroom Preservation & Non-Destructive Velo Connector
              </h3>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(WIX_VELO_INTEGRATION_CODE);
                setCopiedWix(true);
                setTimeout(() => setCopiedWix(false), 1600);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-neutral-300 rounded hover:bg-neutral-50 shrink-0"
            >
              {copiedWix ? <Check className="w-3.5 h-3.5 text-[#123D2A]" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedWix ? 'Copied' : 'Copy Velo Script'}
            </button>
          </div>
          <p className="text-xs text-neutral-700 leading-relaxed">
            <strong>Preservation Rule:</strong> Existing Wix CMS collections, dynamic pages, RSS/automated newsroom jobs, and datasets remain untouched. This optional Wix Velo module pulls only human-verified stories from <code className="bg-white px-1.5 py-0.5 rounded border">/api/feeds/newsroom.json</code> and deduplicates by <code className="bg-white px-1.5 py-0.5 rounded border">externalId</code>.
          </p>
          <pre className="bg-[#0B291D] text-neutral-100 p-4 rounded-md text-[11px] font-mono overflow-x-auto leading-relaxed">
            {WIX_VELO_INTEGRATION_CODE}
          </pre>
        </div>

        <div className="lg:col-span-5 border border-neutral-200 rounded-lg p-6 bg-white space-y-4">
          <h3 className="text-base font-editorial font-bold text-neutral-900">
            Recommended AI & Automation Tool Stack
          </h3>
          <div className="divide-y divide-neutral-200">
            {AI_TOOL_STACK.map((item) => (
              <div key={item.tool} className="py-3 space-y-1 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-neutral-900">{item.tool}</span>
                  <span className="font-mono text-[11px] text-[#123D2A]">{item.price}</span>
                </div>
                <p className="text-neutral-700"><strong>Strength:</strong> {item.strengths}</p>
                <p className="text-neutral-500"><strong>Limit:</strong> {item.limits}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
