import React, { useState } from 'react';
import { ENDPOINTS, isBackendConfigured } from '../services/apiClient';
import type { FarmAppState, FarmProfile, LanguageCode } from '../types';

interface SettingsViewProps {
  state: FarmAppState;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onSaveProfile: (profile: FarmProfile) => void;
  onResetDemoData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  language,
  onLanguageChange,
  onSaveProfile,
  onResetDemoData,
}) => {
  const [form, setForm] = useState<FarmProfile>(state.profile);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <section>
        <h1 className="font-headline text-[24px] leading-8 font-semibold text-on-surface">
          Farm &amp; Backend Integration Settings
        </h1>
        <p className="text-[14px] text-on-surface-variant">
          Update farmer profile, measurement units, language preference, and inspect planned FastAPI endpoints
        </p>
      </section>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-6 shadow-sm flex flex-col gap-5"
      >
        <h2 className="font-headline text-[18px] font-semibold text-on-surface">
          Farmer &amp; Farm Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="set-farmer">
              Farmer Name
            </label>
            <input
              id="set-farmer"
              type="text"
              value={form.farmerName}
              onChange={(e) => setForm((f) => ({ ...f, farmerName: e.target.value }))}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="set-farm">
              Farm Name
            </label>
            <input
              id="set-farm"
              type="text"
              value={form.farmName}
              onChange={(e) => setForm((f) => ({ ...f, farmName: e.target.value }))}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="set-loc">
              Location
            </label>
            <input
              id="set-loc"
              type="text"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="set-crop">
              Primary Crop
            </label>
            <input
              id="set-crop"
              type="text"
              value={form.currentCrop}
              onChange={(e) => setForm((f) => ({ ...f, currentCrop: e.target.value }))}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="set-area-unit">
              Area Display Unit
            </label>
            <select
              id="set-area-unit"
              value={form.areaUnit}
              onChange={(e) =>
                setForm((f) => ({ ...f, areaUnit: e.target.value as 'Acres' | 'Hectares' }))
              }
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px]"
            >
              <option value="Acres">Acres</option>
              <option value="Hectares">Hectares</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="set-yield-unit">
              Yield Display Unit
            </label>
            <select
              id="set-yield-unit"
              value={form.yieldUnit}
              onChange={(e) =>
                setForm((f) => ({ ...f, yieldUnit: e.target.value as 'Quintals' | 'Tonnes' }))
              }
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px]"
            >
              <option value="Quintals">Quintals</option>
              <option value="Tonnes">Tonnes</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="set-lang">
              Interface Language
            </label>
            <select
              id="set-lang"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-[14px]"
            >
              <option value="en">English</option>
              <option value="gu">ગુજરાતી (Gujarati)</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-outline-variant/40">
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-5 py-2.5 rounded bg-primary text-on-primary text-[14px] font-medium hover:bg-primary/90 transition-colors"
            >
              Save Changes
            </button>
            {savedNotice && (
              <span className="text-[13px] font-medium text-success">
                Settings saved to browser storage.
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onResetDemoData();
              setSavedNotice(false);
            }}
            className="px-4 py-2 rounded border border-outline-variant text-[13px] font-medium text-error hover:bg-error-container/40 transition-colors"
          >
            Reset Demo Data
          </button>
        </div>
      </form>

      {/* FastAPI Readiness Overview */}
      <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-6 shadow-sm flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-[16px] font-semibold text-on-surface">
            Centralized FastAPI Service Layer
          </h2>
          <span className="px-2.5 py-0.5 rounded bg-surface-container-low text-[12px] font-medium text-on-surface-variant">
            Mode: {isBackendConfigured() ? 'Remote FastAPI' : 'Frontend Demo Services (VITE_API_BASE_URL unset)'}
          </span>
        </div>
        <p className="text-[12px] text-on-surface-variant">
          Set <code className="font-mono text-on-surface">VITE_API_BASE_URL</code> in your environment to route these endpoints to your Python FastAPI + SQLite + Scikit-learn + MobileNetV2 + Gemini backend:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px] font-mono text-on-surface-variant">
          <div className="p-2 rounded bg-surface-container-low">GET {ENDPOINTS.farmFields}</div>
          <div className="p-2 rounded bg-surface-container-low">GET {ENDPOINTS.damageSummary}</div>
          <div className="p-2 rounded bg-surface-container-low">POST {ENDPOINTS.cropRecommend}</div>
          <div className="p-2 rounded bg-surface-container-low">POST {ENDPOINTS.diseaseDetect}</div>
          <div className="p-2 rounded bg-surface-container-low">POST {ENDPOINTS.irrigationCalculate}</div>
          <div className="p-2 rounded bg-surface-container-low">POST {ENDPOINTS.financeCalculate}</div>
          <div className="p-2 rounded bg-surface-container-low">POST {ENDPOINTS.agentChat}</div>
        </div>
      </article>
    </div>
  );
};
