import { calculateDemoCropRecommendations } from './cropAdvisorService';
import { calculateDemoFinance } from './financeService';
import { calculateDemoIrrigation } from './irrigationService';
import type { FarmAppState, LanguageCode } from '../types';

/**
 * Contextual mock AI Farm Manager service.
 * Structured to be replaced by FastAPI POST /api/agent/chat/ (server-side Gemini API).
 */
export async function generateMockAgentReply(
  question: string,
  state: FarmAppState,
  language: LanguageCode,
): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 600));

  const q = question.toLowerCase();
  const latestScreening = state.screenings[0];
  const finance = calculateDemoFinance(state.financeCalculator);
  const irrigation = calculateDemoIrrigation({
    cropType: state.profile.currentCrop,
    farmAreaAcres: state.profile.totalAcres,
    soilType: state.profile.soilType,
    growthStage: 'Flowering / Reproductive',
    soilMoisturePercent: 60,
    location: state.profile.location,
    recentRainfallMm: 22,
  });

  const prefix =
    language === 'gu'
      ? '(ગુજરાતી સારાંશ) '
      : language === 'hi'
        ? '(हिन्दी सारांश) '
        : '';

  if (q.includes('crop') || q.includes('soil') || q.includes('rabi')) {
    const recs = calculateDemoCropRecommendations({
      nitrogen: state.soil.nitrogen,
      phosphorus: state.soil.phosphorus,
      potassium: state.soil.potassium,
      temperature: 23,
      humidity: 55,
      ph: state.soil.ph,
      rainfall: 320,
      farmAreaAcres: state.profile.totalAcres,
    });
    const top = recs[0];
    return `${prefix}Based on your saved soil metrics (N: ${state.soil.nitrogen}, P: ${state.soil.phosphorus}, K: ${state.soil.potassium} kg/ha, pH ${state.soil.ph.toFixed(1)}), the top demo match for upcoming Rabi planting is ${top.cropName} (${top.variety}) with a ${top.suitabilityScore}% suitability score, followed by ${recs[1].cropName} (${recs[1].suitabilityScore}%). Note: These are rule-based prototype estimates.`;
  }

  if (q.includes('water') || q.includes('irrigat') || q.includes('rain')) {
    return `${prefix}For ${state.profile.totalAcres} acres of ${state.profile.currentCrop} (${state.profile.cropStage}), the estimated net water need is ${irrigation.dailyWaterMm} mm/day (~${irrigation.dailyLiters.toLocaleString('en-IN')} L/day). With 22 mm of rain forecast on Mon–Tue, pausing drip cycles saves ~${irrigation.rainOffsetLiters.toLocaleString('en-IN')} L this week.`;
  }

  if (q.includes('health') || q.includes('disease') || q.includes('leaf') || q.includes('spot')) {
    if (!latestScreening) {
      return `${prefix}No leaf screenings have been logged yet. Open Crop Health to upload a photo or test a sample cotton leaf.`;
    }
    return `${prefix}Your latest screening (${latestScreening.plotName}, ${latestScreening.dateLabel}) recorded "${latestScreening.predictedClass}" with a health score of ${latestScreening.healthScore}/100 (${latestScreening.confidencePercent}% demo confidence). Recommended next step: ${latestScreening.suggestedNextSteps[0]} Always verify with a local KVK agronomist.`;
  }

  if (q.includes('profit') || q.includes('cost') || q.includes('finance') || q.includes('budget') || q.includes('revenue')) {
    return `${prefix}Current Kharif estimates for ${state.financeCalculator.crop}: Total Estimated Cost is ₹${finance.totalCost.toLocaleString('en-IN')}, Estimated Revenue is ₹${finance.estimatedRevenue.toLocaleString('en-IN')} (at ₹${state.financeCalculator.expectedMarketPriceInr.toLocaleString('en-IN')}/qtl), yielding an Estimated Net Profit of ₹${finance.estimatedProfit.toLocaleString('en-IN')} (~${finance.roiPercent}% ROI before harvest contingencies).`;
  }

  if (q.includes('week') || q.includes('action') || q.includes('do')) {
    return `${prefix}Suggested priorities for ${state.profile.farmName} this week:\n1. Pause Monday & Tuesday drip irrigation due to 22 mm expected showers.\n2. Inspect Field B1 (Canal Side) lower leaves for early Alternaria spots as humidity rises.\n3. Clear the drainage channel along Field D1 (South Ridge Bajra) to prevent waterlogging.\n4. Track Rajkot APMC cotton rates (currently ₹7,420/qtl in sample data).`;
  }

  return `${prefix}I checked ${state.profile.farmName} (${state.profile.totalAcres} acres, ${state.profile.currentCrop}). Estimated water demand is ${irrigation.dailyWaterMm} mm/day, projected cultivation cost is ₹${finance.totalCost.toLocaleString('en-IN')}, and latest crop health score is ${latestScreening?.healthScore ?? 88}/100. Ask specifically about soil crops, irrigation, leaf health, profit, or weekly priorities for detailed estimates.`;
}
