import React, { useEffect, useState } from 'react';
import {
  Globe,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Rss,
  ShieldCheck,
  RefreshCw,
  Download,
  Cloud,
} from 'lucide-react';

interface EndpointCheck {
  path: string;
  label: string;
  purpose: string;
  status: 'idle' | 'ok' | 'err';
  httpCode?: number;
}

const CLOUD_RUN_ORIGIN = 'https://ais-pre-4wls5pgf7dixqblndeidvy-539842723135.europe-west2.run.app';

const INITIAL_CHECKS: EndpointCheck[] = [
  { path: '/rss.xml', label: 'RSS 2.0 Newsroom Feed', purpose: 'Syndicates verified stories to Flipboard, MailerLite, and social automation', status: 'idle' },
  { path: '/sitemap.xml', label: 'Search XML Sitemap', purpose: 'Google Search & Bing automatic story indexing', status: 'idle' },
  { path: '/news-sitemap.xml', label: 'Google News Sitemap', purpose: 'Google Publisher Center & fast news crawl', status: 'idle' },
  { path: '/robots.txt', label: 'Crawler Rules (robots.txt)', purpose: 'Directs search crawlers to both XML sitemaps', status: 'idle' },
  { path: '/api/feeds/newsroom.json', label: 'Wix JSON Sync Feed', purpose: 'Connects verified Vikis desk stories to Wix Velo', status: 'idle' },
];

const FREE_DOMAIN_ROUTES = [
  {
    name: '1. Cloudflare Pages Free Address (Recommended Now)',
    cost: '₦0 Forever',
    hostname: 'https://vikismediahouse.pages.dev',
    bestFor: 'Clean branded HTTPS domain connected live to this new Vikis Media House backend via Edge Proxy Function.',
    steps: [
      'Sign in free at dash.cloudflare.com (no credit card needed) → Workers & Pages → Create → Pages.',
      'Deploy the included cloudflare-pages/ folder (contains functions/[[path]].js + wrangler.toml) via GitHub or Wrangler.',
      'Add your *.pages.dev domain to Firebase Console → Authentication → Authorized domains so Gmail/Google Docs sign-in works there too.',
    ],
  },
  {
    name: '2. Free 1-Year Custom Domain via GitHub Student Developer Pack',
    cost: '₦0 for Year 1',
    hostname: 'vikismediahouse.me or vikismedia.live',
    bestFor: 'CS graduates/students with active academic verification wanting a non-subdomain custom domain.',
    steps: [
      'Verify eligibility at education.github.com/pack.',
      'Claim a free 1-year .me (Namecheap) or .live / .tech domain with free SSL.',
      'Attach it as a Custom Domain inside your free Cloudflare Pages project.',
    ],
  },
];

export const DomainLaunchDesk: React.FC = () => {
  const [deployMode, setDeployMode] = useState<'worker' | 'pages'>('worker');
  const [pagesProject, setPagesProject] = useState('vikismediahouse');
  const [targetOrigin, setTargetOrigin] = useState(CLOUD_RUN_ORIGIN);
  const [targetDomain, setTargetDomain] = useState('vikismediahouse.victorasomugha99.workers.dev');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [checks, setChecks] = useState<EndpointCheck[]>(INITIAL_CHECKS);
  const [checking, setChecking] = useState(false);

  const safeProjectSlug =
    pagesProject
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '') || 'vikismediahouse';
  const pagesUrl = `https://${safeProjectSlug}.pages.dev`;

  const cleanOrigin =
    targetOrigin.trim().replace(/\/+$/, '') || CLOUD_RUN_ORIGIN;
  const isPreviewOrigin = /ais-(?:dev|pre)-/i.test(cleanOrigin);

  const cleanDomain =
    targetDomain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '') || `${safeProjectSlug}.pages.dev`;

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';

  const proxyFunctionCode = `const TARGET_ORIGIN = '${cleanOrigin}';

export async function onRequest(context) {
  const { request } = context;
  const incomingUrl = new URL(request.url);
  const upstreamUrl = new URL(incomingUrl.pathname + incomingUrl.search, TARGET_ORIGIN);

  const forwardHeaders = new Headers(request.headers);
  forwardHeaders.set('X-Forwarded-Host', incomingUrl.host);
  forwardHeaders.set('X-Forwarded-Proto', 'https');
  forwardHeaders.delete('host');

  const init = {
    method: request.method,
    headers: forwardHeaders,
    redirect: 'manual',
  };
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    init.body = request.body;
  }

  const response = await fetch(upstreamUrl.toString(), init);
  const responseHeaders = new Headers(response.headers);
  responseHeaders.set('X-Vikis-Edge-Proxy', 'Cloudflare-Pages');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
  });
}`;

  const workerProxyCode = `const TARGET_ORIGIN = '${cleanOrigin}';

export default {
  async fetch(request) {
    const incomingUrl = new URL(request.url);
    const upstreamUrl = new URL(incomingUrl.pathname + incomingUrl.search, TARGET_ORIGIN);

    const forwardHeaders = new Headers(request.headers);
    forwardHeaders.set('X-Forwarded-Host', incomingUrl.host);
    forwardHeaders.set('X-Forwarded-Proto', 'https');
    forwardHeaders.delete('host');

    const init = {
      method: request.method,
      headers: forwardHeaders,
      redirect: 'manual',
    };
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      init.body = request.body;
    }

    const response = await fetch(upstreamUrl.toString(), init);
    const responseHeaders = new Headers(response.headers);
    responseHeaders.set('X-Vikis-Edge-Proxy', 'Cloudflare-Worker');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    });
  },
};`;

  const wranglerTomlCode = `name = "${safeProjectSlug}"
compatibility_date = "2026-12-01"
pages_build_output_dir = "public"`;

  const copyText = (key: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const runLiveChecks = async () => {
    setChecking(true);
    const updated = await Promise.all(
      INITIAL_CHECKS.map(async (item) => {
        try {
          const res = await fetch(item.path);
          return {
            ...item,
            status: res.ok ? ('ok' as const) : ('err' as const),
            httpCode: res.status,
          };
        } catch {
          return { ...item, status: 'err' as const };
        }
      })
    );
    setChecks(updated);
    setChecking(false);
  };

  useEffect(() => {
    runLiveChecks();
  }, []);

  const dnsRecords = [
    {
      type: 'CNAME',
      name: 'www',
      value: `${safeProjectSlug}.pages.dev`,
      purpose: `Connects www.${cleanDomain} directly to your Cloudflare Pages edge proxy`,
    },
    {
      type: 'TXT',
      name: '@',
      value: 'v=spf1 include:_spf.google.com ~all',
      purpose: 'Authorizes Google Workspace / Gmail to send verified emails without spam flagging',
    },
    {
      type: 'TXT',
      name: '_dmarc',
      value: `v=DMARC1; p=quarantine; rua=mailto:news@${cleanDomain}`,
      purpose: 'Protects Vikis Media House domain against email spoofing',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="border-b border-neutral-200 pb-5">
        <p className="text-xs uppercase tracking-widest text-[#123D2A] font-semibold">
          Cloudflare Pages Bridge & Search Syndication
        </p>
        <h2 className="text-2xl sm:text-3xl font-editorial font-bold text-neutral-900 mt-1">
          Cloudflare Pages Connector & Free Domain Launch
        </h2>
        <p className="text-xs text-neutral-600 mt-1 max-w-3xl">
          Everything in the codebase is now configured for a free <span className="font-mono">*.pages.dev</span> address connected directly to this new Vikis Media House site (including Cloudflare-aware RSS/sitemaps, CORS allowlisting, and the included <span className="font-mono">cloudflare-pages/functions/[[path]].js</span> edge proxy).
        </p>
      </div>

      {/* Cloudflare Pages Primary Connector Card */}
      <section className="bg-[#0B291D] text-white border border-[#D4AF37]/40 rounded-lg p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/15 pb-4">
          <div className="flex items-start gap-3">
            <Cloud className="w-6 h-6 text-[#D4AF37] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-lg font-editorial font-bold text-white">
                Connect Cloudflare Address to New Vikis Site
              </h3>
              <p className="text-xs text-neutral-300 mt-0.5">
                Your Worker URL: <span className="font-mono text-[#D4AF37]">https://vikismediahouse.victorasomugha99.workers.dev</span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadFile('[[path]].js', proxyFunctionCode)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#D4AF37] text-[#0B291D] rounded hover:bg-white transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Download [[path]].js
            </button>
            <button
              type="button"
              onClick={() => downloadFile('wrangler.toml', wranglerTomlCode)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#123D2A] text-white border border-white/20 rounded hover:bg-white/10 transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Download wrangler.toml
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDeployMode('pages')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
              deployMode === 'pages'
                ? 'bg-[#D4AF37] text-[#0B291D]'
                : 'bg-[#123D2A] text-neutral-200 border border-white/15 hover:bg-white/10'
            }`}
          >
            Cloudflare Pages (*.pages.dev)
          </button>
          <button
            type="button"
            onClick={() => setDeployMode('worker')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
              deployMode === 'worker'
                ? 'bg-[#D4AF37] text-[#0B291D]'
                : 'bg-[#123D2A] text-neutral-200 border border-white/15 hover:bg-white/10'
            }`}
          >
            Alternative: Cloudflare Worker (*.workers.dev)
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3 text-xs">
            <label className="block font-semibold text-[#D4AF37]">
              Public App Backend URL (Target Origin)
            </label>
            <input
              type="url"
              value={targetOrigin}
              onChange={(e) => setTargetOrigin(e.target.value)}
              placeholder="https://your-deployed-service.run.app"
              className="w-full px-3 py-2 rounded bg-[#123D2A] border border-white/20 text-white font-mono text-[11px] focus:outline-none focus:border-[#D4AF37]"
            />
            {isPreviewOrigin && (
              <p className="text-[11px] bg-amber-950/60 border border-amber-400/40 text-amber-200 p-2.5 rounded leading-relaxed">
                Note: <code className="font-mono">ais-dev</code> / <code className="font-mono">ais-pre</code> preview links require AI Studio login cookies. Deploy via AI Studio&apos;s <strong>Deploy to Cloud Run</strong> button and paste that public <code className="font-mono">*.run.app</code> URL above so public visitors do not hit a Cookie Check screen.
              </p>
            )}

            <label className="block font-semibold text-[#D4AF37] pt-1">
              Desired Cloudflare Subdomain Name
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={pagesProject}
                onChange={(e) => {
                  setPagesProject(e.target.value);
                  const nextSlug = e.target.value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '') || 'vikismediahouse';
                  setTargetDomain(`${nextSlug}.pages.dev`);
                }}
                placeholder="vikismediahouse"
                className="flex-1 px-3 py-2 rounded bg-[#123D2A] border border-white/20 text-white font-mono focus:outline-none focus:border-[#D4AF37]"
              />
              <span className="font-mono text-neutral-300 shrink-0">
                {deployMode === 'worker' ? '.workers.dev' : '.pages.dev'}
              </span>
            </div>
            <p className="font-mono text-[11px] bg-black/30 p-2.5 rounded border border-white/10 text-[#D4AF37] break-all">
              {deployMode === 'worker'
                ? `Resulting Worker URL: https://${safeProjectSlug}.<your-subdomain>.workers.dev`
                : `Resulting Public URL: ${pagesUrl}`}
            </p>

            {deployMode === 'worker' ? (
              <ol className="list-decimal list-inside space-y-2 text-neutral-200 leading-relaxed pt-1">
                <li>
                  In Cloudflare Dashboard, click <strong>Workers &amp; Pages</strong> → <strong>Create</strong> → <strong>Start with Hello World!</strong>
                </li>
                <li>
                  Set Worker name to <code className="bg-black/40 px-1 rounded">{safeProjectSlug}</code>, click <strong>Deploy</strong>, then click <strong>Edit code</strong>.
                </li>
                <li>
                  Replace the sample code with the script on the right, then click <strong>Deploy</strong> (top right).
                </li>
                <li>
                  Add your new <code className="bg-black/40 px-1 rounded">.workers.dev</code> hostname to <strong>Firebase Console → Authentication → Settings → Authorized domains</strong>.
                </li>
              </ol>
            ) : (
              <ol className="list-decimal list-inside space-y-2 text-neutral-200 leading-relaxed pt-1">
                <li>
                  On <strong>github.com</strong>, create a free repo (e.g. <code className="bg-black/40 px-1 rounded">vikismediahouse-pages</code>) and create 2 files in the browser: <code className="bg-black/40 px-1 rounded">functions/[[path]].js</code> (paste the code on the right) and <code className="bg-black/40 px-1 rounded">public/README.txt</code> (any text).
                </li>
                <li>
                  In Cloudflare Dashboard, click <strong>Workers &amp; Pages</strong> → <strong>Create</strong> → <strong>Pages</strong> → <strong>Connect to Git</strong>, pick your repo, set project name to <code className="bg-black/40 px-1 rounded">{safeProjectSlug}</code>, leave Build command blank, set Build output directory to <code className="bg-black/40 px-1 rounded">public</code>, and click <strong>Save and Deploy</strong>.
                </li>
                <li>
                  In <strong>Firebase Console → Authentication → Settings → Authorized domains</strong>, add <code className="bg-black/40 px-1 rounded">{safeProjectSlug}.pages.dev</code> so Google Sign-In works on your live URL.
                </li>
              </ol>
            )}
          </div>

          <div className="lg:col-span-7 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-neutral-300">
                {deployMode === 'worker'
                  ? 'worker.js (paste directly in Cloudflare Edit Code)'
                  : 'cloudflare-pages/functions/[[path]].js'}
              </span>
              <button
                type="button"
                onClick={() =>
                  copyText(
                    'cf-proxy',
                    deployMode === 'worker' ? workerProxyCode : proxyFunctionCode
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] bg-white/10 rounded hover:bg-white/20"
              >
                {copiedKey === 'cf-proxy' ? (
                  <>
                    <Check className="w-3 h-3 text-[#D4AF37]" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> {deployMode === 'worker' ? 'Copy Worker Code' : 'Copy Proxy Function'}
                  </>
                )}
              </button>
            </div>
            <pre className="bg-black/45 border border-white/15 rounded-md p-3.5 text-[11px] font-mono text-neutral-100 overflow-x-auto leading-relaxed max-h-64">
              {deployMode === 'worker' ? workerProxyCode : proxyFunctionCode}
            </pre>
          </div>
        </div>
      </section>

      {/* Live Endpoint Diagnostics */}
      <section className="bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
          <div className="flex items-center gap-2">
            <Rss className="w-5 h-5 text-[#123D2A]" />
            <div>
              <h3 className="text-base font-editorial font-bold text-neutral-900">
                Live Syndication &amp; Search Indexing Endpoints
              </h3>
              <p className="text-xs text-neutral-600">
                Active on <span className="font-mono">{currentOrigin || 'your live app URL'}</span> and automatically mirrors <span className="font-mono">{pagesUrl}</span> when proxied via Cloudflare Pages.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={runLiveChecks}
            disabled={checking}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D] disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
            {checking ? 'Checking...' : 'Re-Check Live Endpoints'}
          </button>
        </div>

        <div className="divide-y divide-neutral-200">
          {checks.map((item) => (
            <div key={item.path} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  {item.status === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#123D2A] shrink-0" />
                  ) : (
                    <Globe className="w-4 h-4 text-neutral-400 shrink-0" />
                  )}
                  <span className="font-semibold text-neutral-900">{item.label}</span>
                  <span className="font-mono text-[11px] text-[#123D2A] bg-[#F4F6F4] px-2 py-0.5 rounded border border-neutral-200">
                    {item.path}
                  </span>
                </div>
                <p className="text-neutral-600 mt-1 sm:pl-6">{item.purpose}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {item.httpCode && (
                  <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
                    HTTP {item.httpCode}
                  </span>
                )}
                <a
                  href={item.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium border border-neutral-300 rounded hover:bg-[#F4F6F4]"
                >
                  Open <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Free Domain Routes */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {FREE_DOMAIN_ROUTES.map((opt) => (
          <div key={opt.name} className="bg-white border border-neutral-200 rounded-lg p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-editorial font-bold text-[#123D2A]">{opt.name}</h3>
              <span className="font-mono text-[11px] font-semibold bg-[#F4F6F4] text-[#123D2A] px-2 py-0.5 rounded border border-neutral-200 shrink-0">
                {opt.cost}
              </span>
            </div>
            <p className="text-[11px] font-mono text-neutral-700 bg-[#F4F6F4] p-2 rounded border border-neutral-200 break-all">
              {opt.hostname}
            </p>
            <p className="text-xs text-neutral-700">
              <strong>Best For:</strong> {opt.bestFor}
            </p>
            <ol className="list-decimal list-inside space-y-1 text-xs text-neutral-600">
              {opt.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
        ))}
      </section>

      {/* Interactive DNS Record Generator */}
      <section className="bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#123D2A]" />
          <div>
            <h3 className="text-base font-editorial font-bold text-neutral-900">
              Custom Domain DNS &amp; Email Authentication Generator
            </h3>
            <p className="text-xs text-neutral-600">
              If you attach a custom domain to Cloudflare Pages later, copy these exact DNS and email records.
            </p>
          </div>
        </div>

        <input
          type="text"
          value={targetDomain}
          onChange={(e) => setTargetDomain(e.target.value)}
          placeholder="e.g. vikismediahouse.pages.dev or vikismediahouse.com"
          className="w-full sm:w-96 px-3.5 py-2 text-xs font-mono border border-neutral-300 rounded-md focus:outline-none focus:border-[#123D2A]"
        />

        <div className="overflow-x-auto border border-neutral-200 rounded-md">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F6F4] text-neutral-700 border-b border-neutral-200">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Type</th>
                <th className="py-2.5 px-3 font-semibold">Host / Name</th>
                <th className="py-2.5 px-3 font-semibold">Value</th>
                <th className="py-2.5 px-3 font-semibold">Purpose</th>
                <th className="py-2.5 px-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {dnsRecords.map((rec) => (
                <tr key={rec.name}>
                  <td className="py-2.5 px-3 font-mono font-semibold text-[#123D2A]">{rec.type}</td>
                  <td className="py-2.5 px-3 font-mono">{rec.name}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] break-all">{rec.value}</td>
                  <td className="py-2.5 px-3 text-neutral-600">{rec.purpose}</td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => copyText(rec.name, rec.value)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium border border-neutral-300 rounded hover:bg-[#F4F6F4]"
                    >
                      {copiedKey === rec.name ? (
                        <>
                          <Check className="w-3 h-3 text-[#123D2A]" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-neutral-500" /> Copy
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
