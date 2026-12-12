import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { FarmBoundaryMap } from '../components/farm-map/FarmBoundaryMap';
import { FARM_FIELDS_GEOJSON } from '../data/farmFieldsGeoJson';
import { agriMindApi } from '../services/apiClient';
import type { FarmAppState, FarmFieldsGeoJson, FarmPlot, SoilMetrics } from '../types';

interface MyFarmViewProps {
  state: FarmAppState;
  onUpdateSoil: (soil: SoilMetrics) => void;
  onAddPlot: (plot: Omit<FarmPlot, 'id'>) => void;
}

export const MyFarmView: React.FC<MyFarmViewProps> = ({
  state,
  onUpdateSoil,
  onAddPlot,
}) => {
  const [geoJson, setGeoJson] = useState<FarmFieldsGeoJson>(FARM_FIELDS_GEOJSON);
  const [editingSoil, setEditingSoil] = useState(false);
  const [soilForm, setSoilForm] = useState<SoilMetrics>(state.soil);
  const [addingPlot, setAddingPlot] = useState(false);
  const [newPlot, setNewPlot] = useState({
    name: '',
    crop: 'Wheat (Lok-1)',
    variety: 'Certified Foundation',
    acres: '1.0',
    stage: 'Sowing Prep (Day 1)',
    irrigationType: 'Inline Drip (16mm)',
  });

  useEffect(() => {
    void agriMindApi.getFarmFields().then(setGeoJson).catch(() => {});
  }, []);

  const handleSaveSoil = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSoil({
      ...soilForm,
      lastTested: 'Just now',
    });
    setEditingSoil(false);
  };

  const handleCreatePlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlot.name.trim()) return;
    onAddPlot({
      name: newPlot.name.trim(),
      crop: newPlot.crop.trim() || 'Bt Cotton',
      variety: newPlot.variety.trim() || 'Standard',
      acres: Math.max(0.2, Number(newPlot.acres) || 1),
      stage: newPlot.stage,
      healthScore: 88,
      moisturePercent: 60,
      irrigationType: newPlot.irrigationType,
      lastIrrigated: 'Scheduled today',
    });
    setNewPlot({
      name: '',
      crop: 'Wheat (Lok-1)',
      variety: 'Certified Foundation',
      acres: '1.0',
      stage: 'Sowing Prep (Day 1)',
      irrigationType: 'Inline Drip (16mm)',
    });
    setAddingPlot(false);
  };

  const totalAcres = state.plots.reduce((acc, p) => acc + p.acres, 0);

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-8 font-semibold text-on-surface">
            My Farm &amp; Interactive Map
          </h1>
          <p className="text-[14px] text-on-surface-variant">
            {state.profile.farmName} · {totalAcres.toFixed(1)} Active Acres · {state.profile.location}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddingPlot((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary text-[14px] font-medium hover:bg-primary/90 transition-colors whitespace-nowrap shrink-0"
        >
          {addingPlot ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{addingPlot ? 'Cancel' : 'Add Plot'}</span>
        </button>
      </section>

      {addingPlot && (
        <form
          onSubmit={handleCreatePlot}
          className="bg-surface-container-lowest border border-outline-variant rounded-lg p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="plot-name">
              Plot Name
            </label>
            <input
              id="plot-name"
              type="text"
              required
              placeholder="e.g., Field F1 · East Orchard"
              value={newPlot.name}
              onChange={(e) => setNewPlot((p) => ({ ...p, name: e.target.value }))}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px] text-on-surface focus:outline-none focus:border-primary"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="plot-crop">
              Crop &amp; Variety
            </label>
            <input
              id="plot-crop"
              type="text"
              required
              value={newPlot.crop}
              onChange={(e) => setNewPlot((p) => ({ ...p, crop: e.target.value }))}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px] text-on-surface focus:outline-none focus:border-primary"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="plot-acres">
              Area (Acres)
            </label>
            <input
              id="plot-acres"
              type="number"
              step="0.1"
              min="0.2"
              required
              value={newPlot.acres}
              onChange={(e) => setNewPlot((p) => ({ ...p, acres: e.target.value }))}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px] text-on-surface tabular-nums focus:outline-none focus:border-primary"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="plot-irr">
              Irrigation System
            </label>
            <select
              id="plot-irr"
              value={newPlot.irrigationType}
              onChange={(e) => setNewPlot((p) => ({ ...p, irrigationType: e.target.value }))}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px] text-on-surface focus:outline-none focus:border-primary"
            >
              <option>Inline Drip (16mm)</option>
              <option>Micro-Sprinkler</option>
              <option>Furrow / Surface</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="plot-stage">
              Growth Stage
            </label>
            <input
              id="plot-stage"
              type="text"
              value={newPlot.stage}
              onChange={(e) => setNewPlot((p) => ({ ...p, stage: e.target.value }))}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px] text-on-surface focus:outline-none focus:border-primary"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full px-4 py-2 rounded bg-primary text-on-primary text-[14px] font-medium hover:bg-primary/90 transition-colors"
            >
              Save Plot
            </button>
          </div>
        </form>
      )}

      {/* HIGH-PRIORITY INTERACTIVE LEAFLET + GEOJSON FARM MAP */}
      <FarmBoundaryMap geoJson={geoJson} />

      {/* Plot Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {state.plots.map((plot) => (
          <article
            key={plot.id}
            className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-headline text-[17px] font-semibold text-on-surface">
                  {plot.name}
                </h2>
                <p className="text-[13px] text-on-surface-variant mt-0.5">
                  {plot.crop} · {plot.variety}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-primary-container text-on-primary-container text-[12px] font-semibold tabular-nums shrink-0">
                {plot.acres.toFixed(1)} Ac
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 py-3 border-y border-outline-variant/40 text-[13px]">
              <div>
                <span className="text-on-surface-variant block text-[11px]">Health Score</span>
                <span className="font-semibold text-on-surface tabular-nums">
                  {plot.healthScore} / 100
                </span>
              </div>
              <div>
                <span className="text-on-surface-variant block text-[11px]">Soil Moisture</span>
                <span className="font-semibold text-on-surface tabular-nums">
                  {plot.moisturePercent}% Optimal
                </span>
              </div>
              <div>
                <span className="text-on-surface-variant block text-[11px]">Growth Stage</span>
                <span className="font-medium text-on-surface">{plot.stage}</span>
              </div>
              <div>
                <span className="text-on-surface-variant block text-[11px]">Last Irrigated</span>
                <span className="font-medium text-on-surface">{plot.lastIrrigated}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[12px] text-on-surface-variant">
              <span>{plot.irrigationType}</span>
              <span className="text-primary font-medium">Simulated Plot Record</span>
            </div>
          </article>
        ))}
      </section>

      {/* Soil Health & Equipment Split */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <article className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-6 shadow-sm flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-[18px] font-semibold text-on-surface">
                Soil NPK &amp; Chemistry Report
              </h2>
              <p className="text-[12px] text-on-surface-variant mt-0.5">
                {state.profile.soilType} · Last updated {state.soil.lastTested}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSoilForm(state.soil);
                setEditingSoil((prev) => !prev);
              }}
              className="px-3.5 py-2 rounded border border-outline-variant text-[13px] font-medium text-primary hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0"
            >
              {editingSoil ? 'Cancel' : 'Update Soil Test'}
            </button>
          </div>

          {editingSoil ? (
            <form onSubmit={handleSaveSoil} className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] text-on-surface-variant" htmlFor="soil-n">
                  Nitrogen (kg/ha)
                </label>
                <input
                  id="soil-n"
                  type="number"
                  value={soilForm.nitrogen}
                  onChange={(e) => setSoilForm((s) => ({ ...s, nitrogen: Number(e.target.value) }))}
                  className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px] tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[12px] text-on-surface-variant" htmlFor="soil-p">
                  Phosphorus (kg/ha)
                </label>
                <input
                  id="soil-p"
                  type="number"
                  value={soilForm.phosphorus}
                  onChange={(e) => setSoilForm((s) => ({ ...s, phosphorus: Number(e.target.value) }))}
                  className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px] tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[12px] text-on-surface-variant" htmlFor="soil-k">
                  Potassium (kg/ha)
                </label>
                <input
                  id="soil-k"
                  type="number"
                  value={soilForm.potassium}
                  onChange={(e) => setSoilForm((s) => ({ ...s, potassium: Number(e.target.value) }))}
                  className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px] tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[12px] text-on-surface-variant" htmlFor="soil-ph">
                  Soil pH
                </label>
                <input
                  id="soil-ph"
                  type="number"
                  step="0.1"
                  value={soilForm.ph}
                  onChange={(e) => setSoilForm((s) => ({ ...s, ph: Number(e.target.value) }))}
                  className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px] tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[12px] text-on-surface-variant" htmlFor="soil-oc">
                  Organic Carbon (%)
                </label>
                <input
                  id="soil-oc"
                  type="number"
                  step="0.01"
                  value={soilForm.organicCarbon}
                  onChange={(e) =>
                    setSoilForm((s) => ({ ...s, organicCarbon: Number(e.target.value) }))
                  }
                  className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px] tabular-nums"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full px-4 py-2 rounded bg-primary text-on-primary text-[14px] font-medium hover:bg-primary/90"
                >
                  Save Soil Metrics
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div className="p-3.5 rounded bg-surface-container-low border border-outline-variant/40">
                <span className="text-[11px] font-medium text-on-surface-variant block">
                  Nitrogen (N)
                </span>
                <span className="font-headline text-[20px] font-semibold text-on-surface tabular-nums">
                  {state.soil.nitrogen}
                </span>
                <span className="text-[11px] text-on-surface-variant block">kg/ha · Medium</span>
              </div>
              <div className="p-3.5 rounded bg-surface-container-low border border-outline-variant/40">
                <span className="text-[11px] font-medium text-on-surface-variant block">
                  Phosphorus (P)
                </span>
                <span className="font-headline text-[20px] font-semibold text-on-surface tabular-nums">
                  {state.soil.phosphorus}
                </span>
                <span className="text-[11px] text-on-surface-variant block">kg/ha · Optimal</span>
              </div>
              <div className="p-3.5 rounded bg-surface-container-low border border-outline-variant/40">
                <span className="text-[11px] font-medium text-on-surface-variant block">
                  Potassium (K)
                </span>
                <span className="font-headline text-[20px] font-semibold text-on-surface tabular-nums">
                  {state.soil.potassium}
                </span>
                <span className="text-[11px] text-on-surface-variant block">kg/ha · Optimal</span>
              </div>
              <div className="p-3.5 rounded bg-surface-container-low border border-outline-variant/40">
                <span className="text-[11px] font-medium text-on-surface-variant block">
                  Soil pH
                </span>
                <span className="font-headline text-[20px] font-semibold text-on-surface tabular-nums">
                  {state.soil.ph.toFixed(1)}
                </span>
                <span className="text-[11px] text-success block">Neutral</span>
              </div>
              <div className="p-3.5 rounded bg-surface-container-low border border-outline-variant/40">
                <span className="text-[11px] font-medium text-on-surface-variant block">
                  Org. Carbon
                </span>
                <span className="font-headline text-[20px] font-semibold text-on-surface tabular-nums">
                  {state.soil.organicCarbon.toFixed(2)}%
                </span>
                <span className="text-[11px] text-on-surface-variant block">Good Fertility</span>
              </div>
            </div>
          )}
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-[18px] font-semibold text-on-surface">
            Farm Infrastructure
          </h2>
          <ul className="flex flex-col divide-y divide-outline-variant/40 text-[13px]">
            <li className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-on-surface-variant">Water Source</span>
              <span className="font-medium text-on-surface">Borewell + Canal</span>
            </li>
            <li className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-on-surface-variant">Pump Unit</span>
              <span className="font-medium text-on-surface">7.5 HP Solar Submersible</span>
            </li>
            <li className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-on-surface-variant">Filtration</span>
              <span className="font-medium text-on-surface">Sand Media + Disc Filter</span>
            </li>
            <li className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-on-surface-variant">Fertigation</span>
              <span className="font-medium text-on-surface">Venturi Injector (A1/B1)</span>
            </li>
          </ul>
        </article>
      </section>
    </div>
  );
};
