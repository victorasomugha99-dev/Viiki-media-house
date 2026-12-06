import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Palette,
  Type as TypeIcon,
  ShieldCheck,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import {
  BRAND_COLORS,
  BRAND_LOGO_ASSETS,
  TYPOGRAPHY_GUIDELINES,
} from '../data/vikisBlueprint';
import { OFFICIAL_SVG_LOGO_MARKUP, downloadOfficialLogoPng } from './VikisLogo';

interface BrandAssetsPanelProps {
  onOpenSocialStudio: () => void;
}

export const BrandAssetsPanel: React.FC<BrandAssetsPanelProps> = ({
  onOpenSocialStudio,
}) => {
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [livePreviewHeadline, setLivePreviewHeadline] = useState(
    'Abia Digital Corridor Expands Regional Trade Settlement Pilot'
  );
  const [livePreviewDeck, setLivePreviewDeck] = useState(
    'Trusted News. Global Perspective. — Verified reporting across Nigeria, Africa, and the international community.'
  );

  const copyToken = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedValue(val);
    setTimeout(() => setCopiedValue(null), 1600);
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

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="border-b border-neutral-200 pb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#123D2A] font-semibold">
            Visual Consistency System · Operations Hub
          </p>
          <h2 className="text-2xl sm:text-3xl font-editorial font-bold text-neutral-900 mt-1">
            Vikis Media House Brand Assets
          </h2>
          <p className="text-xs text-neutral-600 mt-1 max-w-2xl">
            Single source of truth for editorial teams, Vikis TV producers, and social media managers—combining official brand logos, exact color tokens, and typography specifications.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSocialStudio}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D] transition-colors whitespace-nowrap shrink-0"
        >
          Open Social Graphic Studio <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Section 1: Newly Generated Official Logos */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#123D2A]" />
            <h3 className="text-lg font-editorial font-bold text-neutral-900">
              Official Logo Suite (Trusted News. Global Perspective.)
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => downloadOfficialLogoPng(1024)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-neutral-300 rounded hover:bg-[#F4F6F4]"
            >
              <Download className="w-3.5 h-3.5" /> Export 1024px Crest PNG
            </button>
            <button
              type="button"
              onClick={downloadSvgLogo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-neutral-300 rounded hover:bg-[#F4F6F4]"
            >
              <Download className="w-3.5 h-3.5" /> Export Vector SVG
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {BRAND_LOGO_ASSETS.map((asset, idx) => (
            <div
              key={asset.id}
              className={`${
                idx === 0 ? 'lg:col-span-8' : 'lg:col-span-4'
              } border border-neutral-200 rounded-lg overflow-hidden bg-white flex flex-col justify-between`}
            >
              <div className={`${asset.aspectClass} bg-[#0B291D] overflow-hidden`}>
                <img
                  src={asset.src}
                  alt={asset.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 space-y-3 border-t border-neutral-200">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono text-[#123D2A] uppercase tracking-wider">
                      {asset.format}
                    </p>
                    <h4 className="text-base font-editorial font-bold text-neutral-900 mt-0.5">
                      {asset.title}
                    </h4>
                  </div>
                  <a
                    href={asset.src}
                    download={asset.downloadName}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#D4AF37] text-[#0B291D] rounded hover:bg-[#123D2A] hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                </div>

                <div className="text-xs text-neutral-600 space-y-1 pt-2 border-t border-neutral-100">
                  <p>
                    <strong className="text-neutral-900">Approved Placement:</strong> {asset.placement}
                  </p>
                  <p>
                    <strong className="text-neutral-900">Clearspace Rule:</strong> {asset.clearSpace}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Dynamic Official Color Palette */}
      <section className="bg-white border border-neutral-200 rounded-lg p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#123D2A]" />
            <div>
              <h3 className="text-lg font-editorial font-bold text-neutral-900">
                Official Brand Color System (60 / 30 / 10 Proportion)
              </h3>
              <p className="text-xs text-neutral-600">
                Click any Hex, RGB, or CSS variable token to copy directly into Figma, Canva, CapCut, or code.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {BRAND_COLORS.map((c) => (
            <div
              key={c.hex}
              className="border border-neutral-200 rounded-lg overflow-hidden bg-white flex flex-col justify-between"
            >
              <div className={`h-24 ${c.swatchClass} border-b border-neutral-200 p-3 flex items-end justify-between`}>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded ${
                    c.hex === '#FFFFFF' || c.hex === '#F4F6F4' || c.hex === '#D4AF37'
                      ? 'bg-white/90 text-[#0B291D] border border-neutral-200'
                      : 'bg-[#0B291D]/80 text-white'
                  }`}
                >
                  {c.name}
                </span>
                <span
                  className={`text-xs font-mono font-semibold ${
                    c.hex === '#FFFFFF' || c.hex === '#F4F6F4' || c.hex === '#D4AF37'
                      ? 'text-[#0B291D]'
                      : 'text-white'
                  }`}
                >
                  {c.hex}
                </span>
              </div>

              <div className="p-4 space-y-3 text-xs flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <p className="text-neutral-700 leading-relaxed">{c.usage}</p>
                  <p className="text-[11px] text-neutral-500">
                    <strong>Pairing:</strong> {c.contrastNote}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-neutral-100">
                  {[c.hex, `rgb(${c.rgb})`, c.token].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => copyToken(val)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono bg-[#F4F6F4] hover:bg-neutral-200 text-neutral-800 rounded border border-neutral-200"
                    >
                      {copiedValue === val ? (
                        <Check className="w-3 h-3 text-[#123D2A]" />
                      ) : (
                        <Copy className="w-3 h-3 text-neutral-500" />
                      )}
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Dynamic Typography Guidelines + Live Specimen Tester */}
      <section className="bg-white border border-neutral-200 rounded-lg p-6 space-y-6">
        <div className="flex items-center gap-2 border-b border-neutral-200 pb-4">
          <TypeIcon className="w-5 h-5 text-[#123D2A]" />
          <div>
            <h3 className="text-lg font-editorial font-bold text-neutral-900">
              Typography Hierarchy & Editorial Specimen Guidelines
            </h3>
            <p className="text-xs text-neutral-600">
              Consistent font pairing across broadsheet articles, Vikis TV graphics, and 7-channel social templates.
            </p>
          </div>
        </div>

        <div className="divide-y divide-neutral-200">
          {TYPOGRAPHY_GUIDELINES.map((typo) => (
            <div key={typo.id} className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-1.5 text-xs">
                <p className="uppercase tracking-wider font-semibold text-[#123D2A]">
                  {typo.role}
                </p>
                <p className="text-base font-bold text-neutral-900">
                  {typo.family}
                </p>
                <p className="text-neutral-600">
                  <strong>Weights:</strong> {typo.weights}
                </p>
                <p className="text-neutral-600 font-mono text-[11px]">
                  {typo.scale}
                </p>
                <p className="text-neutral-600 leading-relaxed pt-1">{typo.usage}</p>
                <button
                  type="button"
                  onClick={() => copyToken(`${typo.family}, ${typo.fallback}`)}
                  className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono bg-[#F4F6F4] border border-neutral-200 rounded hover:bg-neutral-200"
                >
                  {copiedValue === `${typo.family}, ${typo.fallback}` ? (
                    <Check className="w-3 h-3 text-[#123D2A]" />
                  ) : (
                    <Copy className="w-3 h-3 text-neutral-500" />
                  )}
                  Copy Font Stack
                </button>
              </div>

              <div className="lg:col-span-7 bg-[#F4F6F4] border border-neutral-200 rounded-md p-5">
                <p className="text-[10px] uppercase tracking-widest text-neutral-500 mb-2">
                  Live Specimen · CSS {typo.cssVar}
                </p>
                <p
                  className={`${typo.className} ${
                    typo.id === 'display-serif'
                      ? 'text-2xl sm:text-3xl font-bold text-[#123D2A] leading-tight'
                      : typo.id === 'data-mono'
                      ? 'text-sm sm:text-base font-medium text-neutral-900'
                      : 'text-sm sm:text-base text-neutral-800 leading-relaxed'
                  }`}
                >
                  {typo.sample}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Headline & Deck Typography Checker */}
        <div className="border border-[#D4AF37]/50 bg-[#0B291D] text-white rounded-lg p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#D4AF37] font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Interactive Editorial & Social Preview Tester</span>
            </div>
            <span className="text-[11px] text-neutral-300">
              Test headline balance before publishing
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <input
              type="text"
              value={livePreviewHeadline}
              onChange={(e) => setLivePreviewHeadline(e.target.value)}
              placeholder="Test Playfair Display headline..."
              className="px-3 py-2 rounded bg-[#123D2A] border border-white/20 text-white placeholder-neutral-400 focus:outline-none focus:border-[#D4AF37]"
            />
            <input
              type="text"
              value={livePreviewDeck}
              onChange={(e) => setLivePreviewDeck(e.target.value)}
              placeholder="Test Plus Jakarta Sans deck..."
              className="px-3 py-2 rounded bg-[#123D2A] border border-white/20 text-white placeholder-neutral-400 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="pt-4 border-t border-white/15 space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-widest text-[#D4AF37]">
              VIKIS MEDIA HOUSE · EDITORIAL LOCKUP PREVIEW
            </p>
            <h4 className="font-editorial text-2xl sm:text-3xl font-bold text-white leading-tight">
              {livePreviewHeadline || 'Enter a headline above to preview'}
            </h4>
            <p className="font-sans text-sm text-neutral-200 leading-relaxed max-w-3xl">
              {livePreviewDeck || 'Enter a summary deck above to preview'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
