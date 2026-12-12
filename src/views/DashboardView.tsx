import React from 'react';
import {
  AlertTriangle,
  BrainCircuit,
  CloudSun,
  Droplets,
  IndianRupee,
  Landmark,
  MapPin,
  ScanLine,
  ShieldCheck,
  Sprout,
  Store,
  Sun,
  CloudRain,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { calculateDemoFinance } from '../services/financeService';
import type { FarmAppState, NavRoute } from '../types';
import type { UiStrings } from '../i18n/translations';

interface DashboardViewProps {
  state: FarmAppState;
  strings: UiStrings;
  onNavigate: (route: NavRoute) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  strings,
  onNavigate,
}) => {
  const financeSummary = calculateDemoFinance(state.financeCalculator);
  const totalExpenses = financeSummary.totalCost;

  const areaDisplay =
    state.profile.areaUnit === 'Hectares'
      ? `${(state.profile.totalAcres * 0.4047).toFixed(2)} Ha`
      : `${state.profile.totalAcres.toFixed(1)} Acres`;

  const expectedYieldQuintals = Math.round(state.profile.totalAcres * 8.0 * 10) / 10;
  const yieldDisplay =
    state.profile.yieldUnit === 'Tonnes'
      ? `${(expectedYieldQuintals / 10).toFixed(2)} Tonnes`
      : `${expectedYieldQuintals.toFixed(1)} Quintals`;

  const latestHealth =
    state.healthTrend[state.healthTrend.length - 1]?.score ?? 88;
  const waterLitersPerDay = Math.round(state.profile.totalAcres * 4200);

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome & Location Header */}
      <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-[24px] leading-8 font-semibold tracking-tight text-on-surface text-balance">
              {strings.greeting}
            </h1>
            <span
              role="status"
              className="inline-flex items-center px-2.5 py-0.5 rounded bg-warning-container text-on-warning-container text-[11px] font-medium whitespace-nowrap"
            >
              {strings.demoDataLabel}
            </span>
          </div>
          <p className="text-[14px] leading-5 text-on-surface-variant">
            {state.profile.farmName} · {state.profile.location} · {state.profile.season}
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('crop-advisor')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary text-[14px] font-medium shadow-sm hover:bg-primary/90 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <BrainCircuit className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{strings.quickActions.cropAdvisor}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('crop-health')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-surface-container-lowest text-primary border border-outline-variant text-[14px] font-medium hover:bg-surface-container-low transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <ScanLine className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{strings.quickActions.diseaseDetection}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('irrigation')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-surface-container-lowest text-primary border border-outline-variant text-[14px] font-medium hover:bg-surface-container-low transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <Droplets className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{strings.quickActions.irrigationPlanner}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('my-farm')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-surface-container-lowest text-primary border border-outline-variant text-[14px] font-medium hover:bg-surface-container-low transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <MapPin className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Farm Map</span>
          </button>
        </div>
      </section>

      {/* Primary KPI Grid (6 Key Metrics) */}
      <section
        aria-label="Farm key metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch"
      >
        <article
          onClick={() => onNavigate('my-farm')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('my-farm');
            }
          }}
          className="h-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm hover:border-primary/40 transition-colors cursor-pointer flex flex-col justify-between gap-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-on-surface-variant">
                {strings.kpis.totalFarmArea}
              </span>
              <p className="font-headline text-[24px] leading-8 font-semibold text-on-surface tabular-nums">
                {areaDisplay}
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-on-primary-container shrink-0">
              <Landmark className="w-5 h-5" aria-hidden="true" />
            </span>
          </div>
          <p className="text-[12px] text-on-surface-variant">
            {state.profile.soilType} · pH {state.soil.ph.toFixed(1)} · {state.profile.irrigationMethod}
          </p>
        </article>

        <article
          onClick={() => onNavigate('my-farm')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('my-farm');
            }
          }}
          className="h-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm hover:border-primary/40 transition-colors cursor-pointer flex flex-col justify-between gap-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-on-surface-variant">
                {strings.kpis.currentCrop}
              </span>
              <p className="font-headline text-[24px] leading-8 font-semibold text-on-surface">
                {state.profile.currentCrop}
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-on-primary-container shrink-0">
              <Sprout className="w-5 h-5" aria-hidden="true" />
            </span>
          </div>
          <p className="text-[12px] text-on-surface-variant">
            {state.profile.cropStage} · Day {state.profile.cycleDay} of {state.profile.cycleTotalDays}-day cycle
          </p>
        </article>

        <article
          onClick={() => onNavigate('crop-health')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('crop-health');
            }
          }}
          className="h-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm hover:border-primary/40 transition-colors cursor-pointer flex flex-col justify-between gap-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-on-surface-variant">
                {strings.kpis.cropHealth}
              </span>
              <div className="flex items-center gap-2">
                <p className="font-headline text-[24px] leading-8 font-semibold text-on-surface tabular-nums">
                  {latestHealth} / 100
                </p>
                <span className="px-2 py-0.5 rounded bg-success-container text-on-success-container text-[11px] font-medium">
                  {latestHealth >= 80 ? 'Good' : latestHealth >= 65 ? 'Watch' : 'Attention'}
                </span>
              </div>
            </div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-success-container text-on-success-container shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </span>
          </div>
          <p className="text-[12px] text-on-surface-variant">
            Based on last {Math.max(3, state.screenings.length)} sample screenings
          </p>
        </article>

        <article
          onClick={() => onNavigate('irrigation')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('irrigation');
            }
          }}
          className="h-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm hover:border-primary/40 transition-colors cursor-pointer flex flex-col justify-between gap-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-on-surface-variant">
                {strings.kpis.waterReq}
              </span>
              <p className="font-headline text-[24px] leading-8 font-semibold text-on-surface tabular-nums">
                4.2 mm / day
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-on-primary-container shrink-0">
              <Droplets className="w-5 h-5" aria-hidden="true" />
            </span>
          </div>
          <p className="text-[12px] text-on-surface-variant tabular-nums">
            Estimate: ~{waterLitersPerDay.toLocaleString('en-IN')} L/day for {areaDisplay}
          </p>
        </article>

        <article
          onClick={() => onNavigate('finance')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('finance');
            }
          }}
          className="h-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm hover:border-primary/40 transition-colors cursor-pointer flex flex-col justify-between gap-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-on-surface-variant">
                {strings.kpis.cultivationCost}
              </span>
              <p className="font-headline text-[24px] leading-8 font-semibold text-on-surface tabular-nums">
                ₹{totalExpenses.toLocaleString('en-IN')}
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-accent-container text-on-accent-container shrink-0">
              <IndianRupee className="w-5 h-5" aria-hidden="true" />
            </span>
          </div>
          <p className="text-[12px] text-on-surface-variant">
            Estimated budget across seeds, labour &amp; inputs
          </p>
        </article>

        <article
          onClick={() => onNavigate('market')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('market');
            }
          }}
          className="h-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm hover:border-primary/40 transition-colors cursor-pointer flex flex-col justify-between gap-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-on-surface-variant">
                {strings.kpis.expectedYield}
              </span>
              <p className="font-headline text-[24px] leading-8 font-semibold text-on-surface tabular-nums">
                {yieldDisplay}
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-on-primary-container shrink-0">
              <TrendingUp className="w-5 h-5" aria-hidden="true" />
            </span>
          </div>
          <p className="text-[12px] text-on-surface-variant">
            ~8.0 Quintals/acre · Subject to weather
          </p>
        </article>
      </section>

      {/* Charts & Weather Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Recharts Crop Health Overview Chart */}
        <article className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-[18px] leading-6 font-semibold text-on-surface">
                {strings.sections.healthOverview}
              </h2>
              <p className="text-[12px] text-on-surface-variant mt-0.5">
                Illustrative health score based on sample leaf screenings &amp; growth stage milestones
              </p>
            </div>
            <span className="px-2.5 py-1 rounded bg-success-container text-on-success-container text-[11px] font-medium tabular-nums">
              +6% vs last month
            </span>
          </div>

          <div className="w-full h-56 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={state.healthTrend}
                margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="rechartsHealthFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="#DCE5DA" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#404941', fontSize: 12 }}
                  axisLine={{ stroke: '#C0C9BE' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[55, 100]}
                  ticks={[55, 70, 85, 100]}
                  tick={{ fill: '#404941', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#C0C9BE',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Health Score"
                  stroke="#14532D"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#rechartsHealthFill)"
                  dot={{ r: 4, fill: '#FFFFFF', stroke: '#14532D', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#22C55E', stroke: '#14532D', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Weekly Weather Forecast */}
        <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-[18px] leading-6 font-semibold text-on-surface">
                {strings.sections.weeklyWeather}
              </h2>
              <p className="text-[12px] text-on-surface-variant mt-0.5">
                {state.profile.location.replace(', India', '')} · Sample Forecast
              </p>
            </div>
            <CloudSun className="w-6 h-6 text-accent" aria-hidden="true" />
          </div>

          <div className="flex flex-col divide-y divide-outline-variant/40">
            {state.weather.map((day) => {
              const Icon =
                day.icon === 'rainy'
                  ? CloudRain
                  : day.icon === 'partly_cloudy_day'
                    ? CloudSun
                    : Sun;
              return (
                <div key={day.day} className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold text-on-surface w-14 shrink-0">
                    {day.day}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[12px] text-on-surface-variant flex-1">
                    <Icon
                      className={`w-4 h-4 ${day.icon === 'rainy' ? 'text-primary' : 'text-accent'}`}
                      aria-hidden="true"
                    />
                    <span>{day.condition}</span>
                  </span>
                  <span className="text-[14px] text-on-surface tabular-nums shrink-0">
                    {day.highC}° / {day.lowC}°C
                  </span>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      {/* Bottom Row: AI Recommendations, Alerts & Farm Activity Timeline */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[18px] leading-6 font-semibold text-on-surface">
              {strings.sections.recentAiRecs}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('ai-manager')}
              className="text-[12px] font-medium text-primary hover:underline whitespace-nowrap shrink-0"
            >
              {strings.sections.askAi}
            </button>
          </div>
          <div className="flex flex-col gap-3">
            {state.recommendations.map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => onNavigate(rec.targetRoute)}
                className="p-3.5 rounded bg-surface-container-low border border-outline-variant/40 hover:border-primary/40 transition-colors text-left flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-[14px] font-semibold text-primary">{rec.title}</span>
                  <span className="text-[11px] font-medium text-on-surface-variant tabular-nums">
                    {rec.tag}
                  </span>
                </div>
                <p className="text-[12px] leading-4 text-on-surface-variant">{rec.summary}</p>
              </button>
            ))}
          </div>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-[18px] leading-6 font-semibold text-on-surface">
            {strings.sections.alertsNotifications}
          </h2>
          <div className="flex flex-col gap-3">
            {state.alerts.slice(0, 2).map((alert) => (
              <div
                key={alert.id}
                role="alert"
                className={`flex items-start gap-3 p-3.5 rounded-lg border ${
                  alert.variant === 'warning'
                    ? 'bg-warning-container border-accent/40 text-on-warning-container'
                    : 'bg-primary-container border-outline-variant text-on-primary-container'
                }`}
              >
                {alert.icon === 'warning' ? (
                  <AlertTriangle className="w-[18px] h-[18px] shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <Store className="w-[18px] h-[18px] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div className="flex flex-col gap-0.5">
                  <span className="text-[14px] font-semibold">{alert.title}</span>
                  <span className="text-[12px] leading-4">{alert.message}</span>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-[18px] leading-6 font-semibold text-on-surface">
            {strings.sections.activityTimeline}
          </h2>
          <ol className="flex flex-col gap-4 pl-2">
            {state.timeline.slice(0, 4).map((item, idx) => (
              <li key={item.id} className="relative pl-5 flex flex-col gap-0.5">
                {idx < Math.min(state.timeline.length, 4) - 1 && (
                  <span
                    className="absolute left-[5px] top-3 bottom-[-16px] w-px bg-outline-variant/70"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`absolute left-0 top-1.5 w-[11px] h-[11px] rounded-full border-2 ${
                    item.isRecent
                      ? 'bg-secondary border-primary'
                      : 'bg-surface-container-lowest border-outline'
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`text-[11px] font-medium ${
                    item.isRecent ? 'text-primary' : 'text-on-surface-variant'
                  }`}
                >
                  {item.timeLabel}
                </span>
                <span className="text-[14px] font-semibold text-on-surface">{item.title}</span>
                <span className="text-[12px] text-on-surface-variant">{item.detail}</span>
              </li>
            ))}
          </ol>
        </article>
      </section>
    </div>
  );
};
