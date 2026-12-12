export type NavRoute =
  | 'dashboard'
  | 'my-farm'
  | 'crop-advisor'
  | 'crop-health'
  | 'irrigation'
  | 'finance'
  | 'market'
  | 'ai-manager'
  | 'settings';

export type LanguageCode = 'en' | 'gu' | 'hi';

export type DamageSeverity = 'Low' | 'Medium' | 'High';

export interface FarmFieldProperties {
  id: string;
  fieldName: string;
  cropName: string;
  variety: string;
  areaAcres: number;
  damagePercent: number;
  affectedAreaAcres: number;
  severity: DamageSeverity;
  growthStage: string;
  soilType: string;
  suggestedAction: string;
}

export interface FarmFieldFeature {
  type: 'Feature';
  properties: FarmFieldProperties;
  geometry: {
    type: 'Polygon';
    coordinates: number[][][];
  };
}

export interface FarmFieldsGeoJson {
  type: 'FeatureCollection';
  features: FarmFieldFeature[];
}

export interface DamageSummaryResponse {
  totalFields: number;
  totalAreaAcres: number;
  affectedAreaAcres: number;
  lowCount: number;
  mediumCount: number;
  highCount: number;
  isSimulated: true;
}

export interface FarmProfile {
  farmerName: string;
  farmName: string;
  location: string;
  season: string;
  totalAcres: number;
  soilType: string;
  soilPh: number;
  irrigationMethod: string;
  currentCrop: string;
  cropStage: string;
  cycleDay: number;
  cycleTotalDays: number;
  areaUnit: 'Acres' | 'Hectares';
  yieldUnit: 'Quintals' | 'Tonnes';
  avatarUrl: string;
}

export interface SoilMetrics {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  organicCarbon: number;
  lastTested: string;
}

export interface FarmPlot {
  id: string;
  name: string;
  crop: string;
  variety: string;
  acres: number;
  stage: string;
  healthScore: number;
  moisturePercent: number;
  irrigationType: string;
  lastIrrigated: string;
}

export interface HealthTrendPoint {
  label: string;
  score: number;
}

export interface WeatherDay {
  day: string;
  condition: string;
  icon: 'wb_sunny' | 'partly_cloudy_day' | 'rainy';
  highC: number;
  lowC: number;
  rainMm: number;
}

export interface AiRecommendationCard {
  id: string;
  title: string;
  tag: string;
  summary: string;
  targetRoute: NavRoute;
}

export interface FarmAlert {
  id: string;
  title: string;
  message: string;
  variant: 'warning' | 'info';
  icon: 'warning' | 'storefront' | 'water_drop';
  read: boolean;
  timestamp: string;
}

export interface ActivityEvent {
  id: string;
  timeLabel: string;
  title: string;
  detail: string;
  isRecent?: boolean;
}

export interface CropAdvisorInput {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
  farmAreaAcres: number;
}

export interface CropAdvisorResult {
  cropName: string;
  variety: string;
  suitabilityScore: number;
  growingDurationDays: number;
  suitableConditions: string;
  explanation: string;
  waterDemandMmDay: number;
  expectedYieldQuintalsPerAcre: number;
}

export interface ScreeningRecord {
  id: string;
  dateLabel: string;
  plotName: string;
  cropName: string;
  imageUrl: string;
  predictedClass: string;
  healthScore: number;
  severity: 'Healthy' | 'Mild' | 'Moderate' | 'High';
  confidencePercent: number;
  explanation: string;
  suggestedNextSteps: string[];
  expertWarning: string;
}

export interface IrrigationInput {
  cropType: string;
  farmAreaAcres: number;
  soilType: string;
  growthStage: 'Initial / Seedling' | 'Vegetative' | 'Flowering / Reproductive' | 'Maturity';
  soilMoisturePercent?: number;
  location: string;
  recentRainfallMm: number;
}

export interface IrrigationCalculationResult {
  dailyWaterMm: number;
  dailyLiters: number;
  weeklyLiters: number;
  suggestedFrequency: string;
  durationMinutesPerCycle: number;
  rainOffsetLiters: number;
  assumptionsNote: string;
  dailyBreakdown: Array<{
    day: string;
    recommendedLiters: number;
    baselineLiters: number;
    rainMm: number;
  }>;
}

export interface IrrigationScheduleDay {
  id: string;
  day: string;
  plotName: string;
  plannedMinutes: number;
  waterLiters: number;
  rainExpectedMm: number;
  status: 'Completed' | 'Scheduled' | 'Paused (Rain)';
}

export interface FinanceCalculatorInput {
  crop: string;
  farmAreaAcres: number;
  seedExpenses: number;
  fertilizerExpenses: number;
  labourCosts: number;
  irrigationCosts: number;
  otherExpenses: number;
  expectedYieldQuintals: number;
  expectedMarketPriceInr: number;
}

export interface FinanceCalculationResult {
  totalCost: number;
  estimatedRevenue: number;
  estimatedProfit: number;
  costPerAcre: number;
  roiPercent: number;
  breakdown: Array<{ name: string; value: number; color: string }>;
}

export interface FinanceEntry {
  id: string;
  date: string;
  category: 'Seeds' | 'Fertilizers' | 'Crop Protection' | 'Drip & Power' | 'Labour' | 'Harvest Sale';
  description: string;
  plotName: string;
  type: 'expense' | 'income';
  amountInr: number;
}

export interface MandiRate {
  id: string;
  commodity: string;
  variety: string;
  mandi: string;
  district: string;
  distanceKm: number;
  modalPriceInr: number;
  minPriceInr: number;
  maxPriceInr: number;
  changeInr: number;
  arrivalsTonnes: number;
  trend7d: number[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface FarmAppState {
  profile: FarmProfile;
  soil: SoilMetrics;
  plots: FarmPlot[];
  healthTrend: HealthTrendPoint[];
  weather: WeatherDay[];
  recommendations: AiRecommendationCard[];
  alerts: FarmAlert[];
  timeline: ActivityEvent[];
  screenings: ScreeningRecord[];
  irrigationSchedule: IrrigationScheduleDay[];
  financeCalculator: FinanceCalculatorInput;
  financeEntries: FinanceEntry[];
  mandiRates: MandiRate[];
  chatMessages: ChatMessage[];
}
