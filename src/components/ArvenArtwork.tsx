import { useState } from 'react';
import type { Course } from '../data/courses';

interface ArvenSculptureMarkProps {
  className?: string;
}

/**
 * Faceted architectural 3D-inspired ARVEN 'A' emblem.
 * Designed as a restrained secondary visual accent with champagne-gold bevels
 * and obsidian facets—never overpowering the educational content.
 */
export function ArvenSculptureMark({ className = 'w-20 h-20' }: ArvenSculptureMarkProps) {
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="arvenGoldBright" x1="28" y1="16" x2="128" y2="144" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0C2" />
          <stop offset="38%" stopColor="#F6D58A" />
          <stop offset="76%" stopColor="#C89336" />
          <stop offset="100%" stopColor="#7C5619" />
        </linearGradient>
        <linearGradient id="arvenGoldShadow" x1="80" y1="18" x2="140" y2="142" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D7A74C" />
          <stop offset="55%" stopColor="#855E1E" />
          <stop offset="100%" stopColor="#2B2112" />
        </linearGradient>
        <linearGradient id="arvenObsidianFacet" x1="24" y1="30" x2="108" y2="140" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#232B3D" />
          <stop offset="50%" stopColor="#121622" />
          <stop offset="100%" stopColor="#090B10" />
        </linearGradient>
        <linearGradient id="arvenRim" x1="80" y1="14" x2="80" y2="146" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F6D58A" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.15" />
        </linearGradient>
      </defs>

      {/* Architectural octagonal subtle frame */}
      <polygon
        points="80,8 134,32 152,86 126,138 80,152 34,138 8,86 26,32"
        stroke="url(#arvenRim)"
        strokeOpacity="0.22"
        strokeWidth="1"
        fill="#0D1019"
        fillOpacity="0.55"
      />

      {/* Sculpted Shadow Base Plane */}
      <path d="M80 22L134 134H112L80 66L48 134H26L80 22Z" fill="url(#arvenObsidianFacet)" />

      {/* Left Ascending Metallic Bevel */}
      <path d="M80 22L80 54L46 134H26L80 22Z" fill="url(#arvenGoldBright)" />

      {/* Inner Dark Obsidian Cutout Facet */}
      <path d="M80 54L60 100H98L80 54Z" fill="#090B10" />

      {/* Right Sculpted Facet (Deeper Brushed Bronze-Gold) */}
      <path d="M80 22L134 134H112L80 54V22Z" fill="url(#arvenGoldShadow)" />

      {/* Floating Architectural Crossbar Bridge */}
      <path d="M56 104H106L113 118H49L56 104Z" fill="url(#arvenGoldBright)" />
      <path d="M56 104H106L102 108H60L56 104Z" fill="#FFF4D1" fillOpacity="0.85" />

      {/* Specular Ridge Line */}
      <path d="M80 22L46 134" stroke="#FFF4D1" strokeOpacity="0.55" strokeWidth="1" />
      <path d="M80 22L112 134" stroke="#F6D58A" strokeOpacity="0.35" strokeWidth="0.9" />
    </svg>
  );
}

interface CourseCoverArtProps {
  course: Course;
  className?: string;
}

/**
 * Renders bespoke photography with resilient fallback, or handcrafted
 * architectural Obsidian-Gold SVG cover art for dedicated editorial slots.
 */
export function CourseCoverArt({ course, className = 'aspect-[4/3]' }: CourseCoverArtProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (course.visualKind === 'artwork-cinema') {
    return (
      <div
        className={`relative overflow-hidden bg-[#0D1018] ${className}`}
        role="img"
        aria-label={course.coverAlt}
      >
        <svg
          viewBox="0 0 640 480"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        >
          <defs>
            <radialGradient id="cinemaGlow" cx="52%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.22" />
              <stop offset="48%" stopColor="#F6D58A" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#090B10" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cinemaGold" x1="120" y1="80" x2="520" y2="390" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F6D58A" />
              <stop offset="50%" stopColor="#C89336" />
              <stop offset="100%" stopColor="#5C4115" />
            </linearGradient>
            <linearGradient id="cinemaSlab" x1="0" y1="0" x2="640" y2="480" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#171D2C" />
              <stop offset="100%" stopColor="#0A0D14" />
            </linearGradient>
          </defs>

          <rect width="640" height="480" fill="url(#cinemaSlab)" />
          <rect width="640" height="480" fill="url(#cinemaGlow)" />

          {/* Architectural 16:9 Viewfinder Framing Grid */}
          <rect x="64" y="64" width="512" height="296" rx="2" stroke="#F6D58A" strokeOpacity="0.22" strokeWidth="1" />
          <line x1="234" y1="64" x2="234" y2="360" stroke="#94A3B8" strokeOpacity="0.12" strokeWidth="1" />
          <line x1="406" y1="64" x2="406" y2="360" stroke="#94A3B8" strokeOpacity="0.12" strokeWidth="1" />
          <line x1="64" y1="162" x2="576" y2="162" stroke="#94A3B8" strokeOpacity="0.12" strokeWidth="1" />
          <line x1="64" y1="261" x2="576" y2="261" stroke="#94A3B8" strokeOpacity="0.12" strokeWidth="1" />

          {/* Corner Viewfinder Brackets */}
          <path d="M64 94V64H94" stroke="#F6D58A" strokeWidth="2" />
          <path d="M546 64H576V94" stroke="#F6D58A" strokeWidth="2" />
          <path d="M64 330V360H94" stroke="#F6D58A" strokeWidth="2" />
          <path d="M546 360H576V330" stroke="#F6D58A" strokeWidth="2" />

          {/* Central Sculpted Optical Aperture */}
          <circle cx="320" cy="212" r="98" fill="#0B0E16" stroke="url(#cinemaGold)" strokeWidth="2" />
          <circle cx="320" cy="212" r="76" stroke="#F6D58A" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="6 6" />
          <circle cx="320" cy="212" r="46" fill="#121725" stroke="url(#cinemaGold)" strokeWidth="1.5" />
          <polygon points="309,192 343,212 309,232" fill="url(#cinemaGold)" />

          {/* Iris Facet Lines */}
          <line x1="246" y1="168" x2="294" y2="195" stroke="#F6D58A" strokeOpacity="0.3" strokeWidth="1" />
          <line x1="394" y1="168" x2="346" y2="195" stroke="#F6D58A" strokeOpacity="0.3" strokeWidth="1" />
          <line x1="246" y1="256" x2="294" y2="229" stroke="#F6D58A" strokeOpacity="0.3" strokeWidth="1" />
          <line x1="394" y1="256" x2="346" y2="229" stroke="#F6D58A" strokeOpacity="0.3" strokeWidth="1" />

          {/* Precision Editing Timeline Strip */}
          <rect x="64" y="388" width="512" height="36" rx="4" fill="#090B10" stroke="#F6D58A" strokeOpacity="0.18" />
          <rect x="78" y="399" width="118" height="14" rx="2" fill="#F6D58A" fillOpacity="0.72" />
          <rect x="206" y="399" width="164" height="14" rx="2" fill="#F59E0B" fillOpacity="0.38" />
          <rect x="380" y="399" width="84" height="14" rx="2" fill="#94A3B8" fillOpacity="0.25" />
          <rect x="474" y="399" width="88" height="14" rx="2" fill="#F6D58A" fillOpacity="0.28" />
          {/* Playhead line */}
          <line x1="320" y1="376" x2="320" y2="434" stroke="#F6D58A" strokeWidth="1.5" />
          <polygon points="315,376 325,376 320,384" fill="#F6D58A" />
        </svg>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B10]/85 via-transparent to-transparent" />
      </div>
    );
  }

  if (course.visualKind === 'artwork-language') {
    return (
      <div
        className={`relative overflow-hidden bg-[#0D1018] ${className}`}
        role="img"
        aria-label={course.coverAlt}
      >
        <svg
          viewBox="0 0 640 480"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        >
          <defs>
            <radialGradient id="langGlow" cx="50%" cy="44%" r="55%">
              <stop offset="0%" stopColor="#F6D58A" stopOpacity="0.2" />
              <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#090B10" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="langGold" x1="160" y1="70" x2="480" y2="390" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF0C2" />
              <stop offset="45%" stopColor="#F6D58A" />
              <stop offset="100%" stopColor="#8E6521" />
            </linearGradient>
            <linearGradient id="langBg" x1="0" y1="0" x2="640" y2="480" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#161C2B" />
              <stop offset="100%" stopColor="#090B10" />
            </linearGradient>
          </defs>

          <rect width="640" height="480" fill="url(#langBg)" />
          <rect width="640" height="480" fill="url(#langGlow)" />

          {/* Architectural Bookplate Double Frame */}
          <rect x="78" y="54" width="484" height="372" rx="4" stroke="#F6D58A" strokeOpacity="0.22" strokeWidth="1" />
          <rect x="92" y="68" width="456" height="344" rx="2" stroke="#F6D58A" strokeOpacity="0.1" strokeWidth="1" />

          {/* Concentric Acoustic / Dialogue Orbits */}
          <circle cx="320" cy="214" r="126" stroke="#F6D58A" strokeOpacity="0.16" strokeWidth="1" />
          <circle cx="320" cy="214" r="94" stroke="url(#langGold)" strokeOpacity="0.45" strokeWidth="1.2" />
          <circle cx="320" cy="214" r="62" fill="#0B0E16" stroke="url(#langGold)" strokeWidth="1.5" />

          {/* Gilded Editorial Monogram "Aa" */}
          <text
            x="320"
            y="230"
            textAnchor="middle"
            fill="url(#langGold)"
            fontFamily="Georgia, serif"
            fontSize="52"
            fontWeight="600"
            letterSpacing="2"
          >
            Aa
          </text>

          {/* Harmonic Speech Cadence Bars */}
          <g stroke="url(#langGold)" strokeWidth="2.5" strokeLinecap="round">
            <line x1="210" y1="364" x2="210" y2="380" strokeOpacity="0.35" />
            <line x1="232" y1="354" x2="232" y2="390" strokeOpacity="0.55" />
            <line x1="254" y1="344" x2="254" y2="400" strokeOpacity="0.75" />
            <line x1="276" y1="358" x2="276" y2="386" strokeOpacity="0.6" />
            <line x1="298" y1="340" x2="298" y2="404" strokeOpacity="0.95" />
            <line x1="320" y1="334" x2="320" y2="410" strokeOpacity="1" />
            <line x1="342" y1="342" x2="342" y2="402" strokeOpacity="0.9" />
            <line x1="364" y1="356" x2="364" y2="388" strokeOpacity="0.65" />
            <line x1="386" y1="348" x2="386" y2="396" strokeOpacity="0.75" />
            <line x1="408" y1="358" x2="408" y2="386" strokeOpacity="0.5" />
            <line x1="430" y1="366" x2="430" y2="378" strokeOpacity="0.35" />
          </g>
        </svg>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B10]/85 via-transparent to-transparent" />
      </div>
    );
  }

  const imageSrc = course.coverImageUrl || course.coverImage;

  return (
    <div className={`relative overflow-hidden bg-[#111520] ${className}`}>
      {imageSrc && !imgFailed ? (
        <img
          src={imageSrc}
          alt={course.coverAlt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#161C2C] via-[#111520] to-[#090B10] p-6 text-center">
          <ArvenSculptureMark className="mb-3 h-14 w-14 opacity-80" />
          <span className="text-xs font-medium text-[#F6D58A]/80">{course.category}</span>
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B10]/88 via-[#090B10]/20 to-transparent" />
    </div>
  );
}
