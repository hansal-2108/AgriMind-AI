/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { INITIAL_FARM_STATE } from './data/demoData';
import { TRANSLATIONS } from './i18n/translations';
import type {
  ChatMessage,
  FarmAppState,
  FarmPlot,
  FarmProfile,
  FinanceCalculatorInput,
  FinanceEntry,
  IrrigationScheduleDay,
  LanguageCode,
  NavRoute,
  ScreeningRecord,
  SoilMetrics,
} from './types';
import { AiFarmManagerView } from './views/AiFarmManagerView';
import { CropAdvisorView } from './views/CropAdvisorView';
import { CropHealthView } from './views/CropHealthView';
import { DashboardView } from './views/DashboardView';
import { FarmFinanceView } from './views/FarmFinanceView';
import { IrrigationPlannerView } from './views/IrrigationPlannerView';
import { MarketIntelligenceView } from './views/MarketIntelligenceView';
import { MyFarmView } from './views/MyFarmView';
import { SettingsView } from './views/SettingsView';

const STORAGE_KEY = 'agrimind_farm_state_v2';
const LANG_STORAGE_KEY = 'agrimind_language_v1';

const VALID_ROUTES: NavRoute[] = [
  'dashboard',
  'my-farm',
  'crop-advisor',
  'crop-health',
  'irrigation',
  'finance',
  'market',
  'ai-manager',
  'settings',
];

function getInitialRoute(): NavRoute {
  const hash = window.location.hash.replace('#', '') as NavRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'dashboard';
}

function loadSavedState(): FarmAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_FARM_STATE;
    const parsed = JSON.parse(raw) as Partial<FarmAppState>;
    return {
      ...INITIAL_FARM_STATE,
      ...parsed,
      profile: { ...INITIAL_FARM_STATE.profile, ...(parsed.profile ?? {}) },
      soil: { ...INITIAL_FARM_STATE.soil, ...(parsed.soil ?? {}) },
      financeCalculator: {
        ...INITIAL_FARM_STATE.financeCalculator,
        ...(parsed.financeCalculator ?? {}),
      },
    };
  } catch {
    return INITIAL_FARM_STATE;
  }
}

function loadSavedLanguage(): LanguageCode {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === 'en' || raw === 'gu' || raw === 'hi') return raw;
  } catch {
    // ignore storage access issues
  }
  return 'en';
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<NavRoute>(getInitialRoute);
  const [language, setLanguage] = useState<LanguageCode>(loadSavedLanguage);
  const [state, setState] = useState<FarmAppState>(loadSavedState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    const onHashChange = () => {
      setActiveRoute(getInitialRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (route: NavRoute) => {
    setActiveRoute(route);
    window.location.hash = route;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const strings = TRANSLATIONS[language];

  const handleMarkAllRead = () => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => ({ ...a, read: true })),
    }));
  };

  const handleMarkAlertRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)),
    }));
  };

  const handleUpdateSoil = (soil: SoilMetrics) => {
    setState((prev) => ({
      ...prev,
      soil,
      profile: { ...prev.profile, soilPh: soil.ph },
      timeline: [
        {
          id: `act-${Date.now()}`,
          timeLabel: 'Just now',
          title: 'NPK Soil Test Updated',
          detail: `N: ${soil.nitrogen}, P: ${soil.phosphorus}, K: ${soil.potassium} kg/ha · pH ${soil.ph.toFixed(1)}`,
          isRecent: true,
        },
        ...prev.timeline.map((t) => ({ ...t, isRecent: false })),
      ],
    }));
  };

  const handleAddPlot = (plot: Omit<FarmPlot, 'id'>) => {
    const created: FarmPlot = { ...plot, id: `plot-${Date.now()}` };
    setState((prev) => {
      const plots = [...prev.plots, created];
      const totalAcres = plots.reduce((acc, p) => acc + p.acres, 0);
      return {
        ...prev,
        plots,
        profile: { ...prev.profile, totalAcres },
        timeline: [
          {
            id: `act-${Date.now()}`,
            timeLabel: 'Just now',
            title: `Added ${created.name}`,
            detail: `${created.acres.toFixed(1)} Acres · ${created.crop}`,
            isRecent: true,
          },
          ...prev.timeline.map((t) => ({ ...t, isRecent: false })),
        ],
      };
    });
  };

  const handleAddScreening = (record: ScreeningRecord) => {
    setState((prev) => ({
      ...prev,
      screenings: [record, ...prev.screenings],
      healthTrend: [
        ...prev.healthTrend.slice(1),
        { label: 'Now', score: record.healthScore },
      ],
      timeline: [
        {
          id: `act-${Date.now()}`,
          timeLabel: 'Just now',
          title: 'Demo Leaf Screening Completed',
          detail: `${record.predictedClass} (${record.confidencePercent}% demo confidence)`,
          isRecent: true,
        },
        ...prev.timeline.map((t) => ({ ...t, isRecent: false })),
      ],
    }));
  };

  const handleToggleIrrigationDay = (id: string) => {
    const order: IrrigationScheduleDay['status'][] = ['Scheduled', 'Completed', 'Paused (Rain)'];
    setState((prev) => ({
      ...prev,
      irrigationSchedule: prev.irrigationSchedule.map((day) => {
        if (day.id !== id) return day;
        const nextStatus = order[(order.indexOf(day.status) + 1) % order.length];
        return {
          ...day,
          status: nextStatus,
          plannedMinutes: nextStatus === 'Paused (Rain)' ? 0 : day.plannedMinutes || 45,
          waterLiters: nextStatus === 'Paused (Rain)' ? 0 : day.waterLiters || 27300,
        };
      }),
    }));
  };

  const handleLogIrrigationCycle = (plotName: string, minutes: number) => {
    setState((prev) => ({
      ...prev,
      timeline: [
        {
          id: `act-${Date.now()}`,
          timeLabel: 'Just now',
          title: 'Drip Irrigation Completed',
          detail: `${plotName} · ${minutes} minutes logged manually`,
          isRecent: true,
        },
        ...prev.timeline.map((t) => ({ ...t, isRecent: false })),
      ],
    }));
  };

  const handleUpdateFinanceCalculator = (financeCalculator: FinanceCalculatorInput) => {
    setState((prev) => ({ ...prev, financeCalculator }));
  };

  const handleAddFinanceEntry = (entry: Omit<FinanceEntry, 'id'>) => {
    const created: FinanceEntry = { ...entry, id: `fin-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      financeEntries: [created, ...prev.financeEntries],
    }));
  };

  const handleDeleteFinanceEntry = (id: string) => {
    setState((prev) => ({
      ...prev,
      financeEntries: prev.financeEntries.filter((e) => e.id !== id),
    }));
  };

  const handleAddChatMessages = (userMsg: ChatMessage, assistantMsg: ChatMessage) => {
    setState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, userMsg, assistantMsg],
    }));
  };

  const handleClearChat = () => {
    setState((prev) => ({
      ...prev,
      chatMessages: INITIAL_FARM_STATE.chatMessages,
    }));
  };

  const handleSaveProfile = (profile: FarmProfile) => {
    setState((prev) => ({ ...prev, profile }));
  };

  const handleResetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_FARM_STATE);
  };

  return (
    <AppShell
      activeRoute={activeRoute}
      onNavigate={handleNavigate}
      language={language}
      onLanguageChange={setLanguage}
      strings={strings}
      state={state}
      onMarkAllRead={handleMarkAllRead}
      onMarkAlertRead={handleMarkAlertRead}
    >
      {activeRoute === 'dashboard' && (
        <DashboardView state={state} strings={strings} onNavigate={handleNavigate} />
      )}
      {activeRoute === 'my-farm' && (
        <MyFarmView
          state={state}
          onUpdateSoil={handleUpdateSoil}
          onAddPlot={handleAddPlot}
        />
      )}
      {activeRoute === 'crop-advisor' && <CropAdvisorView state={state} />}
      {activeRoute === 'crop-health' && (
        <CropHealthView state={state} onAddScreening={handleAddScreening} />
      )}
      {activeRoute === 'irrigation' && (
        <IrrigationPlannerView
          state={state}
          onToggleDayStatus={handleToggleIrrigationDay}
          onLogCycle={handleLogIrrigationCycle}
        />
      )}
      {activeRoute === 'finance' && (
        <FarmFinanceView
          state={state}
          onUpdateCalculator={handleUpdateFinanceCalculator}
          onAddEntry={handleAddFinanceEntry}
          onDeleteEntry={handleDeleteFinanceEntry}
        />
      )}
      {activeRoute === 'market' && <MarketIntelligenceView state={state} />}
      {activeRoute === 'ai-manager' && (
        <AiFarmManagerView
          state={state}
          language={language}
          onAddChatMessages={handleAddChatMessages}
          onClearChat={handleClearChat}
        />
      )}
      {activeRoute === 'settings' && (
        <SettingsView
          state={state}
          language={language}
          onLanguageChange={setLanguage}
          onSaveProfile={handleSaveProfile}
          onResetDemoData={handleResetDemoData}
        />
      )}
    </AppShell>
  );
}
