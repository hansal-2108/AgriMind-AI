import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { FarmAppState, MandiRate } from '../types';

interface MarketIntelligenceViewProps {
  state: FarmAppState;
}

export const MarketIntelligenceView: React.FC<MarketIntelligenceViewProps> = ({
  state,
}) => {
  const [cropFilter, setCropFilter] = useState<string>('Bt Cotton');
  const [locationFilter, setLocationFilter] = useState<string>('All');
  const [transportRatePerKmQtl, setTransportRatePerKmQtl] = useState<number>(1.2);
  const [quantityQuintals, setQuantityQuintals] = useState<number>(52);
  const [selectedMandi, setSelectedMandi] = useState<MandiRate>(state.mandiRates[0]);

  const crops = useMemo(
    () => ['All', ...Array.from(new Set(state.mandiRates.map((r) => r.commodity)))],
    [state.mandiRates],
  );

  const locations = useMemo(
    () => ['All', ...Array.from(new Set(state.mandiRates.map((r) => r.district)))],
    [state.mandiRates],
  );

  const visibleRates = useMemo(() => {
    return state.mandiRates.filter((r) => {
      const matchCrop = cropFilter === 'All' || r.commodity === cropFilter;
      const matchLoc = locationFilter === 'All' || r.district === locationFilter;
      return matchCrop && matchLoc;
    });
  }, [state.mandiRates, cropFilter, locationFilter]);

  const activeMandi = visibleRates.find((r) => r.id === selectedMandi.id) ?? visibleRates[0] ?? state.mandiRates[0];

  const trendData = useMemo(
    () =>
      activeMandi.trend7d.map((price, idx) => ({
        day: idx === 6 ? 'Today' : `Day -${6 - idx}`,
        price,
      })),
    [activeMandi],
  );

  const calcTransportPerQtl = (distanceKm: number) =>
    Math.round(distanceKm * transportRatePerKmQtl + 35); // +₹35 loading/handling est.

  const calcNetReturn = (rate: MandiRate) => {
    const transportPerQtl = calcTransportPerQtl(rate.distanceKm);
    const netPerQtl = rate.modalPriceInr - transportPerQtl;
    return {
      transportPerQtl,
      totalTransport: transportPerQtl * quantityQuintals,
      netTotal: netPerQtl * quantityQuintals,
    };
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-[24px] leading-8 font-semibold text-on-surface">
              Market Intelligence (APMC Mandis)
            </h1>
            <span className="px-2.5 py-0.5 rounded bg-warning-container text-on-warning-container text-[11px] font-medium">
              Sample Market Data (Not Live)
            </span>
          </div>
          <p className="text-[14px] text-on-surface-variant mt-0.5">
            Illustrative Gujarat APMC mandi rates, transport cost estimates, and net return comparisons.
          </p>
        </div>
      </section>

      {/* Filters & Transport Estimator Controls */}
      <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="mk-crop">
            Crop Selection
          </label>
          <select
            id="mk-crop"
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px]"
          >
            {crops.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="mk-loc">
            Market / District
          </label>
          <select
            id="mk-loc"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px]"
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc === 'All' ? 'All Locations' : loc}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="mk-qty">
            Lot Quantity (Quintals)
          </label>
          <input
            id="mk-qty"
            type="number"
            min="1"
            value={quantityQuintals}
            onChange={(e) => setQuantityQuintals(Math.max(1, Number(e.target.value)))}
            className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px] tabular-nums"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="mk-tr">
            Transport Rate (₹/Qtl/km)
          </label>
          <input
            id="mk-tr"
            type="number"
            step="0.1"
            min="0.2"
            value={transportRatePerKmQtl}
            onChange={(e) => setTransportRatePerKmQtl(Math.max(0.2, Number(e.target.value)))}
            className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px] tabular-nums"
          />
        </div>
      </section>

      {/* Price Trend Chart + Net Return Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <article className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-[18px] font-semibold text-on-surface">
                {activeMandi.mandi} · {activeMandi.commodity} ({activeMandi.variety})
              </h2>
              <p className="text-[12px] text-on-surface-variant mt-0.5">
                Sample Modal Price: ₹{activeMandi.modalPriceInr.toLocaleString('en-IN')}/qtl · Distance from Anand: {activeMandi.distanceKm} km
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded text-[12px] font-semibold tabular-nums ${
                activeMandi.changeInr >= 0
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              {activeMandi.changeInr >= 0 ? '+' : ''}₹{activeMandi.changeInr}/qtl (Sample 7d)
            </span>
          </div>

          <div className="w-full h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" stroke="#DCE5DA" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: '#404941', fontSize: 12 }} tickLine={false} />
                <YAxis
                  domain={['dataMin - 100', 'dataMax + 100']}
                  tickFormatter={(v) => `₹${v}`}
                  tick={{ fill: '#404941', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}/qtl`, 'Sample Price']}
                />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="#14532D"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#FFFFFF', stroke: '#14532D', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#22C55E', stroke: '#14532D', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-[18px] font-semibold text-on-surface">
              Net Return Estimate ({activeMandi.mandi})
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              For {quantityQuintals} Quintals including estimated freight &amp; ₹35/qtl loading.
            </p>
          </div>

          {(() => {
            const net = calcNetReturn(activeMandi);
            const gross = activeMandi.modalPriceInr * quantityQuintals;
            return (
              <div className="flex flex-col divide-y divide-outline-variant/40 text-[13px]">
                <div className="py-2.5 flex justify-between">
                  <span className="text-on-surface-variant">Gross Value (Sample)</span>
                  <span className="font-semibold tabular-nums">₹{gross.toLocaleString('en-IN')}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-on-surface-variant">
                    Est. Transport ({activeMandi.distanceKm} km)
                  </span>
                  <span className="font-semibold text-error tabular-nums">
                    -₹{net.totalTransport.toLocaleString('en-IN')} (₹{net.transportPerQtl}/qtl)
                  </span>
                </div>
                <div className="py-3 flex justify-between items-baseline">
                  <span className="font-semibold text-on-surface">Est. Net Return</span>
                  <span className="font-headline text-[22px] font-semibold text-primary tabular-nums">
                    ₹{net.netTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            );
          })()}

          <p className="text-[11px] text-on-surface-variant">
            Disclaimer: Sample mandi figures for prototype planning only — verify local APMC auction sheets before dispatch.
          </p>
        </article>
      </div>

      {/* Market Comparison Table */}
      <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm">
        <h2 className="font-headline text-[16px] font-semibold text-on-surface mb-3">
          Mandi Comparison &amp; Net Return Table (Click row to inspect trend)
        </h2>
        {visibleRates.length === 0 ? (
          <p className="text-[13px] text-on-surface-variant py-6 text-center">
            No sample mandi records match your selected crop and district filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-outline-variant/60 text-on-surface-variant text-[12px]">
                  <th className="py-2.5 pr-4 font-medium">Commodity</th>
                  <th className="py-2.5 pr-4 font-medium">Mandi (Location)</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Distance</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Sample Modal (₹/Qtl)</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Est. Transport</th>
                  <th className="py-2.5 font-medium text-right">Est. Net Return ({quantityQuintals} Qtl)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {visibleRates.map((rate) => {
                  const isSelected = rate.id === activeMandi.id;
                  const net = calcNetReturn(rate);
                  return (
                    <tr
                      key={rate.id}
                      onClick={() => setSelectedMandi(rate)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-primary-container/40' : 'hover:bg-surface-container-low/60'
                      }`}
                    >
                      <td className="py-3 pr-4 font-semibold text-on-surface">
                        {rate.commodity}
                        <span className="block text-[11px] font-normal text-on-surface-variant">
                          {rate.variety}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-on-surface">{rate.mandi}</td>
                      <td className="py-3 pr-4 text-right tabular-nums text-on-surface-variant">
                        {rate.distanceKm} km
                      </td>
                      <td className="py-3 pr-4 text-right font-semibold tabular-nums text-on-surface">
                        ₹{rate.modalPriceInr.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums text-error">
                        ₹{net.totalTransport.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 text-right font-semibold tabular-nums text-primary">
                        ₹{net.netTotal.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </div>
  );
};
