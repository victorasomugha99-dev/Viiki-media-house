import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Captions, Tv } from 'lucide-react';

export interface VikisVideoEpisode {
  id: string;
  title: string;
  showName: string;
  schedule: string;
  durationSec: number;
  durationLabel: string;
  imageUrl: string;
  location: string;
  summary: string;
  captions: Array<{ timeLabel: string; text: string }>;
}

export const VIKIS_VIDEO_EPISODES: VikisVideoEpisode[] = [
  {
    id: 'vtv-01',
    title: 'Inside West African Capital Corridors & Trade Credit',
    showName: 'Lagos Markets Live',
    schedule: 'Wednesdays · 12:30 WAT',
    durationSec: 45,
    durationLabel: '12:40',
    imageUrl: '/src/assets/images/hero_lagos_skyline_1796546677671.jpg',
    location: 'Lagos & ECOWAS Desk',
    summary: 'How regional treasury desks and maritime ports are cutting settlement friction across West Africa.',
    captions: [
      { timeLabel: '00:00', text: 'Welcome to Vikis TV. Today we examine cross-border capital settlement across West Africa.' },
      { timeLabel: '00:15', text: 'Exporters between Nigeria, Ghana, and Cote d’Ivoire are testing faster customs-linked clearing.' },
      { timeLabel: '00:30', text: 'Full verified report and procurement data are published on the Vikis Business Desk.' },
    ],
  },
  {
    id: 'vtv-02',
    title: 'Abuja Policy Brief: Broadband Right-of-Way Harmonisation',
    showName: 'The Abuja Brief',
    schedule: 'Mondays · 18:00 WAT',
    durationSec: 45,
    durationLabel: '09:18',
    imageUrl: '/src/assets/images/news_abuja_governance_1796546678993.jpg',
    location: 'Abuja Bureau',
    summary: 'National Assembly committee hearings on unifying state fiber-optic deployment charges.',
    captions: [
      { timeLabel: '00:00', text: 'From our Abuja desk: lawmakers open submissions on national digital infrastructure rules.' },
      { timeLabel: '00:15', text: 'State commissioners and telecom engineers debate unified fiber right-of-way standards.' },
      { timeLabel: '00:30', text: 'Subscribe to Vikis Morning Briefing for verified policy updates every Monday.' },
    ],
  },
  {
    id: 'vtv-03',
    title: 'Pan-African Perspectives: Continental Trade & Diplomacy',
    showName: 'Pan-African Perspectives',
    schedule: 'Fridays · 19:00 WAT',
    durationSec: 45,
    durationLabel: '18:22',
    imageUrl: '/src/assets/images/vikis_world_diplomacy_1796547781843.jpg',
    location: 'Abia · Lagos · Global',
    summary: 'Weekly strategic briefing on African diplomacy, AfCFTA maritime corridors, and diaspora investment.',
    captions: [
      { timeLabel: '00:00', text: 'Vikis TV Pan-African Perspectives — connecting Umuahia, Lagos, Accra, and the global diaspora.' },
      { timeLabel: '00:15', text: 'Analysts review deepwater port expansion and regional manufacturing corridors.' },
      { timeLabel: '00:30', text: 'Trusted News. Global Perspective. Inform. Educate. Entertain.' },
    ],
  },
  {
    id: 'vtv-04',
    title: 'Building Offline-Resilient Software in Nigerian Tech Hubs',
    showName: 'Tech & Culture Spotlight',
    schedule: 'Thursdays · 17:00 WAT',
    durationSec: 45,
    durationLabel: '08:45',
    imageUrl: '/src/assets/images/news_tech_innovation_1796546679254.jpg',
    location: 'Nigeria Tech Desk',
    summary: 'Inside engineering teams designing lightweight enterprise tools for African retail and fintech.',
    captions: [
      { timeLabel: '00:00', text: 'Nigerian software engineers are prioritising low-bandwidth resilience for secondary cities.' },
      { timeLabel: '00:15', text: 'Local-first caching and automated bank transfer reconciliation drive real SME adoption.' },
      { timeLabel: '00:30', text: 'Watch full interviews with engineering founders on Vikis TV.' },
    ],
  },
  {
    id: 'vtv-05',
    title: 'Nollywood Location Craft & Independent Film Production',
    showName: 'Culture & Cinema',
    schedule: 'Weekend Feature',
    durationSec: 45,
    durationLabel: '11:05',
    imageUrl: '/src/assets/images/news_culture_cinema_1796546680500.jpg',
    location: 'Lagos Field Crew',
    summary: 'How independent Nigerian cinematographers and sound crews are meeting global theatrical specs.',
    captions: [
      { timeLabel: '00:00', text: 'On location with independent Nigerian cinematographers elevating production craft.' },
      { timeLabel: '00:15', text: 'Disciplined lighting, location audio, and equipment guilds expand global streaming access.' },
      { timeLabel: '00:30', text: 'Vikis Media House Culture Desk — celebrating authentic African storytelling.' },
    ],
  },
  {
    id: 'vtv-06',
    title: 'Sports Science & Youth Football Academies in Nigeria',
    showName: 'Vikis Sports Desk',
    schedule: 'Saturdays · 16:00 WAT',
    durationSec: 45,
    durationLabel: '07:30',
    imageUrl: '/src/assets/images/vikis_sports_stadium_nigeria_1796547783885.jpg',
    location: 'National Stadium Coverage',
    summary: 'Academies integrate biometric conditioning and formal education clauses into youth development.',
    captions: [
      { timeLabel: '00:00', text: 'Vikis Sports Desk examines modern athletic conditioning inside Nigerian football academies.' },
      { timeLabel: '00:15', text: 'Transparent representation contracts safeguard young players on international pathways.' },
      { timeLabel: '00:30', text: 'Follow Vikis TV for verified match analysis and sports governance reporting.' },
    ],
  },
];

interface VikisVideoPlayerProps {
  onOpenStudioBlueprint?: () => void;
}

export const VikisVideoPlayer: React.FC<VikisVideoPlayerProps> = ({ onOpenStudioBlueprint }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [showCaptions, setShowCaptions] = useState(true);
  const timerRef = useRef<number | null>(null);

  const episode = VIKIS_VIDEO_EPISODES[activeIdx];

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = window.setInterval(() => {
        setElapsed((prev) => {
          if (prev + 0.25 >= episode.durationSec) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.25;
        });
      }, 250);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, episode.durationSec]);

  const selectEpisode = (idx: number) => {
    setActiveIdx(idx);
    setElapsed(0);
    setIsPlaying(true);
  };

  const progressPct = Math.min(100, (elapsed / episode.durationSec) * 100);
  const captionIdx = Math.min(
    episode.captions.length - 1,
    Math.floor((elapsed / episode.durationSec) * episode.captions.length)
  );
  const currentCaption = episode.captions[captionIdx];

  const formatTimer = (sec: number) => {
    const s = Math.floor(sec);
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  return (
    <section className="bg-[#0B291D] text-white rounded-lg overflow-hidden border border-[#123D2A]">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Interactive Broadcast Video Stage */}
        <div className="lg:col-span-8 flex flex-col bg-black relative">
          <div className="relative aspect-video w-full overflow-hidden bg-black">
            <img
              src={episode.imageUrl}
              alt={episode.title}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-transform duration-1000 ease-out ${
                isPlaying ? 'scale-105' : 'scale-100'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B291D] via-black/25 to-black/40" />

            {/* Top Broadcast Corner Masthead */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-4">
              <div className="bg-[#0B291D]/90 border border-[#D4AF37]/60 px-3 py-1.5 rounded flex items-center gap-2 text-[11px]">
                <Tv className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span className="font-bold tracking-wider text-white">VIKIS TV</span>
                <span className="text-[#D4AF37]">·</span>
                <span className="text-neutral-200">{episode.location}</span>
              </div>
              <span className="bg-black/70 text-neutral-200 text-[11px] font-mono tabular-nums px-2.5 py-1 rounded">
                {episode.schedule}
              </span>
            </div>

            {/* Center Play Button Overlay when paused */}
            {!isPlaying && (
              <button
                onClick={() => setIsPlaying(true)}
                aria-label="Play Vikis TV Broadcast Preview"
                className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-[#D4AF37] text-[#0B291D] flex items-center justify-center shadow-xl hover:bg-white transition-colors"
              >
                <Play className="w-7 h-7 fill-current ml-1" />
              </button>
            )}

            {/* Subtitles / Teleprompter Captions */}
            {showCaptions && (
              <div className="absolute bottom-24 left-4 right-4 flex justify-center pointer-events-none">
                <div className="bg-black/80 text-white text-xs sm:text-sm px-4 py-2 rounded max-w-xl text-center leading-snug border border-white/10">
                  {currentCaption.text}
                </div>
              </div>
            )}

            {/* Broadcast Lower-Third Banner */}
            <div className="absolute bottom-4 left-4 right-4 bg-[#0B291D]/95 border border-[#D4AF37]/50 rounded px-4 py-2.5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-widest text-[#D4AF37] font-semibold">
                  {episode.showName}
                </p>
                <p className="font-editorial font-bold text-sm sm:text-base text-white truncate">
                  {episode.title}
                </p>
              </div>
              <span className="text-[11px] font-mono tabular-nums text-[#D4AF37] shrink-0">
                {episode.durationLabel}
              </span>
            </div>
          </div>

          {/* Player Controls Bar */}
          <div className="bg-[#071B12] px-4 py-3 flex items-center gap-3 border-t border-white/10">
            <button
              onClick={() => setIsPlaying((p) => !p)}
              className="p-1.5 rounded bg-[#123D2A] hover:bg-[#D4AF37] hover:text-[#0B291D] transition-colors"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              onClick={() => {
                setElapsed(0);
                setIsPlaying(true);
              }}
              className="p-1.5 rounded hover:bg-white/10 text-neutral-300"
              aria-label="Restart"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <span className="text-[11px] font-mono tabular-nums text-neutral-300 shrink-0">
              {formatTimer(elapsed)} / {formatTimer(episode.durationSec)}
            </span>

            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                setElapsed(ratio * episode.durationSec);
              }}
              className="flex-1 h-2 bg-white/15 rounded-full overflow-hidden cursor-pointer"
              role="slider"
              aria-label="Video progress"
              aria-valuenow={Math.round(progressPct)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-[#D4AF37] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <button
              onClick={() => setShowCaptions((c) => !c)}
              className={`px-2 py-1 rounded text-[11px] inline-flex items-center gap-1 ${
                showCaptions ? 'bg-[#D4AF37] text-[#0B291D] font-semibold' : 'text-neutral-300 hover:bg-white/10'
              }`}
            >
              <Captions className="w-3.5 h-3.5" /> CC
            </button>
          </div>
        </div>

        {/* Episode Playlist Sidebar */}
        <div className="lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between bg-[#0B291D]">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-[#D4AF37] font-semibold">
              Vikis TV Broadcast Desk
            </p>
            <h2 className="text-xl font-editorial font-bold text-white mt-1">
              Video Bulletins, Explainers & Field Reports
            </h2>
            <p className="text-xs text-neutral-300 mt-1.5 leading-relaxed">
              Select any episode below to preview our broadcast desk formats, lower-thirds, and captions.
            </p>

            <div className="mt-4 space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {VIKIS_VIDEO_EPISODES.map((ep, idx) => {
                const active = activeIdx === idx;
                return (
                  <button
                    key={ep.id}
                    onClick={() => selectEpisode(idx)}
                    className={`w-full text-left p-2.5 rounded-md border transition-colors flex items-center gap-3 ${
                      active
                        ? 'bg-[#123D2A] border-[#D4AF37]/60 text-white'
                        : 'bg-white/5 border-white/10 text-neutral-200 hover:bg-white/10'
                    }`}
                  >
                    <img
                      src={ep.imageUrl}
                      alt={ep.title}
                      referrerPolicy="no-referrer"
                      className="w-16 h-11 object-cover rounded shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase tracking-wider text-[#D4AF37] truncate">
                        {ep.showName} · {ep.durationLabel}
                      </p>
                      <p className="text-xs font-semibold truncate">{ep.title}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
            <span className="text-[11px] text-neutral-300">
              HQ: Umuahia, Abia State · Nigeria
            </span>
            {onOpenStudioBlueprint && (
              <button
                onClick={onOpenStudioBlueprint}
                className="text-xs font-semibold text-[#D4AF37] hover:underline whitespace-nowrap"
              >
                Studio Gear & YouTube Plan →
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
