import { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import {
  ShieldCheck,
  AlertTriangle,
  Zap,
  CloudSun,
  CheckCircle2,
  BatteryCharging,
  Leaf,
  IndianRupee,
  Gauge,
} from 'lucide-react';
import { BHUBANESWAR_CLUSTERS, type ClusterId, type ScenarioId, SCENARIO_PRESETS } from '../engine/feederModel';
import { solveDistFlow15Bus } from '../engine/powerFlow';
import { generateCopilotAlerts, generateRampForecast } from '../engine/controller';
import { ClusterMap } from './ClusterMap';

interface WeatherState {
  source: string;
  fallback: boolean;
  irradianceWm2: number;
  cloudCoverPct: number;
  temperatureC: number;
}

interface DashboardProps {
  viewMode: 'utility' | 'prosumer';
}

export function Dashboard({ viewMode }: DashboardProps) {
  const [selectedClusterId, setSelectedClusterId] = useState<ClusterId>('patia');
  const [scenario, setScenario] = useState<ScenarioId>('summer-noon');
  const [mitigationActive, setMitigationActive] = useState<boolean>(true);
  const [evFlexibilityPct, setEvFlexibilityPct] = useState<number>(65);
  const [complianceMode, setComplianceMode] = useState<'CEA-India' | 'IEEE-1547'>('CEA-India');
  const [weather, setWeather] = useState<WeatherState>({
    source: 'open-meteo-live',
    fallback: false,
    irradianceWm2: 795,
    cloudCoverPct: 16,
    temperatureC: 34.4,
  });

  useEffect(() => {
    fetch('/api/weather')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (data && typeof data.irradianceWm2 === 'number') {
          setWeather(data);
        }
      })
      .catch(() => {
        setWeather((prev) => ({ ...prev, source: 'clear-sky-persistence-fallback', fallback: true }));
      });
  }, []);

  const cluster = useMemo(
    () => BHUBANESWAR_CLUSTERS.find((c) => c.id === selectedClusterId) ?? BHUBANESWAR_CLUSTERS[0],
    [selectedClusterId]
  );

  const flow = useMemo(
    () => solveDistFlow15Bus(cluster, scenario, mitigationActive, evFlexibilityPct, complianceMode),
    [cluster, scenario, mitigationActive, evFlexibilityPct, complianceMode]
  );

  const forecast = useMemo(() => generateRampForecast(cluster, scenario), [cluster, scenario]);
  const alerts = useMemo(
    () => generateCopilotAlerts(cluster, flow, scenario, mitigationActive),
    [cluster, flow, scenario, mitigationActive]
  );

  const avoidedCapexLakhs = mitigationActive ? 22.5 : 0;
  const curtailmentSavedMwh = mitigationActive ? 18.4 : 0;
  const co2OffsetTonnes = mitigationActive ? 15.1 : 0;

  return (
    <main id="digital-twin" className="max-w-7xl mx-auto px-6 py-12 space-y-10">
      {/* Top Control & Stress-Simulator Bar */}
      <section className="rounded-2xl border border-[#FFF0DC]/20 bg-[#5E080E]/85 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-[0.25em] text-[#FFF0DC]/65">
              {viewMode === 'utility' ? 'DISCOM Operator Console (TPCODL)' : 'Bhubaneswar Prosumer View'}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl text-[#FFF0DC] tracking-wide">
              LIVE FEEDER DIGITAL TWIN — {cluster.name.toUpperCase()}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Live Weather / Fallback Pill */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#49050A] border border-[#FFF0DC]/20 text-xs">
              <CloudSun className="w-3.5 h-3.5 text-[#FFF0DC]" />
              <span>
                {weather.irradianceWm2} W/m² • {weather.cloudCoverPct}% Cloud
              </span>
              {weather.fallback && (
                <span className="px-2 py-0.5 rounded-full bg-[#FFF0DC]/20 text-[10px] font-semibold">
                  Fallback Active
                </span>
              )}
            </div>

            {/* CEA / IEEE 1547 Compliance Selector */}
            <select
              value={complianceMode}
              onChange={(e) => setComplianceMode(e.target.value as 'CEA-India' | 'IEEE-1547')}
              className="px-3 py-1.5 rounded-full bg-[#49050A] border border-[#FFF0DC]/30 text-xs text-[#FFF0DC] focus:outline-none cursor-pointer"
            >
              <option value="CEA-India">CEA India Grid Code</option>
              <option value="IEEE-1547">IEEE 1547-2018</option>
            </select>

            {/* 1-Click Mitigation Toggle */}
            <button
              onClick={() => setMitigationActive(!mitigationActive)}
              className={`px-5 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-all cursor-pointer flex items-center gap-2 ${
                mitigationActive
                  ? 'bg-[#FFF0DC] text-[#790B13] shadow-md'
                  : 'bg-[#49050A] text-[#FFF0DC] border border-[#FFF0DC]/40'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              {mitigationActive ? 'Autonomous Mitigation: ON' : 'Enable Mitigation'}
            </button>
          </div>
        </div>

        {/* What-If Stress Simulator Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#FFF0DC]/10">
          <span className="text-xs text-[#FFF0DC]/70 mr-2">What-If Stress Simulator:</span>
          {(Object.keys(SCENARIO_PRESETS) as ScenarioId[]).map((id) => (
            <button
              key={id}
              onClick={() => setScenario(id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                scenario === id
                  ? 'bg-[#FFF0DC] text-[#790B13] font-semibold'
                  : 'bg-[#790B13]/60 text-[#FFF0DC]/80 border border-[#FFF0DC]/20 hover:border-[#FFF0DC]/50'
              }`}
            >
              {SCENARIO_PRESETS[id].label}
            </button>
          ))}
        </div>
      </section>

      {/* Primary KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#FFF0DC]/20 bg-[#5E080E]/75 p-4">
          <p className="text-xs text-[#FFF0DC]/70 uppercase tracking-wider">BTM Rooftop Solar</p>
          <p className="font-display text-3xl text-[#FFF0DC] mt-1">{flow.btmSolarKw} kW</p>
          <p className="text-xs text-[#FFF0DC]/65 mt-1">Gross Load: {flow.grossLoadKw} kW</p>
        </div>

        <div className="rounded-2xl border border-[#FFF0DC]/20 bg-[#5E080E]/75 p-4">
          <p className="text-xs text-[#FFF0DC]/70 uppercase tracking-wider">Peak Feeder Voltage</p>
          <p
            className={`font-display text-3xl mt-1 ${
              flow.maxVoltagePu > 1.05 || flow.minVoltagePu < 0.95 ? 'text-amber-300' : 'text-[#FFF0DC]'
            }`}
          >
            {flow.maxVoltagePu} p.u.
          </p>
          <p className="text-xs text-[#FFF0DC]/65 mt-1">Safe Band: 0.95 – 1.05 p.u.</p>
        </div>

        <div className="rounded-2xl border border-[#FFF0DC]/20 bg-[#5E080E]/75 p-4">
          <p className="text-xs text-[#FFF0DC]/70 uppercase tracking-wider">Transformer Stress</p>
          <p className="font-display text-3xl text-[#FFF0DC] mt-1">{flow.transformerStressPct}%</p>
          <p className="text-xs text-[#FFF0DC]/65 mt-1">3-Phase VUF: {flow.vufPct}%</p>
        </div>

        <div className="rounded-2xl border border-[#FFF0DC]/20 bg-[#5E080E]/75 p-4">
          <p className="text-xs text-[#FFF0DC]/70 uppercase tracking-wider">Feeder Health Score</p>
          <p className="font-display text-3xl text-[#FFF0DC] mt-1">{flow.healthScore}/100</p>
          <p className="text-xs text-[#FFF0DC]/65 mt-1">
            {flow.reversePowerKw > 0 ? `Reverse Flow: ${flow.reversePowerKw} kW` : 'Forward Flow Normal'}
          </p>
        </div>
      </section>

      {/* Map + 15-Bus Voltage Profile */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <ClusterMap
            selectedCluster={selectedClusterId}
            onSelectCluster={setSelectedClusterId}
            scenario={scenario}
            mitigationActive={mitigationActive}
          />
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#FFF0DC]/20 bg-[#5E080E]/80 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-xl tracking-wide text-[#FFF0DC]">
                15-BUS DISTFLOW VOLTAGE PROFILE (P.U.)
              </h3>
              <p className="text-xs text-[#FFF0DC]/70">
                Real-time comparison: Unmitigated vs. Xerisia Volt-VAR + BESS
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-[#FFF0DC]/45 inline-block" /> Unmitigated
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-[#FFF0DC] inline-block" /> Xerisia Active
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={flow.buses} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="#FFF0DC" strokeOpacity={0.1} strokeDasharray="3 3" />
                <XAxis dataKey="bus" stroke="#FFF0DC" tick={{ fill: '#FFF0DC', fontSize: 11 }} />
                <YAxis domain={[0.92, 1.09]} stroke="#FFF0DC" tick={{ fill: '#FFF0DC', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#49050A',
                    borderColor: 'rgba(255,240,220,0.3)',
                    color: '#FFF0DC',
                    borderRadius: '12px',
                  }}
                />
                <ReferenceLine y={1.05} stroke="#FBBF24" strokeDasharray="4 4" />
                <ReferenceLine y={0.95} stroke="#FBBF24" strokeDasharray="4 4" />
                <Line
                  type="monotone"
                  dataKey="unmitigatedPu"
                  name="Unmitigated (p.u.)"
                  stroke="#FFF0DC"
                  strokeOpacity={0.4}
                  strokeDasharray="5 5"
                  dot={false}
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="mitigatedPu"
                  name="Xerisia Controlled (p.u.)"
                  stroke="#FFF0DC"
                  dot={{ r: 3, fill: '#FFF0DC' }}
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* EV Smart Charging Flexibility Slider */}
          <div className="mt-4 pt-3 border-t border-[#FFF0DC]/15 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#FFF0DC]/80">
              <BatteryCharging className="w-4 h-4" />
              <span>EV Hub Flexibility ({cluster.evHubKw} kW):</span>
              <strong className="text-[#FFF0DC]">{evFlexibilityPct}%</strong>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={evFlexibilityPct}
              onChange={(e) => setEvFlexibilityPct(Number(e.target.value))}
              className="w-48 accent-[#FFF0DC] cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* Forecasting + AI Grid Copilot */}
      <section id="forecasting" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-[#FFF0DC]/20 bg-[#5E080E]/80 p-5">
          <div className="mb-4">
            <h3 className="font-display text-xl tracking-wide text-[#FFF0DC]">
              PROBABILISTIC CLOUD-RAMP FORECAST (P10 / P50 / P90)
            </h3>
            <p className="text-xs text-[#FFF0DC]/70">
              5–30 minute solar generation cone for {cluster.name}
            </p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecast} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid stroke="#FFF0DC" strokeOpacity={0.1} strokeDasharray="3 3" />
                <XAxis dataKey="time" stroke="#FFF0DC" tick={{ fill: '#FFF0DC', fontSize: 11 }} />
                <YAxis stroke="#FFF0DC" tick={{ fill: '#FFF0DC', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#49050A',
                    borderColor: 'rgba(255,240,220,0.3)',
                    color: '#FFF0DC',
                    borderRadius: '12px',
                  }}
                />
                <Area type="monotone" dataKey="p90" name="P90 (kW)" stroke="#FFF0DC" fill="#FFF0DC" fillOpacity={0.12} />
                <Area type="monotone" dataKey="p50" name="P50 Expected (kW)" stroke="#FFF0DC" fill="#FFF0DC" fillOpacity={0.25} strokeWidth={2.5} />
                <Area type="monotone" dataKey="p10" name="P10 (kW)" stroke="#FFF0DC" fill="#790B13" fillOpacity={0.4} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#FFF0DC]/20 bg-[#5E080E]/80 p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-xl tracking-wide text-[#FFF0DC] mb-1">
              XERISIA AI GRID COPILOT
            </h3>
            <p className="text-xs text-[#FFF0DC]/70 mb-4">
              Plain-English operator actions &amp; Dynamic Surplus Tariff
            </p>

            <div className="space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-3.5 rounded-xl bg-[#49050A]/90 border border-[#FFF0DC]/20 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {alert.severity === 'optimal' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
                      )}
                      <span className="text-xs font-semibold text-[#FFF0DC]">{alert.title}</span>
                    </div>
                  </div>
                  <p className="text-xs text-[#FFF0DC]/75 pl-6">{alert.action}</p>
                  {!alert.executed && (
                    <div className="pl-6 pt-1">
                      <button
                        onClick={() => setMitigationActive(true)}
                        className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[#FFF0DC] text-[#790B13] hover:bg-[#FFF0DC]/90 cursor-pointer"
                      >
                        1-Click Execute
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#FFF0DC]/15 flex items-center justify-between text-xs">
            <span className="text-[#FFF0DC]/70">Green Surplus Tariff:</span>
            <span className="font-semibold text-[#FFF0DC] flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              {mitigationActive && flow.reversePowerKw > 0 ? 'Active (₹3.20/kWh)' : 'Standard (₹5.40/kWh)'}
            </span>
          </div>
        </div>
      </section>

      {/* Executive ROI & Carbon Ledger */}
      <section id="impact" className="rounded-2xl border border-[#FFF0DC]/20 bg-[#5E080E]/85 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="font-display text-2xl tracking-wide text-[#FFF0DC]">
              UTILITY ROI &amp; CARBON LEDGER
            </h3>
            <p className="text-xs text-[#FFF0DC]/70">
              Quantified economic &amp; citizen impact across {cluster.households.toLocaleString()} households in {cluster.name}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-[#49050A] border border-[#FFF0DC]/15">
            <div className="flex items-center gap-2 text-xs text-[#FFF0DC]/70">
              <IndianRupee className="w-4 h-4" /> Avoided Transformer Capex
            </div>
            <p className="font-display text-3xl text-[#FFF0DC] mt-2">₹{avoidedCapexLakhs} Lakhs</p>
            <p className="text-[11px] text-[#FFF0DC]/60 mt-1">Deferred feeder upgrade</p>
          </div>

          <div className="p-4 rounded-xl bg-[#49050A] border border-[#FFF0DC]/15">
            <div className="flex items-center gap-2 text-xs text-[#FFF0DC]/70">
              <Zap className="w-4 h-4" /> Curtailment Prevented
            </div>
            <p className="font-display text-3xl text-[#FFF0DC] mt-2">{curtailmentSavedMwh} MWh</p>
            <p className="text-[11px] text-[#FFF0DC]/60 mt-1">+22% clean solar absorbed</p>
          </div>

          <div className="p-4 rounded-xl bg-[#49050A] border border-[#FFF0DC]/15">
            <div className="flex items-center gap-2 text-xs text-[#FFF0DC]/70">
              <Leaf className="w-4 h-4" /> CO₂ Emissions Offset
            </div>
            <p className="font-display text-3xl text-[#FFF0DC] mt-2">{co2OffsetTonnes} Tonnes</p>
            <p className="text-[11px] text-[#FFF0DC]/60 mt-1">Monthly cluster impact</p>
          </div>

          <div className="p-4 rounded-xl bg-[#49050A] border border-[#FFF0DC]/15">
            <div className="flex items-center gap-2 text-xs text-[#FFF0DC]/70">
              <Gauge className="w-4 h-4" /> Inverter Trips Prevented
            </div>
            <p className="font-display text-3xl text-[#FFF0DC] mt-2">{flow.inverterTripsPrevented}</p>
            <p className="text-[11px] text-[#FFF0DC]/60 mt-1">Rooftop homes kept online</p>
          </div>
        </div>
      </section>
    </main>
  );
}
