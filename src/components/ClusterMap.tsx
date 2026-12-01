import { BHUBANESWAR_CLUSTERS, type ClusterFeeder, type ClusterId, type ScenarioId } from '../engine/feederModel';
import { CloudRain, Sun, Zap } from 'lucide-react';

interface ClusterMapProps {
  selectedCluster: ClusterId;
  onSelectCluster: (id: ClusterId) => void;
  scenario: ScenarioId;
  mitigationActive: boolean;
}

export function ClusterMap({
  selectedCluster,
  onSelectCluster,
  scenario,
  mitigationActive,
}: ClusterMapProps) {
  const isCloudy = scenario === 'monsoon-cloudburst' || scenario === 'cyclone-prep';

  return (
    <div className="rounded-2xl border border-[#FFF0DC]/20 bg-[#5E080E]/80 p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-display text-xl tracking-wide text-[#FFF0DC]">
            BHUBANESWAR 4-CLUSTER TOPOLOGY
          </h3>
          <p className="text-xs text-[#FFF0DC]/70">
            Click a feeder cluster to inspect 15-bus DistFlow &amp; hosting capacity
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-[#FFF0DC]/10 border border-[#FFF0DC]/25 text-[#FFF0DC]">
          {isCloudy ? <CloudRain className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          {isCloudy ? 'Cloud Advection Active' : 'Clear-Sky / High PV'}
        </span>
      </div>

      {/* Stylized Interactive Grid Map */}
      <div className="relative w-full h-64 rounded-xl bg-[#49050A] border border-[#FFF0DC]/15 overflow-hidden">
        {/* Grid lines */}
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'linear-gradient(to right, #FFF0DC 1px, transparent 1px), linear-gradient(to bottom, #FFF0DC 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />

        {/* Cloud shadow overlay during cloudburst/cyclone */}
        {isCloudy && (
          <div className="absolute top-4 right-8 w-44 h-28 rounded-full bg-[#FFF0DC]/10 blur-xl animate-pulse pointer-events-none" />
        )}

        {/* Feeder interconnection lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-35">
          <line x1="68%" y1="22%" x2="56%" y2="54%" stroke="#FFF0DC" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="56%" y1="54%" x2="24%" y2="68%" stroke="#FFF0DC" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="38%" y1="30%" x2="68%" y2="22%" stroke="#FFF0DC" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="38%" y1="30%" x2="56%" y2="54%" stroke="#FFF0DC" strokeWidth="1.5" strokeDasharray="4 4" />
        </svg>

        {BHUBANESWAR_CLUSTERS.map((c: ClusterFeeder) => {
          const isSelected = c.id === selectedCluster;
          const headroomKw = c.hostingCapacityKw - c.rooftopPvKw;
          return (
            <button
              key={c.id}
              onClick={() => onSelectCluster(c.id)}
              style={{ left: `${c.x}%`, top: `${c.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer transition-all ${
                isSelected ? 'scale-110 z-20' : 'hover:scale-105 z-10'
              }`}
            >
              <div
                className={`px-3 py-1.5 rounded-xl border text-left transition-all shadow-lg ${
                  isSelected
                    ? 'bg-[#FFF0DC] text-[#790B13] border-[#FFF0DC]'
                    : 'bg-[#790B13]/95 text-[#FFF0DC] border-[#FFF0DC]/40 hover:border-[#FFF0DC]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Zap className="w-3 h-3 shrink-0" />
                  <span className="text-xs font-bold whitespace-nowrap">{c.name}</span>
                </div>
                <div className="text-[10px] opacity-80 whitespace-nowrap">
                  {c.rooftopPvKw} kW PV • +{headroomKw} kW cap
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#FFF0DC]/75">
        <span>P2P Corridor: Saheed Nagar → Patia EV Hub</span>
        <span className="font-medium text-[#FFF0DC]">
          Status: {mitigationActive ? 'Volt-VAR + VPP Stabilized' : 'Unmitigated Monitoring'}
        </span>
      </div>
    </div>
  );
}
