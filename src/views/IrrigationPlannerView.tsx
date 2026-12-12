import React, { useMemo, useState } from 'react';
import { CloudRain, CloudSun, Droplets, Sun } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { agriMindApi } from '../services/apiClient';
import { calculateDemoIrrigation } from '../services/irrigationService';
import type { FarmAppState, IrrigationCalculationResult, IrrigationInput, IrrigationScheduleDay } from '../types';

interface IrrigationPlannerViewProps {
  state: FarmAppState;
  onToggleDayStatus: (id: string) => void;
  onLogCycle: (plotName: string, minutes: number) => void;
}

export const IrrigationPlannerView: React.FC<IrrigationPlannerViewProps> = ({
  state,
  onToggleDayStatus,
  onLogCycle,
}) => {
  const [calcInput, setCalcInput] = useState<IrrigationInput>({
    cropType: state.profile.currentCrop,
    farmAreaAcres: state.profile.totalAcres,
    soilType: state.profile.soilType,
    growthStage: 'Flowering / Reproductive',
    soilMoisturePercent: 60,
    location: state.profile.location.replace(', India', ''),
    recentRainfallMm: 22,
  });

  const [calcResult, setCalcResult] = useState<IrrigationCalculationResult>(() =>
    calculateDemoIrrigation({
      cropType: state.profile.currentCrop,
      farmAreaAcres: state.profile.totalAcres,
      soilType: state.profile.soilType,
      growthStage: 'Flowering / Reproductive',
      soilMoisturePercent: 60,
      location: state.profile.location.replace(', India', ''),
      recentRainfallMm: 22,
    }),
  );
  const [calculating, setCalculating] = useState(false);

  const [plotName, setPlotName] = useState('Field A1 & B1');
  const [minutes, setMinutes] = useState(45);

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCalculating(true);
    try {
      const res = await agriMindApi.calculateIrrigation(calcInput);
      setCalcResult(res);
    } finally {
      setCalculating(false);
    }
  };

  const chartData = useMemo(
    () =>
      calcResult.dailyBreakdown.map((d) => ({
        day: d.day,
        Baseline: Math.round(d.baselineLiters / 1000),
        Recommended: Math.round(d.recommendedLiters / 1000),
      })),
    [calcResult],
  );

  const statusBadgeClass = (status: IrrigationScheduleDay['status']) => {
    if (status === 'Completed') return 'bg-success-container text-on-success-container';
    if (status === 'Paused (Rain)') return 'bg-warning-container text-on-warning-container';
    return 'bg-primary-container text-on-primary-container';
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-[24px] leading-8 font-semibold text-on-surface">
              Irrigation Planner
            </h1>
            <span className="px-2.5 py-0.5 rounded bg-warning-container text-on-warning-container text-[11px] font-medium">
              Estimated Water Plan
            </span>
          </div>
          <p className="text-[14px] text-on-surface-variant mt-0.5">
            Calculate crop water demand using soil type, growth stage, moisture, and recent rainfall — ready for FastAPI integration.
          </p>
        </div>
      </section>

      {/* Calculator + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCalculate}
          className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-3.5"
        >
          <h2 className="font-headline text-[18px] font-semibold text-on-surface">
            Irrigation Calculator
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ic-crop">
                Crop Type
              </label>
              <select
                id="ic-crop"
                value={calcInput.cropType}
                onChange={(e) => setCalcInput((p) => ({ ...p, cropType: e.target.value }))}
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[13px]"
              >
                <option>Bt Cotton</option>
                <option>Wheat</option>
                <option>Groundnut</option>
                <option>Pearl Millet (Bajra)</option>
                <option>Green Gram (Moong)</option>
                <option>Sugarcane</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ic-area">
                Farm Area (Acres)
              </label>
              <input
                id="ic-area"
                type="number"
                step="0.5"
                min="0.5"
                value={calcInput.farmAreaAcres}
                onChange={(e) =>
                  setCalcInput((p) => ({ ...p, farmAreaAcres: Math.max(0.5, Number(e.target.value)) }))
                }
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ic-soil">
                Soil Type
              </label>
              <select
                id="ic-soil"
                value={calcInput.soilType}
                onChange={(e) => setCalcInput((p) => ({ ...p, soilType: e.target.value }))}
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[13px]"
              >
                <option>Black alluvial soil</option>
                <option>Clay loam</option>
                <option>Sandy loam</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ic-stage">
                Growth Stage
              </label>
              <select
                id="ic-stage"
                value={calcInput.growthStage}
                onChange={(e) =>
                  setCalcInput((p) => ({
                    ...p,
                    growthStage: e.target.value as IrrigationInput['growthStage'],
                  }))
                }
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[13px]"
              >
                <option>Initial / Seedling</option>
                <option>Vegetative</option>
                <option>Flowering / Reproductive</option>
                <option>Maturity</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ic-moist">
                Soil Moisture (%)
              </label>
              <input
                id="ic-moist"
                type="number"
                min="0"
                max="100"
                placeholder="Optional"
                value={calcInput.soilMoisturePercent ?? ''}
                onChange={(e) =>
                  setCalcInput((p) => ({
                    ...p,
                    soilMoisturePercent: e.target.value === '' ? undefined : Number(e.target.value),
                  }))
                }
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[13px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ic-rain">
                Recent Rain (mm)
              </label>
              <input
                id="ic-rain"
                type="number"
                min="0"
                value={calcInput.recentRainfallMm}
                onChange={(e) =>
                  setCalcInput((p) => ({ ...p, recentRainfallMm: Math.max(0, Number(e.target.value)) }))
                }
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[13px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ic-loc">
                Location
              </label>
              <input
                id="ic-loc"
                type="text"
                value={calcInput.location}
                onChange={(e) => setCalcInput((p) => ({ ...p, location: e.target.value }))}
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[13px]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={calculating}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary text-[14px] font-medium hover:bg-primary/90 disabled:opacity-60 transition-colors"
          >
            <Droplets className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{calculating ? 'Calculating...' : 'Calculate Water Plan'}</span>
          </button>

          <p className="text-[11px] text-on-surface-variant leading-4">
            {calcResult.assumptionsNote}
          </p>
        </form>

        {/* Outputs & Recharts BarChart */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-4 shadow-sm">
              <span className="text-[12px] text-on-surface-variant block">
                Est. Water Requirement
              </span>
              <p className="font-headline text-[22px] font-semibold text-on-surface tabular-nums mt-0.5">
                {calcResult.dailyWaterMm} mm/day
              </p>
              <span className="text-[12px] text-on-surface-variant tabular-nums">
                ~{calcResult.dailyLiters.toLocaleString('en-IN')} L/day
              </span>
            </article>

            <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-4 shadow-sm">
              <span className="text-[12px] text-on-surface-variant block">
                Suggested Frequency
              </span>
              <p className="font-headline text-[15px] font-semibold text-primary mt-1">
                {calcResult.suggestedFrequency}
              </p>
            </article>

            <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-4 shadow-sm">
              <span className="text-[12px] text-on-surface-variant block">
                Est. Duration / Cycle
              </span>
              <p className="font-headline text-[22px] font-semibold text-on-surface tabular-nums mt-0.5">
                {calcResult.durationMinutesPerCycle} mins
              </p>
              <span className="text-[12px] text-success tabular-nums">
                Saves ~{calcResult.rainOffsetLiters.toLocaleString('en-IN')} L/wk via rain
              </span>
            </article>
          </div>

          <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-3">
            <div>
              <h3 className="font-headline text-[16px] font-semibold text-on-surface">
                7-Day Water Usage Chart (Thousand Liters / Day)
              </h3>
              <p className="text-[12px] text-on-surface-variant">
                Comparing unadjusted crop baseline vs rain-adjusted recommended irrigation
              </p>
            </div>
            <div className="w-full h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#DCE5DA" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: '#404941', fontSize: 12 }} tickLine={false} />
                  <YAxis tick={{ fill: '#404941', fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip
                    formatter={(value) => [`${Number(value)}k L`, '']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#C0C9BE',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="Baseline" name="Baseline (kL)" fill="#C0C9BE" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Recommended" name="Rain-Adjusted (kL)" fill="#14532D" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>
        </div>
      </div>

      {/* Weather Strip + Schedule Table + Cycle Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <article className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-[18px] font-semibold text-on-surface">
              7-Day Drip Schedule
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              Click any status pill to cycle between Scheduled, Completed, and Paused (Rain)
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-outline-variant/60 text-on-surface-variant text-[12px]">
                  <th className="py-2.5 pr-4 font-medium">Day</th>
                  <th className="py-2.5 pr-4 font-medium">Zone</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Duration</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Est. Volume</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Forecast Rain</th>
                  <th className="py-2.5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {state.irrigationSchedule.map((row) => (
                  <tr key={row.id} className="hover:bg-surface-container-low/50">
                    <td className="py-3 pr-4 font-semibold text-on-surface whitespace-nowrap">
                      {row.day}
                    </td>
                    <td className="py-3 pr-4 text-on-surface-variant">{row.plotName}</td>
                    <td className="py-3 pr-4 text-right tabular-nums">
                      {row.status === 'Paused (Rain)' ? '0 min' : `${row.plannedMinutes} min`}
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums">
                      {row.status === 'Paused (Rain)'
                        ? '0 L'
                        : `${row.waterLiters.toLocaleString('en-IN')} L`}
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums text-on-surface-variant">
                      {row.rainExpectedMm > 0 ? `${row.rainExpectedMm} mm` : '—'}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onToggleDayStatus(row.id)}
                        className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap ${statusBadgeClass(
                          row.status,
                        )}`}
                      >
                        {row.status}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <div className="lg:col-span-4 flex flex-col gap-4">
          <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-3">
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Local Weather Window (Sample)
            </h2>
            <div className="divide-y divide-outline-variant/40 text-[13px]">
              {state.weather.map((w) => {
                const Icon =
                  w.icon === 'rainy' ? CloudRain : w.icon === 'partly_cloudy_day' ? CloudSun : Sun;
                return (
                  <div key={w.day} className="py-2 flex items-center justify-between gap-2">
                    <span className="font-medium text-on-surface w-12">{w.day}</span>
                    <span className="inline-flex items-center gap-1.5 text-on-surface-variant flex-1">
                      <Icon className="w-4 h-4 text-primary" aria-hidden="true" />
                      <span>{w.condition}</span>
                    </span>
                    <span className="tabular-nums text-on-surface">
                      {w.highC}°/{w.lowC}°C
                    </span>
                  </div>
                );
              })}
            </div>
          </article>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (minutes > 0) onLogCycle(plotName, minutes);
            }}
            className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-3"
          >
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Log Manual Drip Cycle
            </h2>
            <select
              aria-label="Select zone"
              value={plotName}
              onChange={(e) => setPlotName(e.target.value)}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px]"
            >
              <option>Field A1 &amp; B1</option>
              <option>Field A1 · North Cotton Block</option>
              <option>Field B1 · Canal Side Cotton</option>
              <option>Field C1 · West Groundnut Block</option>
            </select>
            <div className="flex gap-2">
              <input
                type="number"
                min="5"
                max="240"
                aria-label="Run minutes"
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                className="w-24 rounded border border-outline-variant bg-surface px-3 py-2 text-[13px] tabular-nums"
              />
              <button
                type="submit"
                className="flex-1 px-4 py-2 rounded bg-primary text-on-primary text-[13px] font-medium hover:bg-primary/90"
              >
                Log Cycle
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
