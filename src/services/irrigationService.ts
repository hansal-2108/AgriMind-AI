import type { IrrigationCalculationResult, IrrigationInput } from '../types';

const CROP_BASE_MM_DAY: Record<string, number> = {
  'Bt Cotton': 4.2,
  Wheat: 3.4,
  Groundnut: 3.6,
  'Pearl Millet (Bajra)': 2.8,
  'Green Gram (Moong)': 2.4,
  Sugarcane: 5.8,
};

const SOIL_FACTOR: Record<string, number> = {
  'Black alluvial soil': 1.0,
  'Clay loam': 0.94,
  'Sandy loam': 1.15,
};

const STAGE_MULTIPLIER: Record<IrrigationInput['growthStage'], number> = {
  'Initial / Seedling': 0.72,
  Vegetative: 0.95,
  'Flowering / Reproductive': 1.12,
  Maturity: 0.78,
};

/**
 * Transparent demo irrigation calculation service.
 * Designed to be replaced by FastAPI POST /api/irrigation/calculate/.
 */
export function calculateDemoIrrigation(input: IrrigationInput): IrrigationCalculationResult {
  const baseMm = CROP_BASE_MM_DAY[input.cropType] ?? 4.0;
  const soilMult = SOIL_FACTOR[input.soilType] ?? 1.0;
  const stageMult = STAGE_MULTIPLIER[input.growthStage] ?? 1.0;

  let moistureAdjustment = 1.0;
  if (typeof input.soilMoisturePercent === 'number' && !Number.isNaN(input.soilMoisturePercent)) {
    if (input.soilMoisturePercent >= 70) moistureAdjustment = 0.7;
    else if (input.soilMoisturePercent <= 40) moistureAdjustment = 1.18;
  }

  const grossDailyMm = Number((baseMm * soilMult * stageMult * moistureAdjustment).toFixed(2));
  const effectiveRainMmPerDay = Math.min(grossDailyMm * 0.8, (input.recentRainfallMm * 0.7) / 7);
  const netDailyMm = Math.max(0.8, Number((grossDailyMm - effectiveRainMmPerDay).toFixed(2)));

  // 1 mm over 1 acre (4046.86 m²) = ~4,047 liters
  const litersPerMmPerAcre = 4047;
  const dailyLiters = Math.round(netDailyMm * input.farmAreaAcres * litersPerMmPerAcre);
  const baselineDailyLiters = Math.round(grossDailyMm * input.farmAreaAcres * litersPerMmPerAcre);
  const weeklyLiters = dailyLiters * 7;
  const rainOffsetLiters = Math.max(0, (baselineDailyLiters - dailyLiters) * 7);

  // Assume ~605 L/min system flow for 6.5-acre drip network scaled linearly by acreage
  const flowRateLpm = Math.max(220, Math.round(input.farmAreaAcres * 93));
  const durationMinutesPerCycle = Math.max(15, Math.round((dailyLiters * 2) / flowRateLpm));

  let suggestedFrequency = 'Every 2 days (Drip morning cycle)';
  if (input.recentRainfallMm >= 20) {
    suggestedFrequency = 'Pause 2–3 days · Resume every 3rd day after rain';
  } else if (input.soilType === 'Sandy loam') {
    suggestedFrequency = 'Daily light drip pulse (high drainage)';
  }

  const forecastRainByDay = [
    { day: 'Sat', rainMm: 0 },
    { day: 'Sun', rainMm: 0 },
    { day: 'Mon', rainMm: 8 },
    { day: 'Tue', rainMm: 14 },
    { day: 'Wed', rainMm: 0 },
    { day: 'Thu', rainMm: 0 },
    { day: 'Fri', rainMm: 0 },
  ];

  const dailyBreakdown = forecastRainByDay.map((d) => {
    const rainOffset = d.rainMm > 0 ? Math.min(baselineDailyLiters, Math.round(d.rainMm * input.farmAreaAcres * 2800)) : 0;
    return {
      day: d.day,
      baselineLiters: baselineDailyLiters,
      recommendedLiters: Math.max(0, dailyLiters - rainOffset),
      rainMm: d.rainMm,
    };
  });

  return {
    dailyWaterMm: netDailyMm,
    dailyLiters,
    weeklyLiters,
    suggestedFrequency,
    durationMinutesPerCycle,
    rainOffsetLiters,
    assumptionsNote: `Demo estimate for ${input.location}: uses 4,047 L/mm/acre conversion, crop Kc (${baseMm} mm/day base), ${input.soilType} retention (${soilMult}x), and 70% effective rainfall credit.`,
    dailyBreakdown,
  };
}
