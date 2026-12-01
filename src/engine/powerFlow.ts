import { type ClusterFeeder, type ScenarioId, SCENARIO_PRESETS } from './feederModel';

export interface BusVoltagePoint {
  bus: string;
  unmitigatedPu: number;
  mitigatedPu: number;
  limitHigh: number;
  limitLow: number;
}

export interface PowerFlowResult {
  buses: BusVoltagePoint[];
  grossLoadKw: number;
  btmSolarKw: number;
  netLoadKw: number;
  reversePowerKw: number;
  maxVoltagePu: number;
  minVoltagePu: number;
  transformerStressPct: number;
  vufPct: number; // 3-phase voltage unbalance factor
  healthScore: number; // 0-100
  inverterTripsPrevented: number;
}

export function solveDistFlow15Bus(
  cluster: ClusterFeeder,
  scenario: ScenarioId,
  mitigationActive: boolean,
  evFlexibilityPct: number,
  complianceMode: 'CEA-India' | 'IEEE-1547'
): PowerFlowResult {
  const preset = SCENARIO_PRESETS[scenario];
  const grossLoadKw = Math.round(cluster.baseLoadKw * preset.loadScale);
  const btmSolarKw = Math.round(cluster.rooftopPvKw * preset.pvScale * preset.irradianceFactor);
  const netLoadKw = grossLoadKw - btmSolarKw;
  const reversePowerKw = netLoadKw < 0 ? Math.abs(netLoadKw) : 0;

  // Linearized DistFlow voltage profile across 15 buses
  const rPerBus = 0.0028;
  const xPerBus = 0.0019;
  const netInjectionPu = (btmSolarKw - grossLoadKw) / 2500;

  const buses: BusVoltagePoint[] = [];
  let maxV = 0;
  let minV = 2;

  for (let i = 1; i <= 15; i++) {
    const distanceFactor = i / 15;
    const rawDelta = netInjectionPu * (rPerBus * 18 + xPerBus * 6) * distanceFactor * (1 + distanceFactor * 0.65);
    const unmitigatedPu = Number((1.0 + rawDelta).toFixed(4));

    // Mitigation: Volt-VAR + BESS + EV Smart Charging
    let mitigatedPu = unmitigatedPu;
    if (mitigationActive) {
      const deadband = complianceMode === 'CEA-India' ? 0.025 : 0.02;
      const deviation = unmitigatedPu - 1.0;
      if (Math.abs(deviation) > deadband) {
        const evDamping = 1 - (evFlexibilityPct / 100) * 0.25;
        const dampedDeviation = Math.sign(deviation) * (deadband + (Math.abs(deviation) - deadband) * 0.22 * evDamping);
        mitigatedPu = Number((1.0 + dampedDeviation).toFixed(4));
      }
    }

    const activeV = mitigationActive ? mitigatedPu : unmitigatedPu;
    if (activeV > maxV) maxV = activeV;
    if (activeV < minV) minV = activeV;

    buses.push({
      bus: `B${i}`,
      unmitigatedPu,
      mitigatedPu,
      limitHigh: 1.05,
      limitLow: 0.95,
    });
  }

  const rawStress = Math.min(118, Math.round((Math.max(grossLoadKw, btmSolarKw) / cluster.hostingCapacityKw) * 86));
  const transformerStressPct = mitigationActive ? Math.max(32, Math.round(rawStress * 0.72)) : rawStress;
  const vufPct = mitigationActive ? 1.1 : Number((1.8 + Math.abs(netInjectionPu) * 1.4).toFixed(1));

  const voltagePenalty = maxV > 1.05 ? (maxV - 1.05) * 420 : minV < 0.95 ? (0.95 - minV) * 420 : 0;
  const healthScore = Math.max(18, Math.min(99, Math.round(100 - voltagePenalty - Math.max(0, transformerStressPct - 75) * 0.8)));

  const inverterTripsPrevented = mitigationActive && maxV > 1.045 ? Math.round((cluster.households * 0.08) * (preset.pvScale)) : 0;

  return {
    buses,
    grossLoadKw,
    btmSolarKw,
    netLoadKw,
    reversePowerKw,
    maxVoltagePu: Number(maxV.toFixed(3)),
    minVoltagePu: Number(minV.toFixed(3)),
    transformerStressPct,
    vufPct,
    healthScore,
    inverterTripsPrevented,
  };
}
