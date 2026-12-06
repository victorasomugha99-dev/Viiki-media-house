import React from 'react';

interface VikisLogoProps {
  variant?: 'dark' | 'light' | 'crest';
  className?: string;
}

export const VikisCrestSvg: React.FC<{ size?: number; className?: string }> = ({
  size = 44,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 80 80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="vikisGoldGrad" x1="12" y1="10" x2="68" y2="70" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F5DC86" />
        <stop offset="50%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#9C7A1B" />
      </linearGradient>
      <linearGradient id="vikisBgGrad" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#123D2A" />
        <stop offset="100%" stopColor="#071B12" />
      </linearGradient>
    </defs>
    {/* Outer Shield Frame */}
    <rect width="80" height="80" rx="16" fill="url(#vikisBgGrad)" />
    <rect x="4" y="4" width="72" height="72" rx="13" stroke="url(#vikisGoldGrad)" strokeWidth="1.75" />
    {/* Subtle Meridian Globe Arc */}
    <circle cx="40" cy="40" r="26" stroke="#D4AF37" strokeOpacity="0.24" strokeWidth="1" />
    <ellipse cx="40" cy="40" rx="14" ry="26" stroke="#D4AF37" strokeOpacity="0.2" strokeWidth="0.9" />
    {/* Outer White Architectural V */}
    <path
      d="M19 23L40 61L61 23H52.5L40 46.5L27.5 23H19Z"
      fill="#FFFFFF"
    />
    {/* Inner Gold Interlocking V Crest */}
    <path
      d="M28.5 23L40 44.5L51.5 23H45.2L40 33L34.8 23H28.5Z"
      fill="url(#vikisGoldGrad)"
    />
    {/* Crown Horizon Line */}
    <rect x="33" y="16" width="14" height="2" rx="1" fill="url(#vikisGoldGrad)" />
  </svg>
);

export const OFFICIAL_SVG_LOGO_MARKUP = `<svg width="640" height="160" viewBox="0 0 640 160" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gold" x1="20" y1="20" x2="140" y2="140" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F5DC86"/>
      <stop offset="50%" stop-color="#D4AF37"/>
      <stop offset="100%" stop-color="#9C7A1B"/>
    </linearGradient>
    <linearGradient id="forest" x1="0" y1="0" x2="640" y2="160" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0B291D"/>
      <stop offset="100%" stop-color="#123D2A"/>
    </linearGradient>
  </defs>
  <rect width="640" height="160" rx="12" fill="url(#forest)"/>
  <rect x="24" y="24" width="112" height="112" rx="22" fill="#0B291D" stroke="url(#gold)" stroke-width="2.5"/>
  <circle cx="80" cy="80" r="38" stroke="#D4AF37" stroke-opacity="0.25" stroke-width="1.2"/>
  <path d="M48 54L80 112L112 54H99L80 89L61 54H48Z" fill="#FFFFFF"/>
  <path d="M63 54L80 86L97 54H87.5L80 68.5L72.5 54H63Z" fill="url(#gold)"/>
  <rect x="70" y="42" width="20" height="3" rx="1.5" fill="url(#gold)"/>
  <text x="160" y="76" fill="#FFFFFF" font-family="Georgia, serif" font-size="34" font-weight="700" letter-spacing="1.5">VIKIS MEDIA HOUSE</text>
  <rect x="160" y="90" width="90" height="2.5" fill="url(#gold)"/>
  <text x="160" y="116" fill="#D4AF37" font-family="Arial, sans-serif" font-size="13" font-weight="600" letter-spacing="3">INFORM. EDUCATE. ENTERTAIN.</text>
  <text x="160" y="135" fill="#D1D5DB" font-family="Arial, sans-serif" font-size="10" letter-spacing="2">TRUSTED NEWS. GLOBAL PERSPECTIVE.</text>
</svg>`;

export function downloadOfficialLogoPng(size = 1024): void {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep Green Gradient Backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, size, size);
  bgGrad.addColorStop(0, '#123D2A');
  bgGrad.addColorStop(1, '#071B12');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  const goldGrad = ctx.createLinearGradient(size * 0.2, size * 0.15, size * 0.8, size * 0.85);
  goldGrad.addColorStop(0, '#F5DC86');
  goldGrad.addColorStop(0.5, '#D4AF37');
  goldGrad.addColorStop(1, '#9C7A1B');

  // Double gold frame
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = size * 0.015;
  ctx.strokeRect(size * 0.06, size * 0.06, size * 0.88, size * 0.88);

  // Subtle meridian rings
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.25)';
  ctx.lineWidth = size * 0.004;
  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.43, size * 0.26, 0, Math.PI * 2);
  ctx.stroke();

  // Outer White V
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(size * 0.26, size * 0.24);
  ctx.lineTo(size * 0.5, size * 0.65);
  ctx.lineTo(size * 0.74, size * 0.24);
  ctx.lineTo(size * 0.65, size * 0.24);
  ctx.lineTo(size * 0.5, size * 0.5);
  ctx.lineTo(size * 0.35, size * 0.24);
  ctx.closePath();
  ctx.fill();

  // Inner Gold V
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.moveTo(size * 0.37, size * 0.24);
  ctx.lineTo(size * 0.5, size * 0.46);
  ctx.lineTo(size * 0.63, size * 0.24);
  ctx.lineTo(size * 0.56, size * 0.24);
  ctx.lineTo(size * 0.5, size * 0.35);
  ctx.lineTo(size * 0.44, size * 0.24);
  ctx.closePath();
  ctx.fill();

  // Brand Name & Motto
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = `bold ${Math.round(size * 0.062)}px Georgia, serif`;
  ctx.fillText('VIKIS MEDIA HOUSE', size * 0.5, size * 0.79);

  ctx.fillStyle = '#D4AF37';
  ctx.font = `600 ${Math.round(size * 0.025)}px sans-serif`;
  ctx.fillText('INFORM. EDUCATE. ENTERTAIN.', size * 0.5, size * 0.86);

  const pngUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = pngUrl;
  a.download = 'vikis-media-house-crest-1024px.png';
  a.click();
}

export const VikisLogo: React.FC<VikisLogoProps> = ({ variant = 'light', className = '' }) => {
  if (variant === 'crest') {
    return <VikisCrestSvg size={40} className={className} />;
  }
  return (
    <span
      className={`font-editorial font-bold tracking-tight whitespace-nowrap shrink-0 ${
        variant === 'dark' ? 'text-white' : 'text-[#123D2A]'
      } ${className}`}
    >
      Vikis Media House
    </span>
  );
};
