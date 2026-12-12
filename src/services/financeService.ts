import type { FinanceCalculationResult, FinanceCalculatorInput } from '../types';

/**
 * Pure financial estimation calculator.
 * Designed to align with FastAPI POST /api/finance/calculate/.
 */
export function calculateDemoFinance(input: FinanceCalculatorInput): FinanceCalculationResult {
  const totalCost =
    Math.max(0, input.seedExpenses) +
    Math.max(0, input.fertilizerExpenses) +
    Math.max(0, input.labourCosts) +
    Math.max(0, input.irrigationCosts) +
    Math.max(0, input.otherExpenses);

  const estimatedRevenue =
    Math.max(0, input.expectedYieldQuintals) * Math.max(0, input.expectedMarketPriceInr);
  const estimatedProfit = estimatedRevenue - totalCost;
  const costPerAcre =
    input.farmAreaAcres > 0 ? Math.round(totalCost / input.farmAreaAcres) : 0;
  const roiPercent =
    totalCost > 0 ? Math.round((estimatedProfit / totalCost) * 100) : 0;

  return {
    totalCost,
    estimatedRevenue,
    estimatedProfit,
    costPerAcre,
    roiPercent,
    breakdown: [
      { name: 'Labour', value: Math.max(0, input.labourCosts), color: '#14532D' },
      { name: 'Fertilizers', value: Math.max(0, input.fertilizerExpenses), color: '#22C55E' },
      { name: 'Irrigation & Power', value: Math.max(0, input.irrigationCosts), color: '#2563EB' },
      { name: 'Seeds', value: Math.max(0, input.seedExpenses), color: '#F59E0B' },
      { name: 'Other Inputs', value: Math.max(0, input.otherExpenses), color: '#64748B' },
    ].filter((item) => item.value > 0),
  };
}
