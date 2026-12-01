import { ArrowRight } from 'lucide-react';

interface NavbarProps {
  viewMode: 'utility' | 'prosumer';
  onToggleView: (mode: 'utility' | 'prosumer') => void;
  onJumpToTwin: () => void;
}

export function Navbar({ viewMode, onToggleView, onJumpToTwin }: NavbarProps) {
  return (
    <header className="w-full border-b border-[#FFF0DC]/15 bg-[#790B13]/95 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* 4-Dot Geometric Logo + Brand */}
        <a href="#top" className="flex items-center gap-3 group">
          <div className="grid grid-cols-2 gap-1">
            <span className="w-2 h-2 rounded-full bg-[#FFF0DC]" />
            <span className="w-2 h-2 rounded-full bg-[#FFF0DC]" />
            <span className="w-2 h-2 rounded-full bg-[#FFF0DC]" />
            <span className="w-2 h-2 rounded-full bg-[#FFF0DC]/60 group-hover:bg-[#FFF0DC] transition-colors" />
          </div>
          <span className="font-display text-2xl tracking-wider text-[#FFF0DC]">XERISIA</span>
        </a>

        {/* Minimal Editorial Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-medium tracking-[0.2em] uppercase text-[#FFF0DC]/80">
          <a href="#digital-twin" className="hover:text-[#FFF0DC] transition-colors">
            Digital Twin
          </a>
          <a href="#forecasting" className="hover:text-[#FFF0DC] transition-colors">
            Forecasting
          </a>
          <a href="#impact" className="hover:text-[#FFF0DC] transition-colors">
            Impact &amp; ROI
          </a>
          <button
            onClick={() => onToggleView(viewMode === 'utility' ? 'prosumer' : 'utility')}
            className="hover:text-[#FFF0DC] transition-colors uppercase cursor-pointer"
          >
            {viewMode === 'utility' ? 'Utility View' : 'Prosumer View'}
          </button>
        </nav>

        {/* Pill CTA */}
        <button
          onClick={onJumpToTwin}
          className="flex items-center gap-2 px-5 py-2 rounded-full border border-[#FFF0DC]/60 text-[#FFF0DC] text-xs font-medium tracking-wider hover:bg-[#FFF0DC] hover:text-[#790B13] transition-all cursor-pointer"
        >
          <span>Get Started</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
}
