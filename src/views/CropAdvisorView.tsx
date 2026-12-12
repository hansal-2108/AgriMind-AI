import React, { useState } from 'react';
import { BrainCircuit, Clock, CloudRain, ThermometerSun } from 'lucide-react';
import { agriMindApi } from '../services/apiClient';
import { calculateDemoCropRecommendations } from '../services/cropAdvisorService';
import type { CropAdvisorInput, CropAdvisorResult, FarmAppState } from '../types';

interface CropAdvisorViewProps {
  state: FarmAppState;
}

export const CropAdvisorView: React.FC<CropAdvisorViewProps> = ({ state }) => {
  const [form, setForm] = useState<CropAdvisorInput>({
    nitrogen: state.soil.nitrogen,
    phosphorus: state.soil.phosphorus,
    potassium: state.soil.potassium,
    temperature: 26,
    humidity: 58,
    ph: state.soil.ph,
    rainfall: 420,
    farmAreaAcres: state.profile.totalAcres,
  });

  const [results, setResults] = useState<CropAdvisorResult[]>(() =>
    calculateDemoCropRecommendations({
      nitrogen: state.soil.nitrogen,
      phosphorus: state.soil.phosphorus,
      potassium: state.soil.potassium,
      temperature: 26,
      humidity: 58,
      ph: state.soil.ph,
      rainfall: 420,
      farmAreaAcres: state.profile.totalAcres,
    }),
  );
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const validate = (val: CropAdvisorInput): string | null => {
    if (val.nitrogen < 0 || val.nitrogen > 300) return 'Nitrogen must be between 0 and 300 kg/ha.';
    if (val.phosphorus < 0 || val.phosphorus > 200) return 'Phosphorus must be between 0 and 200 kg/ha.';
    if (val.potassium < 0 || val.potassium > 250) return 'Potassium must be between 0 and 250 kg/ha.';
    if (val.temperature < 5 || val.temperature > 50) return 'Temperature must be between 5°C and 50°C.';
    if (val.humidity < 10 || val.humidity > 100) return 'Humidity must be between 10% and 100%.';
    if (val.ph < 3.5 || val.ph > 9.5) return 'Soil pH must be between 3.5 and 9.5.';
    if (val.rainfall < 0 || val.rainfall > 3000) return 'Rainfall must be between 0 and 3,000 mm.';
    if (val.farmAreaAcres <= 0 || val.farmAreaAcres > 500) return 'Farm area must be greater than 0 acres.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate(form);
    if (err) {
      setValidationError(err);
      return;
    }
    setValidationError(null);
    setLoading(true);
    try {
      const recommended = await agriMindApi.recommendCrops(form);
      setResults(recommended);
      setHasSubmitted(true);
    } catch (error) {
      setValidationError(
        error instanceof Error ? error.message : 'Unable to generate recommendations.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-[24px] leading-8 font-semibold text-on-surface">
              Smart Crop Advisor
            </h1>
            <span className="px-2.5 py-0.5 rounded bg-warning-container text-on-warning-container text-[11px] font-medium">
              Demo Recommendation Logic
            </span>
          </div>
          <p className="text-[14px] text-on-surface-variant mt-0.5">
            Transparent rule-based prototype matching soil NPK, climate, and farm area — structured for future Scikit-learn FastAPI integration.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-4"
        >
          <h2 className="font-headline text-[18px] font-semibold text-on-surface">
            Soil &amp; Climate Inputs
          </h2>

          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ca-n">
                Nitrogen (N)
              </label>
              <input
                id="ca-n"
                type="number"
                value={form.nitrogen}
                onChange={(e) => setForm((f) => ({ ...f, nitrogen: Number(e.target.value) }))}
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[14px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ca-p">
                Phosphorus (P)
              </label>
              <input
                id="ca-p"
                type="number"
                value={form.phosphorus}
                onChange={(e) => setForm((f) => ({ ...f, phosphorus: Number(e.target.value) }))}
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[14px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ca-k">
                Potassium (K)
              </label>
              <input
                id="ca-k"
                type="number"
                value={form.potassium}
                onChange={(e) => setForm((f) => ({ ...f, potassium: Number(e.target.value) }))}
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[14px] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ca-temp">
                Temperature (°C)
              </label>
              <input
                id="ca-temp"
                type="number"
                step="0.5"
                value={form.temperature}
                onChange={(e) => setForm((f) => ({ ...f, temperature: Number(e.target.value) }))}
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ca-hum">
                Humidity (%)
              </label>
              <input
                id="ca-hum"
                type="number"
                value={form.humidity}
                onChange={(e) => setForm((f) => ({ ...f, humidity: Number(e.target.value) }))}
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ca-ph">
                Soil pH
              </label>
              <input
                id="ca-ph"
                type="number"
                step="0.1"
                value={form.ph}
                onChange={(e) => setForm((f) => ({ ...f, ph: Number(e.target.value) }))}
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[14px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ca-rain">
                Rainfall (mm)
              </label>
              <input
                id="ca-rain"
                type="number"
                value={form.rainfall}
                onChange={(e) => setForm((f) => ({ ...f, rainfall: Number(e.target.value) }))}
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[14px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="ca-area">
                Area (Acres)
              </label>
              <input
                id="ca-area"
                type="number"
                step="0.5"
                value={form.farmAreaAcres}
                onChange={(e) => setForm((f) => ({ ...f, farmAreaAcres: Number(e.target.value) }))}
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[14px] tabular-nums"
              />
            </div>
          </div>

          {validationError && (
            <div
              role="alert"
              className="p-3 rounded bg-error-container text-on-error-container text-[12px]"
            >
              {validationError}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary text-[14px] font-medium hover:bg-primary/90 disabled:opacity-60 transition-colors"
          >
            <BrainCircuit className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{loading ? 'Calculating Suitability...' : 'Generate Recommendation'}</span>
          </button>

          <p className="text-[11px] text-on-surface-variant leading-4">
            Prototype note: Scores are computed using deterministic agronomic range rules, not a trained ML classifier.
          </p>
        </form>

        {/* Top 3 Recommendations */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="p-3.5 rounded-lg bg-primary-container/60 border border-outline-variant/60 flex flex-wrap items-center justify-between gap-2 text-[13px] text-on-primary-container">
            <span>
              {hasSubmitted ? 'Updated Top 3 Recommended Crops' : 'Top 3 Recommended Crops (Sample Inputs)'}
            </span>
            <span className="tabular-nums text-[12px]">
              N:{form.nitrogen} · P:{form.phosphorus} · K:{form.potassium} · pH {form.ph.toFixed(1)}
            </span>
          </div>

          {results.map((crop, idx) => (
            <article
              key={`${crop.cropName}-${idx}`}
              className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-3.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-headline text-[18px] font-semibold text-on-surface">
                      #{idx + 1} {crop.cropName}
                    </h3>
                    <span className="text-[12px] text-on-surface-variant">{crop.variety}</span>
                  </div>
                  <p className="text-[13px] text-on-surface-variant mt-1">{crop.explanation}</p>
                </div>
                <span className="px-2.5 py-1 rounded bg-success-container text-on-success-container text-[12px] font-semibold tabular-nums shrink-0">
                  {crop.suitabilityScore}% Suitability
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-outline-variant/40 text-[12px]">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <div>
                    <span className="text-on-surface-variant block">Growing Duration</span>
                    <span className="font-semibold text-on-surface tabular-nums">
                      {crop.growingDurationDays} Days
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CloudRain className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <div>
                    <span className="text-on-surface-variant block">Est. Water Need</span>
                    <span className="font-semibold text-on-surface tabular-nums">
                      {crop.waterDemandMmDay} mm/day
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ThermometerSun className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                  <div>
                    <span className="text-on-surface-variant block">Est. Yield / Acre</span>
                    <span className="font-semibold text-on-surface tabular-nums">
                      {crop.expectedYieldQuintalsPerAcre} Quintals
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded bg-surface-container-low text-[12px] text-on-surface-variant">
                <span className="font-semibold text-on-surface">Suitable Conditions: </span>
                {crop.suitableConditions}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
