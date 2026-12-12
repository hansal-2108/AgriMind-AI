import type { CropAdvisorInput, CropAdvisorResult } from '../types';

interface CropProfileRule {
  cropName: string;
  variety: string;
  idealN: [number, number];
  idealP: [number, number];
  idealK: [number, number];
  idealTemp: [number, number];
  idealHumidity: [number, number];
  idealPh: [number, number];
  idealRain: [number, number];
  durationDays: number;
  waterDemandMmDay: number;
  expectedYieldQuintalsPerAcre: number;
  suitableConditions: string;
  baseRationale: string;
}

const CROP_PROFILES: CropProfileRule[] = [
  {
    cropName: 'Bt Cotton',
    variety: 'RCH-659 BG II / G.Cot Hy-8',
    idealN: [65, 110],
    idealP: [35, 60],
    idealK: [40, 75],
    idealTemp: [25, 35],
    idealHumidity: [50, 78],
    idealPh: [6.5, 8.0],
    idealRain: [550, 950],
    durationDays: 150,
    waterDemandMmDay: 4.2,
    expectedYieldQuintalsPerAcre: 8.5,
    suitableConditions: 'Warm 25–35°C · pH 6.5–8.0 · Black alluvial / clay loam soil',
    baseRationale: 'Strong match for medium-high nitrogen and black alluvial soils under drip irrigation.',
  },
  {
    cropName: 'Wheat',
    variety: 'Lok-1 / GW-496',
    idealN: [70, 120],
    idealP: [35, 65],
    idealK: [35, 65],
    idealTemp: [15, 25],
    idealHumidity: [40, 68],
    idealPh: [6.2, 7.8],
    idealRain: [250, 550],
    durationDays: 120,
    waterDemandMmDay: 3.4,
    expectedYieldQuintalsPerAcre: 19.5,
    suitableConditions: 'Cool 15–25°C · pH 6.2–7.8 · Well-drained loamy soil',
    baseRationale: 'Ideal Rabi rotation crop utilizing residual nitrogen and balanced phosphorus after Kharif cotton.',
  },
  {
    cropName: 'Groundnut',
    variety: 'GG-20 Bold',
    idealN: [25, 65],
    idealP: [35, 65],
    idealK: [35, 65],
    idealTemp: [24, 34],
    idealHumidity: [50, 75],
    idealPh: [6.0, 7.5],
    idealRain: [450, 800],
    durationDays: 115,
    waterDemandMmDay: 3.6,
    expectedYieldQuintalsPerAcre: 9.8,
    suitableConditions: 'Warm 24–34°C · pH 6.0–7.5 · Friable sandy/alluvial loam',
    baseRationale: 'Performs well in neutral pH with moderate phosphorus and fixes atmospheric nitrogen.',
  },
  {
    cropName: 'Chickpea (Chana)',
    variety: 'GJG-3 / Dahod Yellow',
    idealN: [20, 60],
    idealP: [30, 60],
    idealK: [25, 55],
    idealTemp: [16, 28],
    idealHumidity: [35, 65],
    idealPh: [6.0, 7.8],
    idealRain: [180, 450],
    durationDays: 105,
    waterDemandMmDay: 2.1,
    expectedYieldQuintalsPerAcre: 9.0,
    suitableConditions: 'Mild 16–28°C · pH 6.0–7.8 · Low water requirement',
    baseRationale: 'Drought-tolerant winter pulse suited to lower rainfall and lighter residual nitrogen.',
  },
  {
    cropName: 'Mustard',
    variety: 'GM-3 (Gujarat Mustard)',
    idealN: [50, 95],
    idealP: [30, 55],
    idealK: [25, 55],
    idealTemp: [14, 26],
    idealHumidity: [40, 65],
    idealPh: [6.2, 7.8],
    idealRain: [200, 450],
    durationDays: 115,
    waterDemandMmDay: 2.5,
    expectedYieldQuintalsPerAcre: 8.5,
    suitableConditions: 'Cool 14–26°C · pH 6.2–7.8 · Moderate moisture',
    baseRationale: 'Short winter cycle with solid oilseed returns when soil pH is near neutral.',
  },
  {
    cropName: 'Pearl Millet (Bajra)',
    variety: 'GHB-558',
    idealN: [45, 90],
    idealP: [25, 50],
    idealK: [25, 55],
    idealTemp: [26, 38],
    idealHumidity: [35, 70],
    idealPh: [6.0, 8.2],
    idealRain: [300, 650],
    durationDays: 85,
    waterDemandMmDay: 2.8,
    expectedYieldQuintalsPerAcre: 11.2,
    suitableConditions: 'Hot 26–38°C · pH 6.0–8.2 · Tolerates dry spells',
    baseRationale: 'Fast 85-day grain crop resilient under warm Gujarat temperatures and lower rainfall.',
  },
  {
    cropName: 'Green Gram (Moong)',
    variety: 'GAM-5',
    idealN: [20, 55],
    idealP: [30, 55],
    idealK: [25, 50],
    idealTemp: [24, 35],
    idealHumidity: [45, 75],
    idealPh: [6.2, 7.6],
    idealRain: [300, 600],
    durationDays: 70,
    waterDemandMmDay: 2.4,
    expectedYieldQuintalsPerAcre: 5.5,
    suitableConditions: 'Warm 24–35°C · pH 6.2–7.6 · Short 70-day duration',
    baseRationale: 'Quick-maturing nitrogen-fixing legume ideal for summer/Zaid or intercropping.',
  },
  {
    cropName: 'Castor',
    variety: 'GCH-7',
    idealN: [55, 100],
    idealP: [30, 55],
    idealK: [30, 60],
    idealTemp: [24, 36],
    idealHumidity: [40, 70],
    idealPh: [6.0, 8.0],
    idealRain: [400, 750],
    durationDays: 165,
    waterDemandMmDay: 3.1,
    expectedYieldQuintalsPerAcre: 12.0,
    suitableConditions: 'Warm 24–36°C · pH 6.0–8.0 · Deep alluvial soil',
    baseRationale: 'Deep-rooted industrial oilseed widely grown across Gujarat with moderate irrigation.',
  },
];

function rangeScore(value: number, [min, max]: [number, number], tolerance: number): number {
  if (value >= min && value <= max) return 1;
  const dist = value < min ? min - value : value - max;
  return Math.max(0, 1 - dist / tolerance);
}

/**
 * Transparent rule-based demo recommendation service.
 * Designed to be replaced by FastAPI POST /api/crop/recommend/ (Scikit-learn model).
 */
export function calculateDemoCropRecommendations(input: CropAdvisorInput): CropAdvisorResult[] {
  const scored = CROP_PROFILES.map((crop) => {
    const nScore = rangeScore(input.nitrogen, crop.idealN, 60);
    const pScore = rangeScore(input.phosphorus, crop.idealP, 35);
    const kScore = rangeScore(input.potassium, crop.idealK, 40);
    const tempScore = rangeScore(input.temperature, crop.idealTemp, 12);
    const humScore = rangeScore(input.humidity, crop.idealHumidity, 30);
    const phScore = rangeScore(input.ph, crop.idealPh, 1.8);
    const rainScore = rangeScore(input.rainfall, crop.idealRain, 450);

    const weighted =
      nScore * 0.16 +
      pScore * 0.13 +
      kScore * 0.13 +
      tempScore * 0.18 +
      humScore * 0.1 +
      phScore * 0.16 +
      rainScore * 0.14;

    const suitabilityScore = Math.max(48, Math.min(97, Math.round(weighted * 100)));

    const matchedFactors: string[] = [];
    if (phScore > 0.85) matchedFactors.push(`soil pH ${input.ph.toFixed(1)}`);
    if (tempScore > 0.8) matchedFactors.push(`${input.temperature}°C temperature`);
    if (nScore > 0.8 && pScore > 0.8) matchedFactors.push('NPK balance');
    if (rainScore > 0.8) matchedFactors.push(`${input.rainfall} mm seasonal rainfall`);

    const factorNote =
      matchedFactors.length > 0
        ? `Key alignment: ${matchedFactors.join(', ')} for your ${input.farmAreaAcres} acre farm.`
        : `Moderate alignment across your ${input.farmAreaAcres} acre profile.`;

    return {
      cropName: crop.cropName,
      variety: crop.variety,
      suitabilityScore,
      growingDurationDays: crop.durationDays,
      suitableConditions: crop.suitableConditions,
      explanation: `${crop.baseRationale} ${factorNote}`,
      waterDemandMmDay: crop.waterDemandMmDay,
      expectedYieldQuintalsPerAcre: crop.expectedYieldQuintalsPerAcre,
    };
  });

  return scored.sort((a, b) => b.suitabilityScore - a.suitabilityScore).slice(0, 3);
}
