import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { Dashboard } from './components/Dashboard';

export function App() {
  const [viewMode, setViewMode] = useState<'utility' | 'prosumer'>('utility');

  const scrollToTwin = () => {
    const el = document.getElementById('digital-twin');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#790B13] text-[#FFF0DC]">
      <Navbar viewMode={viewMode} onToggleView={setViewMode} onJumpToTwin={scrollToTwin} />
      <HeroSection onExplore={scrollToTwin} />
      <Dashboard viewMode={viewMode} />
      <footer className="border-t border-[#FFF0DC]/15 py-8 text-center text-xs text-[#FFF0DC]/60">
        Xerisia — Urban DERMS &amp; Grid Digital Twin • Ready for Vercel Deployment
      </footer>
    </div>
  );
}

export default App;
