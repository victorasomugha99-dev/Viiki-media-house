import React, { useRef, useState } from 'react';
import { Copy, Check, Download, Share2, Palette, Type as TypeIcon, FileText, ShieldCheck } from 'lucide-react';
import { BRAND_COLORS, SOCIAL_PLATFORMS } from '../data/vikisBlueprint';
import { OFFICIAL_SVG_LOGO_MARKUP, VikisCrestSvg, downloadOfficialLogoPng } from './VikisLogo';

type TemplateKind =
  | 'Breaking News'
  | 'Headline Card'
  | 'Quotation Card'
  | 'Interview Spotlight'
  | 'Video Clip'
  | 'Photo Story';

const WEEKLY_SCHEDULE = [
  { day: 'Monday', morning: 'Morning Briefing (X, WhatsApp, LinkedIn)', afternoon: 'The Abuja Brief Clip (YouTube, TikTok, Reels)', evening: 'Economy Carousel (Instagram)' },
  { day: 'Tuesday', morning: 'Verified News Digest (Facebook, X)', afternoon: 'Street Voices Nigeria (TikTok, Reels, YT Shorts)', evening: 'Tech & Innovation Insight (LinkedIn)' },
  { day: 'Wednesday', morning: 'Lagos Markets Preview (X, WhatsApp)', afternoon: 'Lagos Markets Live Show (YouTube)', evening: 'Founder Quote Card (Instagram, LinkedIn)' },
  { day: 'Thursday', morning: 'African Affairs Brief (X, LinkedIn)', afternoon: 'Tech & Culture Spotlight (YouTube, Reels)', evening: 'Newsletter Digest Send' },
  { day: 'Friday', morning: 'Policy & Markets Recap (LinkedIn, X)', afternoon: 'Pan-African Perspectives Show (YouTube)', evening: 'Weekend Documentary Teaser (Instagram, TikTok)' },
  { day: 'Saturday', morning: 'Photojournalism Essay (Instagram, Facebook)', afternoon: 'Street Voices Edition 2 (TikTok, Shorts)', evening: 'Top 5 Verified Stories of the Week (WhatsApp)' },
  { day: 'Sunday', morning: 'Founder / Editorial Opinion Column (All)', afternoon: 'Archive Deep-Dive Thread (X)', evening: 'Week-Ahead Watchlist (Newsletter & WhatsApp)' },
];

export const BrandSocialStudio: React.FC = () => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [templateKind, setTemplateKind] = useState<TemplateKind>('Breaking News');
  const [cardKicker, setCardKicker] = useState('NIGERIA · BUSINESS & POLICY');
  const [cardHeadline, setCardHeadline] = useState(
    'West African Trade Corridors Adopt Faster Cross-Border Settlement Pilots'
  );
  const [cardAttribution, setCardAttribution] = useState('Vikis Media House · Verified News Desk');
  const [activePlatform, setActivePlatform] = useState(SOCIAL_PLATFORMS[0].platform);
  const [copiedBio, setCopiedBio] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const copyHex = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1600);
  };

  const downloadSvgLogo = () => {
    const blob = new Blob([OFFICIAL_SVG_LOGO_MARKUP], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vikis-media-house-official-logo.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadSocialPng = () => {
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background by template style
    const isDark = templateKind !== 'Headline Card';
    ctx.fillStyle = isDark ? '#0B291D' : '#F4F6F4';
    ctx.fillRect(0, 0, 1080, 1080);

    // Subtle forest frame
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, 996, 996);

    // Top bar badge text
    ctx.fillStyle = isDark ? '#D4AF37' : '#123D2A';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`${templateKind.toUpperCase()}  |  ${cardKicker.toUpperCase()}`, 86, 130);

    // Gold divider
    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(86, 160, 180, 4);

    // Wrapped Headline
    ctx.fillStyle = isDark ? '#FFFFFF' : '#0B291D';
    ctx.font = 'bold 58px Georgia, serif';
    const words = cardHeadline.split(' ');
    let line = '';
    let y = 290;
    const maxWidth = 900;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        ctx.fillText(line.trim(), 86, y);
        line = words[n] + ' ';
        y += 76;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), 86, y);

    // Attribution & Footer
    ctx.fillStyle = isDark ? '#D1D5DB' : '#374151';
    ctx.font = '500 28px sans-serif';
    ctx.fillText(cardAttribution, 86, 890);

    ctx.fillStyle = '#123D2A';
    ctx.fillRect(42, 940, 996, 98);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText('VIKIS MEDIA HOUSE', 86, 998);
    ctx.fillStyle = '#D4AF37';
    ctx.font = '600 20px sans-serif';
    ctx.fillText('TRUSTED NEWS. GLOBAL PERSPECTIVE.', 580, 998);

    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `vikis-${templateKind.toLowerCase().replace(/\s+/g, '-')}.png`;
    a.click();
  };

  const selectedSocial = SOCIAL_PLATFORMS.find((p) => p.platform === activePlatform) || SOCIAL_PLATFORMS[0];

  return (
    <div className="space-y-10">
      {/* Section Header */}
      <div className="border-b border-neutral-200 pb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#123D2A] font-semibold">
            Phase 3 & 4 Deliverables
          </p>
          <h2 className="text-2xl sm:text-3xl font-editorial font-bold text-neutral-900 mt-1">
            Brand Identity System & Social Media Network Studio
          </h2>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <a
            href="/src/assets/images/vikis_masthead_logo_1796552629209.jpg"
            download="vikis-media-house-masthead-logo.jpg"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0B291D] rounded-md hover:bg-[#123D2A] hover:text-white transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" /> Download Masthead Logo
          </a>
          <a
            href="/src/assets/images/vikis_brand_emblem_1796552628740.jpg"
            download="vikis-media-house-emblem-avatar.jpg"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D] transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" /> Download Square Emblem
          </a>
          <button
            onClick={() => downloadOfficialLogoPng(1024)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-neutral-300 bg-white text-neutral-800 rounded-md hover:bg-[#F4F6F4] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" /> 1024px Crest PNG
          </button>
          <button
            onClick={downloadSvgLogo}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-neutral-300 bg-white text-neutral-800 rounded-md hover:bg-[#F4F6F4] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" /> Vector SVG
          </button>
        </div>
      </div>

      {/* Official Generated Logo Suite */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 border border-neutral-200 rounded-lg overflow-hidden bg-white">
          <div className="aspect-video bg-[#0B291D] overflow-hidden">
            <img
              src="/src/assets/images/vikis_masthead_logo_1796552629209.jpg"
              alt="Vikis Media House Official Masthead Logo — Trusted News. Global Perspective."
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200">
            <div>
              <p className="text-sm font-editorial font-bold text-[#123D2A]">
                Primary Horizontal Masthead Lockup
              </p>
              <p className="text-xs text-neutral-600">
                Deep Green #0B291D · Forest Green #123D2A · Gold #D4AF37 — Designed for website headers, Vikis TV broadcast slates, and official media kits.
              </p>
            </div>
            <a
              href="/src/assets/images/vikis_masthead_logo_1796552629209.jpg"
              download="vikis-media-house-masthead-logo.jpg"
              className="text-xs font-semibold text-[#123D2A] hover:underline whitespace-nowrap shrink-0"
            >
              Save Image →
            </a>
          </div>
        </div>

        <div className="lg:col-span-4 border border-neutral-200 rounded-lg overflow-hidden bg-white flex flex-col justify-between">
          <div className="aspect-square bg-[#0B291D] overflow-hidden">
            <img
              src="/src/assets/images/vikis_brand_emblem_1796552628740.jpg"
              alt="Vikis Media House Square Global Meridian V Emblem"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-4 flex items-center justify-between gap-3 border-t border-neutral-200">
            <div>
              <p className="text-sm font-editorial font-bold text-[#123D2A]">
                Global Meridian Crest (1:1)
              </p>
              <p className="text-xs text-neutral-600">
                Avatar & watermark mark for social profiles and Vikis TV.
              </p>
            </div>
            <a
              href="/src/assets/images/vikis_brand_emblem_1796552628740.jpg"
              download="vikis-media-house-emblem-avatar.jpg"
              className="text-xs font-semibold text-[#123D2A] hover:underline whitespace-nowrap shrink-0"
            >
              Save →
            </a>
          </div>
        </div>
      </div>

      {/* Brand Palette & Typography */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 border border-neutral-200 rounded-lg p-6 bg-white space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
            <Palette className="w-4 h-4 text-[#123D2A]" />
            <span>Official Brand Color Architecture</span>
          </div>
          <div className="divide-y divide-neutral-200">
            {BRAND_COLORS.map((c) => (
              <div key={c.hex} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div
                    className="w-11 h-11 rounded-md border border-neutral-300 shrink-0"
                    style={{ backgroundColor: c.hex }}
                  />
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">{c.name}</p>
                    <p className="text-xs text-neutral-600">{c.usage}</p>
                  </div>
                </div>
                <button
                  onClick={() => copyHex(c.hex)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-neutral-200 rounded hover:bg-[#F4F6F4] shrink-0"
                >
                  {copiedHex === c.hex ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#123D2A]" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-neutral-500" /> {c.hex}
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 border border-neutral-200 rounded-lg p-6 bg-[#F4F6F4] space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
            <TypeIcon className="w-4 h-4 text-[#123D2A]" />
            <span>Typography & Official Crest</span>
          </div>
          <div className="bg-[#0B291D] text-white p-5 rounded-md border border-[#D4AF37]/40 flex items-center gap-4">
            <VikisCrestSvg size={52} />
            <div>
              <p className="font-editorial font-bold text-xl">VIKIS MEDIA HOUSE</p>
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#D4AF37] mt-1">
                Inform. Educate. Entertain.
              </p>
              <p className="text-[11px] text-neutral-300 mt-0.5">
                Trusted News. Global Perspective.
              </p>
            </div>
          </div>
          <div className="space-y-3 text-xs text-neutral-700">
            <div className="p-3 bg-white rounded border border-neutral-200">
              <p className="font-semibold text-neutral-900">Display Serif: Playfair Display</p>
              <p className="text-neutral-600 mt-0.5">Mastheads, feature headlines, broadcast titles, official letterheads.</p>
            </div>
            <div className="p-3 bg-white rounded border border-neutral-200">
              <p className="font-semibold text-neutral-900">Body Sans: Plus Jakarta Sans</p>
              <p className="text-neutral-600 mt-0.5">News reports, UI navigation, proposals, social captions.</p>
            </div>
            <div className="p-3 bg-white rounded border border-neutral-200">
              <p className="font-semibold text-neutral-900">Data Mono: JetBrains Mono (tabular-nums)</p>
              <p className="text-neutral-600 mt-0.5">Financial ledgers, rate cards, invoice tables, timestamps.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Official Letterhead & Email Signature Template */}
      <div className="border border-neutral-200 rounded-lg p-6 bg-white space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
          <FileText className="w-4 h-4 text-[#123D2A]" />
          <span>Official Communication & Letterhead Template</span>
        </div>
        <div className="border border-neutral-300 rounded-md p-6 bg-white max-w-3xl">
          <div className="flex items-center justify-between border-b-2 border-[#123D2A] pb-4 mb-5">
            <div className="flex items-center gap-3">
              <VikisCrestSvg size={40} />
              <div>
                <p className="font-editorial font-bold text-lg text-[#123D2A]">VIKIS MEDIA HOUSE</p>
                <p className="text-[10px] tracking-widest uppercase text-neutral-500">
                  Inform. Educate. Entertain. · Trusted News. Global Perspective.
                </p>
              </div>
            </div>
            <div className="text-right text-[11px] text-neutral-600">
              <p>HQ: Umuahia, Abia State, Nigeria</p>
              <p className="font-mono tabular-nums">08120498966 · 09017134610 · 08139960254</p>
              <p>victorasomugha99@gmail.com</p>
            </div>
          </div>
          <p className="text-xs text-neutral-500 mb-3">Ref: VMH/EXEC/2026/001 · Official Correspondence</p>
          <p className="text-sm text-neutral-800 leading-relaxed">
            Use this standard header block for all interview accreditation requests, ministry right-of-reply letters, corporate partnership proposals, and commercial invoices. Always sign off with the sender’s verified role and direct corporate email.
          </p>
          <div className="mt-6 pt-3 border-t border-[#D4AF37]/60 text-[11px] text-neutral-500 flex justify-between">
            <span>Vikis Media House · Independent Nigerian & International Media</span>
            <span>Nigeria · Africa · World</span>
          </div>
        </div>
      </div>

      {/* Interactive Branded Social Graphic Studio */}
      <div className="border border-neutral-200 rounded-lg p-6 bg-white space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-200 pb-4">
          <div>
            <h3 className="text-xl font-editorial font-bold text-neutral-900">
              Reusable Branded Social Graphic Studio (PNG Export)
            </h3>
            <p className="text-xs text-neutral-600 mt-1">
              Create consistent breaking news, headline, quote, interview, and video clip cards in Forest Green & Gold without hiring a full-time designer.
            </p>
          </div>
          <button
            onClick={downloadSocialPng}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0B291D] rounded-md hover:bg-[#123D2A] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" /> Export 1080×1080 PNG
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  'Breaking News',
                  'Headline Card',
                  'Quotation Card',
                  'Interview Spotlight',
                  'Video Clip',
                  'Photo Story',
                ] as TemplateKind[]
              ).map((kind) => (
                <button
                  key={kind}
                  onClick={() => setTemplateKind(kind)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    templateKind === kind
                      ? 'bg-[#123D2A] text-white'
                      : 'bg-[#F4F6F4] text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {kind}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Kicker / Section Label
              </label>
              <input
                type="text"
                value={cardKicker}
                onChange={(e) => setCardKicker(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#123D2A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Headline or Verified Quote
              </label>
              <textarea
                rows={3}
                value={cardHeadline}
                onChange={(e) => setCardHeadline(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#123D2A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Source / Reporter Attribution
              </label>
              <input
                type="text"
                value={cardAttribution}
                onChange={(e) => setCardAttribution(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#123D2A]"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <div
              className={`w-full max-w-[380px] aspect-square rounded-md border-2 border-[#D4AF37] p-6 flex flex-col justify-between ${
                templateKind === 'Headline Card'
                  ? 'bg-[#F4F6F4] text-[#0B291D]'
                  : 'bg-[#0B291D] text-white'
              }`}
            >
              <div>
                <p
                  className={`text-[11px] font-bold tracking-widest uppercase ${
                    templateKind === 'Headline Card' ? 'text-[#123D2A]' : 'text-[#D4AF37]'
                  }`}
                >
                  {templateKind} · {cardKicker}
                </p>
                <div className="w-12 h-0.5 bg-[#D4AF37] mt-2 mb-5" />
                <h4 className="font-editorial font-bold text-xl sm:text-2xl leading-snug">
                  {cardHeadline}
                </h4>
              </div>

              <div>
                <p
                  className={`text-xs mb-4 ${
                    templateKind === 'Headline Card' ? 'text-neutral-600' : 'text-neutral-300'
                  }`}
                >
                  {cardAttribution}
                </p>
                <div className="bg-[#123D2A] text-white px-3 py-2 rounded flex items-center justify-between text-[10px]">
                  <span className="font-editorial font-bold tracking-wide">VIKIS MEDIA HOUSE</span>
                  <span className="text-[#D4AF37] uppercase tracking-wider">Trusted News</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* 7-Platform Social Strategy & Dedicated Account Setup Checklist */}
      <div className="border border-neutral-200 rounded-lg p-6 bg-white space-y-6">
        <div className="border border-[#123D2A]/30 bg-[#F4F6F4] rounded-md p-4 flex items-start gap-3 text-xs text-neutral-800">
          <ShieldCheck className="w-5 h-5 text-[#123D2A] shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <p className="font-semibold text-[#123D2A]">
              20-Minute Dedicated Gmail & 7-Social-Account Setup Guide (Keep Your Passwords Private)
            </p>
            <p className="leading-relaxed">
              Never share passwords or OTP codes with any AI or third party. Create your dedicated Gmail (e.g., <code className="bg-white px-1 rounded border">vikismediahouse@gmail.com</code>) secured with 2-Factor Authentication on <strong>08120498966</strong>, download the <strong>1024px Crest PNG</strong> above, and register each handle below using the 1-click Copy Bio tool:
            </p>
            <p className="text-neutral-600">
              1. Gmail + Google Workspace/YouTube Studio · 2. YouTube (@VikisMediaHouse) · 3. Instagram (@vikismediahouse) · 4. TikTok (@vikismedia) · 5. X (@VikisMediaHouse) · 6. LinkedIn Company Page · 7. Facebook Page + WhatsApp Business Channel (08120498966).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
          <Share2 className="w-4 h-4 text-[#123D2A]" />
          <span>Official 7-Platform Social Network Strategy</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SOCIAL_PLATFORMS.map((p) => (
            <button
              key={p.platform}
              onClick={() => setActivePlatform(p.platform)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activePlatform === p.platform
                  ? 'bg-[#123D2A] text-white'
                  : 'bg-[#F4F6F4] text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {p.platform}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 bg-[#F4F6F4] rounded-md border border-neutral-200">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-editorial font-bold text-lg text-[#123D2A]">
                {selectedSocial.platform} ({selectedSocial.handle})
              </h4>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(selectedSocial.bio);
                  setCopiedBio(true);
                  setTimeout(() => setCopiedBio(false), 1500);
                }}
                className="text-xs font-medium text-[#123D2A] underline"
              >
                {copiedBio ? 'Bio Copied' : 'Copy Bio'}
              </button>
            </div>
            <p className="text-xs bg-white p-3 rounded border border-neutral-200 text-neutral-800">
              {selectedSocial.bio}
            </p>
            <p className="text-xs text-neutral-700">
              <strong>Cover / Profile Spec:</strong> {selectedSocial.coverSpec}
            </p>
          </div>
          <div className="space-y-2.5 text-xs text-neutral-700">
            <p><strong>Core Content Formats:</strong> {selectedSocial.formats}</p>
            <p><strong>Publishing Cadence:</strong> {selectedSocial.schedule}</p>
            <p><strong>Organic Growth Strategy:</strong> {selectedSocial.growth}</p>
            <p><strong>Analytics Target (No Fake Followers):</strong> {selectedSocial.target}</p>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-neutral-900 mb-3">
            Weekly Multi-Platform Publishing Schedule (WAT)
          </h4>
          <div className="overflow-x-auto border border-neutral-200 rounded-md">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F6F4] text-neutral-700 border-b border-neutral-200">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Day</th>
                  <th className="py-2.5 px-3 font-semibold">Morning (07:30–10:00)</th>
                  <th className="py-2.5 px-3 font-semibold">Afternoon (13:00–17:00)</th>
                  <th className="py-2.5 px-3 font-semibold">Evening (19:00–21:00)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {WEEKLY_SCHEDULE.map((row) => (
                  <tr key={row.day} className="hover:bg-[#F4F6F4]/60">
                    <td className="py-2.5 px-3 font-semibold text-[#123D2A]">{row.day}</td>
                    <td className="py-2.5 px-3 text-neutral-700">{row.morning}</td>
                    <td className="py-2.5 px-3 text-neutral-700">{row.afternoon}</td>
                    <td className="py-2.5 px-3 text-neutral-700">{row.evening}</td>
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
