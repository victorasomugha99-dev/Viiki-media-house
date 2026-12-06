import React, { useMemo, useRef, useState } from 'react';
import { Clapperboard, Download, Copy, Check, Plus } from 'lucide-react';

interface VikisTvStudioProps {
  onRefreshState: () => Promise<void>;
}

const SHOW_FORMATS = [
  'The Abuja Brief',
  'Lagos Markets Live',
  'Street Voices Umuahia & Nigeria',
  'Pan-African Perspectives',
  'Tech & Culture Spotlight',
  'Vikis Sunday Editorial',
] as const;

export const VikisTvStudio: React.FC<VikisTvStudioProps> = ({ onRefreshState }) => {
  const [showName, setShowName] = useState<string>(SHOW_FORMATS[0]);
  const [episodeTitle, setEpisodeTitle] = useState(
    'Abia Industrial & Digital Infrastructure Outlook 2026'
  );
  const [presenter, setPresenter] = useState('Victor Uchechukwu Asomugha');
  const [guestName, setGuestName] = useState('Regional Policy & Infrastructure Analyst');
  const [location, setLocation] = useState('Umuahia Studio · Abia State');
  const [talkingPoints, setTalkingPoints] = useState(
    'Verified grid expansion milestones across Aba & Umuahia\nSME broadband access & digital payment adoption\nCross-border trade links to Port Harcourt & West African corridors'
  );

  const [copiedScript, setCopiedScript] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const thumbCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const scriptBundle = useMemo(() => {
    const points = talkingPoints
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean);

    const teleprompter = [
      `[INTRO SLATE — 00:00–00:04] Deep Green (#0B291D) + Gold Crest: "VIKIS TV — TRUSTED NEWS. GLOBAL PERSPECTIVE."`,
      ``,
      `[HOOK — ${presenter.toUpperCase()}]`,
      `"Good day and welcome to ${showName} from ${location}. Today we examine ${episodeTitle}, grounded strictly in verified documents and on-record interviews."`,
      ``,
      `[LOWER-THIRD SUPER]`,
      `Line 1: ${presenter} | Host, ${showName}`,
      `Line 2: Guest: ${guestName}`,
      ``,
      `[VERIFIED TALKING POINTS & INTERVIEW CUES]`,
      ...points.map((pt, idx) => `Segment ${idx + 1}: ${pt}`),
      ``,
      `[OUTRO — CALL TO ACTION]`,
      `"For verified full reports, visit Vikis Media House, subscribe to the Vikis Morning Briefing, and join us on YouTube @VikisMediaHouse. Inform. Educate. Entertain."`,
    ].join('\n');

    const youtubeDesc = [
      `${showName}: ${episodeTitle}`,
      `Presented by ${presenter} from ${location} · Guest: ${guestName}`,
      ``,
      `Key Topics Covered:`,
      ...points.map((pt) => `• ${pt}`),
      ``,
      `Vikis Media House — Inform. Educate. Entertain. | Trusted News. Global Perspective.`,
      `Newsroom Desk: news@vikismediahouse.com · Tel: 08120498966`,
      `#VikisMediaHouse #VikisTV #NigeriaNews #AbiaState #AfricanAffairs`,
    ].join('\n');

    return { teleprompter, youtubeDesc, points };
  }, [episodeTitle, guestName, location, presenter, showName, talkingPoints]);

  const exportThumbnailPng = () => {
    const canvas = thumbCanvasRef.current || document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Deep Green broadcast background gradient
    const bg = ctx.createLinearGradient(0, 0, 1280, 720);
    bg.addColorStop(0, '#0B291D');
    bg.addColorStop(1, '#123D2A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1280, 720);

    // Subtle meridian circles on right
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(1050, 340, 230, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(1050, 340, 115, 230, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Gold border rule
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 5;
    ctx.strokeRect(32, 32, 1216, 656);

    // Top show tag
    ctx.fillStyle = '#D4AF37';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(`VIKIS TV  ·  ${showName.toUpperCase()}`, 80, 118);

    ctx.fillRect(80, 142, 220, 4);

    // Wrapped main title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 64px Georgia, serif';
    const words = episodeTitle.split(' ');
    let line = '';
    let y = 255;
    const maxW = 860;
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + ' ';
      if (ctx.measureText(test).width > maxW && i > 0) {
        ctx.fillText(line.trim(), 80, y);
        line = words[i] + ' ';
        y += 82;
      } else {
        line = test;
      }
    }
    ctx.fillText(line.trim(), 80, y);

    // Lower-third broadcast bar
    ctx.fillStyle = '#071B12';
    ctx.fillRect(32, 578, 1216, 110);
    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(32, 578, 1216, 4);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText(`${presenter}  |  ${location}`, 80, 628);
    ctx.fillStyle = '#D4AF37';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('TRUSTED NEWS. GLOBAL PERSPECTIVE.', 80, 662);

    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `vikis-tv-thumbnail-1280x720.png`;
    a.click();
  };

  const logEpisodeToCms = async () => {
    setSaveMsg(null);
    const res = await fetch('/api/stories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `${showName}: ${episodeTitle}`,
        deck: `Vikis TV broadcast script anchored by ${presenter} (${location}). Guest: ${guestName}.`,
        category: location.toLowerCase().includes('abia') || location.toLowerCase().includes('umuahia') ? 'Abia' : 'Nigeria',
        format: 'Video Journalism',
        author: presenter,
        imageRightsHolder: 'Vikis TV Broadcast Studio',
        sourcesCited: ['Vikis TV Broadcast Script & Verified Segment Outline'],
        body: [scriptBundle.teleprompter, scriptBundle.youtubeDesc],
      }),
    });
    if (res.ok) {
      await onRefreshState();
      setSaveMsg('Episode script logged to Newsroom CMS (Discovery stage, awaiting editorial sign-off).');
    } else {
      setSaveMsg('Could not save episode script to Newsroom CMS.');
    }
  };

  return (
    <div className="border border-neutral-200 rounded-lg p-6 bg-white space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-neutral-200 pb-4">
        <div className="flex items-center gap-2">
          <Clapperboard className="w-5 h-5 text-[#123D2A]" />
          <div>
            <h3 className="text-lg font-editorial font-bold text-neutral-900">
              Vikis TV Episode Script, Lower-Third & 1280×720 Thumbnail Studio
            </h3>
            <p className="text-xs text-neutral-600">
              Prepare show rundowns, teleprompter cues, YouTube metadata, and branded 16:9 broadcast slates in seconds.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={exportThumbnailPng}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0B291D] rounded-md hover:bg-[#123D2A] hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" /> Export 1280×720 Thumbnail PNG
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-neutral-800 mb-1">Show Format</label>
            <select
              value={showName}
              onChange={(e) => setShowName(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-md bg-white"
            >
              {SHOW_FORMATS.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-neutral-800 mb-1">Episode Headline</label>
            <input
              type="text"
              value={episodeTitle}
              onChange={(e) => setEpisodeTitle(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-md"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-neutral-800 mb-1">Presenter / Host</label>
              <input
                type="text"
                value={presenter}
                onChange={(e) => setPresenter(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-neutral-800 mb-1">Location / Bureau</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-md"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-neutral-800 mb-1">Guest / Analyst</label>
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-md"
            />
          </div>
          <div>
            <label className="block font-semibold text-neutral-800 mb-1">
              Verified Talking Points (one per line)
            </label>
            <textarea
              rows={4}
              value={talkingPoints}
              onChange={(e) => setTalkingPoints(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-md"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={logEpisodeToCms}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D]"
            >
              <Plus className="w-3.5 h-3.5" /> Save Script to Newsroom Queue
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(`${scriptBundle.teleprompter}\n\n${scriptBundle.youtubeDesc}`);
                setCopiedScript(true);
                setTimeout(() => setCopiedScript(false), 1600);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-neutral-300 rounded-md hover:bg-[#F4F6F4]"
            >
              {copiedScript ? <Check className="w-3.5 h-3.5 text-[#123D2A]" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedScript ? 'Copied Script & YouTube Kit' : 'Copy Full Script'}
            </button>
          </div>
          {saveMsg && <p className="text-xs text-[#123D2A] font-medium">{saveMsg}</p>}
        </div>

        <div className="lg:col-span-7 space-y-4">
          {/* Live 16:9 Thumbnail & Lower-Third Preview */}
          <div className="aspect-video rounded-md border-2 border-[#D4AF37] bg-[#0B291D] text-white p-6 flex flex-col justify-between overflow-hidden">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#D4AF37]">
                VIKIS TV · {showName}
              </p>
              <div className="w-16 h-0.5 bg-[#D4AF37] mt-1.5 mb-4" />
              <h4 className="font-editorial text-xl sm:text-2xl font-bold leading-snug max-w-xl">
                {episodeTitle}
              </h4>
            </div>
            <div className="bg-[#071B12] border-t-2 border-[#D4AF37] -mx-6 -mb-6 px-6 py-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-editorial font-bold truncate">
                  {presenter} · {location}
                </p>
                <p className="text-[10px] uppercase tracking-widest text-[#D4AF37]">
                  Trusted News. Global Perspective.
                </p>
              </div>
              <span className="text-[11px] font-mono text-neutral-300 shrink-0">1280×720</span>
            </div>
          </div>

          <div className="border border-neutral-200 bg-[#F4F6F4] rounded-md p-4 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#123D2A]">
              Generated Teleprompter Cue & YouTube Kit
            </p>
            <pre className="whitespace-pre-wrap font-sans text-xs text-neutral-800 leading-relaxed max-h-52 overflow-y-auto">
              {scriptBundle.teleprompter}
            </pre>
          </div>
        </div>
      </div>
      <canvas ref={thumbCanvasRef} className="hidden" />
    </div>
  );
};
