import { ArrowRight, Zap, ShieldCheck, Activity } from 'lucide-react';

interface HeroSectionProps {
  onExplore: () => void;
}

export function HeroSection({ onExplore }: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#790B13] text-[#FFF0DC] pt-16 pb-28 md:pt-24 md:pb-36 border-b border-[#FFF0DC]/15"
    >
      {/* Spider-Verse Halftone Dot Overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(#FFF0DC 1.2px, transparent 1.2px)',
          backgroundSize: '18px 18px',
        }}
      />

      {/* Subtle Radial Crimson Glows */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="w-[540px] h-[540px] rounded-full bg-[#A8131E]/55 blur-2xl translate-x-12" />
      </div>
      <div className="pointer-events-none absolute right-[16%] top-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-[#FFF0DC]/15 hidden lg:block" />
      <div className="pointer-events-none absolute right-[14%] top-1/2 -translate-y-1/2 w-[470px] h-[470px] rounded-full border border-[#FFF0DC]/10 hidden lg:block" />

      {/* Top-Left Spider-Verse Corner Web */}
      <svg
        className="pointer-events-none absolute top-0 left-0 w-56 h-56 text-[#FFF0DC]/15"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path d="M0 0 L190 40 M0 0 L160 110 M0 0 L105 165 M0 0 L35 190" stroke="currentColor" strokeWidth="1" />
        <path d="M40 8 Q32 32 8 40" stroke="currentColor" strokeWidth="1" />
        <path d="M80 17 Q64 62 15 80" stroke="currentColor" strokeWidth="1" />
        <path d="M125 26 Q98 95 23 125" stroke="currentColor" strokeWidth="1" />
        <path d="M170 36 Q132 128 30 168" stroke="currentColor" strokeWidth="1" />
      </svg>

      {/* Bottom-Right Spider-Verse Corner Web */}
      <svg
        className="pointer-events-none absolute bottom-0 right-0 w-64 h-64 text-[#FFF0DC]/15 rotate-180"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path d="M0 0 L190 40 M0 0 L160 110 M0 0 L105 165 M0 0 L35 190" stroke="currentColor" strokeWidth="1" />
        <path d="M45 10 Q35 35 10 45" stroke="currentColor" strokeWidth="1" />
        <path d="M90 19 Q70 70 18 90" stroke="currentColor" strokeWidth="1" />
        <path d="M135 28 Q105 105 26 135" stroke="currentColor" strokeWidth="1" />
      </svg>

      <div className="relative max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Editorial Column */}
        <div className="lg:col-span-7 space-y-6 z-20">
          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold tracking-[0.35em] uppercase text-[#FFF0DC]/85">
              NEXT-GEN
            </span>
            <span className="h-[1px] w-16 bg-[#FFF0DC]/50" />
          </div>

          <h1 className="font-display text-6xl sm:text-7xl md:text-8xl lg:text-[7.2rem] leading-[0.92] tracking-tight text-[#FFF0DC] uppercase drop-shadow-[0_6px_24px_rgba(0,0,0,0.35)]">
            XERISIA
            <br />
            GRID TWIN
          </h1>

          <p className="text-lg sm:text-xl italic text-[#FFF0DC]/85 max-w-md font-light leading-relaxed">
            Autonomous urban solar intelligence that moves with the clouds.
          </p>

          <div className="pt-4 flex flex-wrap items-center gap-4">
            <button
              onClick={onExplore}
              className="group inline-flex items-center gap-3 bg-[#FFF0DC] text-[#790B13] pl-6 pr-2 py-2 rounded-full font-semibold text-sm tracking-wide hover:bg-[#FFF0DC]/90 transition-all cursor-pointer shadow-lg shadow-black/30"
            >
              <span>Explore Live Grid</span>
              <span className="w-8 h-8 rounded-full bg-[#790B13] text-[#FFF0DC] flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>

            <span className="text-xs uppercase tracking-[0.2em] text-[#FFF0DC]/65 px-3">
              Bhubaneswar 4-Cluster DERMS
            </span>
          </div>
        </div>

        {/* Right Feature Badges Column */}
        <div className="lg:col-span-5 flex flex-col gap-6 lg:items-end z-20">
          <div className="flex items-center gap-4 max-w-xs">
            <div className="w-11 h-11 rounded-full border border-[#FFF0DC]/40 flex items-center justify-center shrink-0 bg-[#5E080E]/75 backdrop-blur-sm">
              <Zap className="w-5 h-5 text-[#FFF0DC]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#FFF0DC]">Zero-Hardware</p>
              <p className="text-xs text-[#FFF0DC]/70">Shadow-Metering BTM Solar</p>
            </div>
          </div>

          <div className="flex items-center gap-4 max-w-xs">
            <div className="w-11 h-11 rounded-full border border-[#FFF0DC]/40 flex items-center justify-center shrink-0 bg-[#5E080E]/75 backdrop-blur-sm">
              <Activity className="w-5 h-5 text-[#FFF0DC]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#FFF0DC]">60 FPS DistFlow</p>
              <p className="text-xs text-[#FFF0DC]/70">15-Bus Real-Time Solver</p>
            </div>
          </div>

          <div className="flex items-center gap-4 max-w-xs">
            <div className="w-11 h-11 rounded-full border border-[#FFF0DC]/40 flex items-center justify-center shrink-0 bg-[#5E080E]/75 backdrop-blur-sm">
              <ShieldCheck className="w-5 h-5 text-[#FFF0DC]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#FFF0DC]">CEA &amp; IEEE 1547</p>
              <p className="text-xs text-[#FFF0DC]/70">Autonomous Volt-VAR + VPP</p>
            </div>
          </div>
        </div>
      </div>

      {/* Spider-Man Web-Shooting Hand + Realistic Multi-Strand Webs */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-64 md:h-80 z-10 overflow-hidden">
        <svg
          viewBox="0 0 1440 340"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMax slice"
          fill="none"
        >
          <defs>
            <linearGradient id="suitRed" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D61C29" />
              <stop offset="55%" stopColor="#A50F1A" />
              <stop offset="100%" stopColor="#5C060C" />
            </linearGradient>
            <linearGradient id="metalShooter" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B3B3B" />
              <stop offset="50%" stopColor="#A3A3A3" />
              <stop offset="100%" stopColor="#262626" />
            </linearGradient>
            <filter id="webGlow" x="-10%" y="-30%" width="120%" height="160%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Forearm entering from bottom-left */}
          <path
            d="M-40 340 L390 250 L420 330 L-20 380 Z"
            fill="url(#suitRed)"
          />

          {/* Glove Palm & Wrist */}
          <path
            d="M365 245 C395 215, 455 185, 515 170 C545 162, 575 182, 585 215 C595 248, 575 295, 530 315 C480 336, 415 335, 385 320 Z"
            fill="url(#suitRed)"
            stroke="#2B0407"
            strokeWidth="2.5"
          />

          {/* Thumb (extended upward-right) */}
          <path
            d="M460 190 C495 140, 540 85, 575 55 C592 40, 615 52, 608 75 C595 115, 560 165, 525 198 Z"
            fill="url(#suitRed)"
            stroke="#2B0407"
            strokeWidth="2.5"
          />

          {/* Index Finger (extended right) */}
          <path
            d="M555 175 C625 165, 710 160, 770 162 C792 163, 795 192, 770 196 C710 202, 630 205, 565 208 Z"
            fill="url(#suitRed)"
            stroke="#2B0407"
            strokeWidth="2.5"
          />

          {/* Middle & Ring Fingers (curled inward) */}
          <rect
            x="555"
            y="205"
            width="86"
            height="34"
            rx="16"
            fill="url(#suitRed)"
            stroke="#2B0407"
            strokeWidth="2.5"
          />
          <rect
            x="550"
            y="238"
            width="82"
            height="34"
            rx="16"
            fill="url(#suitRed)"
            stroke="#2B0407"
            strokeWidth="2.5"
          />

          {/* Pinky Finger (extended lower-right) */}
          <path
            d="M535 275 C605 278, 680 282, 735 288 C755 290, 755 316, 732 318 C675 318, 600 314, 525 308 Z"
            fill="url(#suitRed)"
            stroke="#2B0407"
            strokeWidth="2.5"
          />

          {/* Black Webbing Lines on Glove */}
          <g stroke="#220305" strokeWidth="1.8" opacity="0.85">
            <path d="M405 245 L560 185 M410 275 L565 255 M415 305 L545 300" />
            <path d="M445 215 Q460 265 445 322 M495 190 Q510 250 495 318" />
            <path d="M510 140 Q535 150 555 130 M545 95 Q570 105 588 88" />
            <path d="M625 166 Q630 185 625 202 M690 163 Q695 182 690 198" />
          </g>

          {/* Metallic Wrist Web-Shooter */}
          <rect
            x="405"
            y="246"
            width="88"
            height="22"
            rx="6"
            fill="url(#metalShooter)"
            stroke="#1A1A1A"
            strokeWidth="1.5"
          />
          <circle cx="486" cy="257" r="4" fill="#FFF0DC" />

          {/* Realistic Multi-Strand Web Shooting Across Hero */}
          <g filter="url(#webGlow)">
            <path
              d="M492 257 C620 245, 760 272, 910 248 C1050 226, 1210 268, 1460 244"
              stroke="#FFF0DC"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M492 257 C640 270, 780 232, 940 262 C1090 288, 1240 230, 1460 256"
              stroke="#FFF0DC"
              strokeWidth="1.8"
              strokeOpacity="0.85"
            />
            <path
              d="M492 257 C590 228, 720 285, 870 238 C1030 190, 1180 285, 1460 232"
              stroke="#FFF0DC"
              strokeWidth="1.2"
              strokeOpacity="0.65"
            />
          </g>
        </svg>
      </div>
    </section>
  );
}
