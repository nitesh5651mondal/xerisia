import { type ClusterFeeder, type ScenarioId, SCENARIO_PRESETS } from './feederModel';
import type { PowerFlowResult } from './powerFlow';

export interface CopilotAlert {
  id: string;
  severity: 'critical' | 'warning' | 'optimal';
  title: string;
  action: string;
  executed: boolean;
}

export interface ForecastPoint {
  time: string;
  p10: number;
  p50: number;
  p90: number;
}

export function generateRampForecast(cluster: ClusterFeeder, scenario: ScenarioId): ForecastPoint[] {
  const preset = SCENARIO_PRESETS[scenario];
  const basePv = cluster.rooftopPvKw * preset.pvScale * preset.irradianceFactor;
  const steps = ['Now', '+5m', '+10m', '+15m', '+20m', '+25m', '+30m'];

  return steps.map((time, idx) => {
    const rampFactor = 1 + (preset.cloudRampPct / 100) * (idx / 6);
    const p50 = Math.max(120, Math.round(basePv * rampFactor));
    const spread = Math.round(p50 * (0.06 + idx * 0.035));
    return {
      time,
      p10: Math.max(80, p50 - spread),
      p50,
      p90: p50 + spread,
    };
  });
}

export function generateCopilotAlerts(
  cluster: ClusterFeeder,
  flow: PowerFlowResult,
  scenario: ScenarioId,
  mitigationActive: boolean
): CopilotAlert[] {
  const alerts: CopilotAlert[] = [];

  if (scenario === 'monsoon-cloudburst') {
    alerts.push({
      id: 'cloud-1',
      severity: mitigationActive ? 'optimal' : 'critical',
      title: `Cloudburst Ramp (-60%) approaching ${cluster.name}`,
      action: mitigationActive
        ? `BESS (${cluster.bessCapacityKwh} kWh) discharging & EV fast-chargers paused.`
        : 'Pre-charge community BESS to 85% and curtail non-essential EV loads.',
      executed: mitigationActive,
    });
  }

  if (flow.maxVoltagePu > 1.05) {
    alerts.push({
      id: 'volt-high',
      severity: 'critical',
      title: `Overvoltage (${flow.maxVoltagePu} p.u.) on ${cluster.name} Tail Bus`,
      action: 'Enable IEEE 1547 Volt-VAR absorption & trigger Green Surplus Tariff.',
      executed: false,
    });
  } else if (flow.minVoltagePu < 0.95) {
    alerts.push({
      id: 'volt-low',
      severity: 'warning',
      title: `Undervoltage (${flow.minVoltagePu} p.u.) during Cloud Transient`,
      action: 'Dispatch BESS reactive support & shed flexible HVAC loads.',
      executed: false,
    });
  } else {
    alerts.push({
      id: 'volt-ok',
      severity: 'optimal',
      title: `${cluster.name} Feeder Stabilized (${flow.minVoltagePu}–${flow.maxVoltagePu} p.u.)`,
      action: 'Autonomous Volt-VAR + VPP maintaining CEA/IEEE 1547 compliance.',
      executed: true,
    });
  }

  if (scenario === 'cyclone-prep') {
    alerts.push({
      id: 'cyclone-1',
      severity: 'warning',
      title: 'Odisha Cyclone Resilience Mode Active',
      action: 'Islandable microgrid armed: 14.5 hrs backup for hospitals & telecom.',
      executed: mitigationActive,
    });
  }

  return alerts;
}
