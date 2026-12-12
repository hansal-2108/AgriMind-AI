import { FARM_FIELDS_GEOJSON } from '../data/farmFieldsGeoJson';
import { generateMockAgentReply } from './chatService';
import { calculateDemoCropRecommendations } from './cropAdvisorService';
import { runDemoDiseaseScreening, type DiseaseScreeningRequest } from './diseaseScreeningService';
import { calculateDemoFinance } from './financeService';
import { calculateDemoIrrigation } from './irrigationService';
import type {
  CropAdvisorInput,
  CropAdvisorResult,
  DamageSummaryResponse,
  FarmAppState,
  FarmFieldsGeoJson,
  FinanceCalculationResult,
  FinanceCalculatorInput,
  IrrigationCalculationResult,
  IrrigationInput,
  LanguageCode,
  ScreeningRecord,
} from '../types';

const RAW_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';
const API_BASE_URL = RAW_BASE_URL.replace(/\/$/, '');

export const ENDPOINTS = {
  farmFields: '/api/farm/fields/',
  damageSummary: '/api/farm/damage-summary/',
  cropRecommend: '/api/crop/recommend/',
  diseaseDetect: '/api/disease/detect/',
  irrigationCalculate: '/api/irrigation/calculate/',
  financeCalculate: '/api/finance/calculate/',
  agentChat: '/api/agent/chat/',
} as const;

export function isBackendConfigured(): boolean {
  return Boolean(API_BASE_URL);
}

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}

async function fetchWithTimeout<T>(path: string, init?: RequestInit, timeoutMs = 4000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) {
      throw new Error(`Backend responded with status ${res.status} on ${path}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function callBackendOrDemo<T>(
  path: string,
  init: RequestInit | undefined,
  demoFallback: () => Promise<T> | T,
): Promise<T> {
  if (!API_BASE_URL) {
    return demoFallback();
  }
  try {
    return await fetchWithTimeout<T>(path, init);
  } catch {
    // Gracefully fall back to local demo services so the frontend never blocks when backend is offline
    return demoFallback();
  }
}

export const agriMindApi = {
  async getFarmFields(): Promise<FarmFieldsGeoJson> {
    return callBackendOrDemo<FarmFieldsGeoJson>(
      ENDPOINTS.farmFields,
      { method: 'GET' },
      () => FARM_FIELDS_GEOJSON,
    );
  },

  async getDamageSummary(): Promise<DamageSummaryResponse> {
    return callBackendOrDemo<DamageSummaryResponse>(
      ENDPOINTS.damageSummary,
      { method: 'GET' },
      () => {
        const features = FARM_FIELDS_GEOJSON.features;
        return {
          totalFields: features.length,
          totalAreaAcres: Number(features.reduce((s, f) => s + f.properties.areaAcres, 0).toFixed(2)),
          affectedAreaAcres: Number(
            features.reduce((s, f) => s + f.properties.affectedAreaAcres, 0).toFixed(2),
          ),
          lowCount: features.filter((f) => f.properties.severity === 'Low').length,
          mediumCount: features.filter((f) => f.properties.severity === 'Medium').length,
          highCount: features.filter((f) => f.properties.severity === 'High').length,
          isSimulated: true,
        };
      },
    );
  },

  async recommendCrops(input: CropAdvisorInput): Promise<CropAdvisorResult[]> {
    return callBackendOrDemo<CropAdvisorResult[]>(
      ENDPOINTS.cropRecommend,
      { method: 'POST', body: JSON.stringify(input) },
      async () => {
        await new Promise((r) => setTimeout(r, 300));
        return calculateDemoCropRecommendations(input);
      },
    );
  },

  async detectDisease(req: DiseaseScreeningRequest): Promise<ScreeningRecord> {
    return callBackendOrDemo<ScreeningRecord>(
      ENDPOINTS.diseaseDetect,
      { method: 'POST', body: JSON.stringify(req) },
      () => runDemoDiseaseScreening(req),
    );
  },

  async calculateIrrigation(input: IrrigationInput): Promise<IrrigationCalculationResult> {
    return callBackendOrDemo<IrrigationCalculationResult>(
      ENDPOINTS.irrigationCalculate,
      { method: 'POST', body: JSON.stringify(input) },
      () => calculateDemoIrrigation(input),
    );
  },

  async calculateFinance(input: FinanceCalculatorInput): Promise<FinanceCalculationResult> {
    return callBackendOrDemo<FinanceCalculationResult>(
      ENDPOINTS.financeCalculate,
      { method: 'POST', body: JSON.stringify(input) },
      () => calculateDemoFinance(input),
    );
  },

  async sendAgentChat(
    question: string,
    state: FarmAppState,
    language: LanguageCode,
  ): Promise<string> {
    return callBackendOrDemo<string>(
      ENDPOINTS.agentChat,
      {
        method: 'POST',
        body: JSON.stringify({
          message: question,
          language,
          farmContext: {
            profile: state.profile,
            soil: state.soil,
            latestScreening: state.screenings[0],
          },
        }),
      },
      () => generateMockAgentReply(question, state, language),
    );
  },
};
