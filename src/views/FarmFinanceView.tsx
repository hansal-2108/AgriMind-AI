import React, { useMemo, useState } from 'react';
import { Download, Plus, X } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { calculateDemoFinance } from '../services/financeService';
import type { FarmAppState, FinanceCalculatorInput, FinanceEntry } from '../types';

interface FarmFinanceViewProps {
  state: FarmAppState;
  onUpdateCalculator: (calc: FinanceCalculatorInput) => void;
  onAddEntry: (entry: Omit<FinanceEntry, 'id'>) => void;
  onDeleteEntry: (id: string) => void;
}

export const FarmFinanceView: React.FC<FarmFinanceViewProps> = ({
  state,
  onUpdateCalculator,
  onAddEntry,
  onDeleteEntry,
}) => {
  const calc = state.financeCalculator;
  const result = useMemo(() => calculateDemoFinance(calc), [calc]);

  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [showForm, setShowForm] = useState(false);
  const [entryForm, setEntryForm] = useState<Omit<FinanceEntry, 'id'>>({
    date: '2026-09-04',
    category: 'Fertilizers',
    description: '',
    plotName: 'Field A1 & B1',
    type: 'expense',
    amountInr: 4500,
  });

  const revenueVsExpenseData = useMemo(
    () => [
      { name: 'Total Cost (Est.)', amount: result.totalCost, fill: '#D97706' },
      { name: 'Revenue (Est.)', amount: result.estimatedRevenue, fill: '#14532D' },
      {
        name: result.estimatedProfit >= 0 ? 'Net Profit (Est.)' : 'Net Loss (Est.)',
        amount: Math.abs(result.estimatedProfit),
        fill: result.estimatedProfit >= 0 ? '#22C55E' : '#BA1A1A',
      },
    ],
    [result],
  );

  const filteredEntries = useMemo(() => {
    if (filterCategory === 'All') return state.financeEntries;
    return state.financeEntries.filter((e) => e.category === filterCategory);
  }, [state.financeEntries, filterCategory]);

  const handleCreateEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryForm.description.trim() || entryForm.amountInr <= 0) return;
    onAddEntry({ ...entryForm, description: entryForm.description.trim() });
    setEntryForm({
      date: '2026-09-04',
      category: 'Fertilizers',
      description: '',
      plotName: 'Field A1 & B1',
      type: 'expense',
      amountInr: 4500,
    });
    setShowForm(false);
  };

  const handleDownloadReport = () => {
    const summaryLines = [
      `AgriMind AI — Financial Estimate Report (${state.profile.farmName})`,
      `Note: All financial figures below are illustrative estimates.`,
      `Crop,${calc.crop}`,
      `Farm Area (Acres),${calc.farmAreaAcres}`,
      `Seed Expenses (INR),${calc.seedExpenses}`,
      `Fertilizer Expenses (INR),${calc.fertilizerExpenses}`,
      `Labour Costs (INR),${calc.labourCosts}`,
      `Irrigation Costs (INR),${calc.irrigationCosts}`,
      `Other Expenses (INR),${calc.otherExpenses}`,
      `Total Estimated Cost (INR),${result.totalCost}`,
      `Expected Yield (Quintals),${calc.expectedYieldQuintals}`,
      `Expected Market Price (INR/Qtl),${calc.expectedMarketPriceInr}`,
      `Estimated Revenue (INR),${result.estimatedRevenue}`,
      `Estimated Profit/Loss (INR),${result.estimatedProfit}`,
      '',
      'Ledger Entries',
      'Date,Type,Category,Plot,Description,Amount_INR',
      ...state.financeEntries.map(
        (e) =>
          `${e.date},${e.type},${e.category},"${e.plotName.replace(/"/g, '""')}","${e.description.replace(/"/g, '""')}",${e.amountInr}`,
      ),
    ];
    const blob = new Blob([summaryLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'agrimind-financial-estimate-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-[24px] leading-8 font-semibold text-on-surface">
              Farm Financial Analytics
            </h1>
            <span className="px-2.5 py-0.5 rounded bg-warning-container text-on-warning-container text-[11px] font-medium">
              All Figures Are Estimates
            </span>
          </div>
          <p className="text-[14px] text-on-surface-variant mt-0.5">
            Adjust cultivation costs, yield, and expected mandi price to evaluate estimated profit or loss.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-outline-variant bg-surface-container-lowest text-[13px] font-medium text-on-surface hover:bg-surface-container-low whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download Report</span>
          </button>
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary text-[13px] font-medium hover:bg-primary/90 whitespace-nowrap shrink-0"
          >
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{showForm ? 'Cancel' : 'Add Ledger Entry'}</span>
          </button>
        </div>
      </section>

      {/* Summary KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm">
          <span className="text-[12px] font-medium text-on-surface-variant block">
            Total Cultivation Cost (Estimate)
          </span>
          <p className="font-headline text-[24px] font-semibold text-on-surface tabular-nums mt-1">
            ₹{result.totalCost.toLocaleString('en-IN')}
          </p>
          <span className="text-[12px] text-on-surface-variant tabular-nums">
            ~₹{result.costPerAcre.toLocaleString('en-IN')} / acre
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm">
          <span className="text-[12px] font-medium text-on-surface-variant block">
            Estimated Revenue
          </span>
          <p className="font-headline text-[24px] font-semibold text-on-surface tabular-nums mt-1">
            ₹{result.estimatedRevenue.toLocaleString('en-IN')}
          </p>
          <span className="text-[12px] text-on-surface-variant tabular-nums">
            {calc.expectedYieldQuintals} Qtl × ₹{calc.expectedMarketPriceInr.toLocaleString('en-IN')}/qtl
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm">
          <span className="text-[12px] font-medium text-on-surface-variant block">
            {result.estimatedProfit >= 0
              ? 'Estimated Net Profit'
              : 'Estimated Net Loss'}
          </span>
          <p
            className={`font-headline text-[24px] font-semibold tabular-nums mt-1 ${
              result.estimatedProfit >= 0 ? 'text-primary' : 'text-error'
            }`}
          >
            {result.estimatedProfit < 0 ? '-' : ''}₹
            {Math.abs(result.estimatedProfit).toLocaleString('en-IN')}
          </p>
          <span className="text-[12px] text-on-surface-variant tabular-nums">
            Est. ROI: {result.roiPercent}% (subject to yield &amp; price)
          </span>
        </article>
      </section>

      {/* Calculator Inputs + Pie & Bar Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-3.5">
          <h2 className="font-headline text-[18px] font-semibold text-on-surface">
            Editable Financial Assumptions
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="fc-crop">
                Crop
              </label>
              <input
                id="fc-crop"
                type="text"
                value={calc.crop}
                onChange={(e) => onUpdateCalculator({ ...calc, crop: e.target.value })}
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="fc-area">
                Farm Area (Acres)
              </label>
              <input
                id="fc-area"
                type="number"
                step="0.5"
                min="0.5"
                value={calc.farmAreaAcres}
                onChange={(e) =>
                  onUpdateCalculator({ ...calc, farmAreaAcres: Math.max(0.5, Number(e.target.value)) })
                }
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="fc-seed">
                Seed Expenses (₹)
              </label>
              <input
                id="fc-seed"
                type="number"
                min="0"
                value={calc.seedExpenses}
                onChange={(e) =>
                  onUpdateCalculator({ ...calc, seedExpenses: Math.max(0, Number(e.target.value)) })
                }
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="fc-fert">
                Fertilizer Expenses (₹)
              </label>
              <input
                id="fc-fert"
                type="number"
                min="0"
                value={calc.fertilizerExpenses}
                onChange={(e) =>
                  onUpdateCalculator({
                    ...calc,
                    fertilizerExpenses: Math.max(0, Number(e.target.value)),
                  })
                }
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="fc-lab">
                Labour Costs (₹)
              </label>
              <input
                id="fc-lab"
                type="number"
                min="0"
                value={calc.labourCosts}
                onChange={(e) =>
                  onUpdateCalculator({ ...calc, labourCosts: Math.max(0, Number(e.target.value)) })
                }
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="fc-irr">
                Irrigation Costs (₹)
              </label>
              <input
                id="fc-irr"
                type="number"
                min="0"
                value={calc.irrigationCosts}
                onChange={(e) =>
                  onUpdateCalculator({
                    ...calc,
                    irrigationCosts: Math.max(0, Number(e.target.value)),
                  })
                }
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="fc-oth">
                Other Exp. (₹)
              </label>
              <input
                id="fc-oth"
                type="number"
                min="0"
                value={calc.otherExpenses}
                onChange={(e) =>
                  onUpdateCalculator({ ...calc, otherExpenses: Math.max(0, Number(e.target.value)) })
                }
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[13px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="fc-yld">
                Est. Yield (Qtl)
              </label>
              <input
                id="fc-yld"
                type="number"
                min="0"
                step="0.5"
                value={calc.expectedYieldQuintals}
                onChange={(e) =>
                  onUpdateCalculator({
                    ...calc,
                    expectedYieldQuintals: Math.max(0, Number(e.target.value)),
                  })
                }
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[13px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-on-surface-variant" htmlFor="fc-prc">
                Price (₹/Qtl)
              </label>
              <input
                id="fc-prc"
                type="number"
                min="0"
                value={calc.expectedMarketPriceInr}
                onChange={(e) =>
                  onUpdateCalculator({
                    ...calc,
                    expectedMarketPriceInr: Math.max(0, Number(e.target.value)),
                  })
                }
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[13px] tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Charts Column */}
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
          <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-3">
            <h3 className="font-headline text-[16px] font-semibold text-on-surface">
              Cost Breakdown (Estimate)
            </h3>
            <div className="w-full h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={result.breakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={78}
                    paddingAngle={2}
                  >
                    {result.breakdown.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, '']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="flex flex-col gap-1.5 text-[12px]">
              {result.breakdown.map((b) => (
                <li key={b.name} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-on-surface">
                    <span
                      className="w-2.5 h-2.5 rounded-sm inline-block"
                      style={{ backgroundColor: b.color }}
                    />
                    <span>{b.name}</span>
                  </span>
                  <span className="tabular-nums font-medium text-on-surface">
                    ₹{b.value.toLocaleString('en-IN')}
                  </span>
                </li>
              ))}
            </ul>
          </article>

          <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-3">
            <h3 className="font-headline text-[16px] font-semibold text-on-surface">
              Revenue vs Expense (Estimate)
            </h3>
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={revenueVsExpenseData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="4 4" stroke="#DCE5DA" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#404941', fontSize: 11 }} tickLine={false} />
                  <YAxis
                    tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`}
                    tick={{ fill: '#404941', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Estimate']} />
                  <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                    {revenueVsExpenseData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreateEntry}
          className="bg-surface-container-lowest border border-outline-variant rounded-lg p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <div className="flex flex-col gap-1">
            <label className="text-[12px] text-on-surface-variant" htmlFor="fin-date">
              Date
            </label>
            <input
              id="fin-date"
              type="date"
              value={entryForm.date}
              onChange={(e) => setEntryForm((f) => ({ ...f, date: e.target.value }))}
              className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[13px]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] text-on-surface-variant" htmlFor="fin-type">
              Type
            </label>
            <select
              id="fin-type"
              value={entryForm.type}
              onChange={(e) =>
                setEntryForm((f) => ({ ...f, type: e.target.value as 'expense' | 'income' }))
              }
              className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[13px]"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] text-on-surface-variant" htmlFor="fin-cat">
              Category
            </label>
            <select
              id="fin-cat"
              value={entryForm.category}
              onChange={(e) =>
                setEntryForm((f) => ({ ...f, category: e.target.value as FinanceEntry['category'] }))
              }
              className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[13px]"
            >
              <option>Seeds</option>
              <option>Fertilizers</option>
              <option>Crop Protection</option>
              <option>Drip &amp; Power</option>
              <option>Labour</option>
              <option>Harvest Sale</option>
            </select>
          </div>
          <div className="flex flex-col gap-1 lg:col-span-2">
            <label className="text-[12px] text-on-surface-variant" htmlFor="fin-desc">
              Description
            </label>
            <input
              id="fin-desc"
              type="text"
              required
              placeholder="e.g., Micronutrient foliar spray"
              value={entryForm.description}
              onChange={(e) => setEntryForm((f) => ({ ...f, description: e.target.value }))}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-[13px]"
            />
          </div>
          <div className="flex gap-2 items-end">
            <div className="flex flex-col gap-1 flex-1">
              <label className="text-[12px] text-on-surface-variant" htmlFor="fin-amt">
                Amount (₹)
              </label>
              <input
                id="fin-amt"
                type="number"
                min="1"
                required
                value={entryForm.amountInr}
                onChange={(e) => setEntryForm((f) => ({ ...f, amountInr: Number(e.target.value) }))}
                className="rounded border border-outline-variant bg-surface px-2.5 py-2 text-[13px] tabular-nums w-full"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary text-[13px] font-medium hover:bg-primary/90 whitespace-nowrap"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {/* Ledger Table */}
      <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-headline text-[18px] font-semibold text-on-surface">
            Sample Expense &amp; Harvest Ledger
          </h2>
          <div className="flex flex-wrap items-center gap-1 bg-surface-container-low p-1 rounded">
            {['All', 'Seeds', 'Fertilizers', 'Labour', 'Drip & Power', 'Crop Protection'].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={`px-2.5 py-1 rounded text-[12px] font-medium whitespace-nowrap transition-colors ${
                    filterCategory === cat
                      ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {cat}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-outline-variant/60 text-on-surface-variant text-[12px]">
                <th className="py-2.5 pr-3 font-medium">Date</th>
                <th className="py-2.5 pr-3 font-medium">Category</th>
                <th className="py-2.5 pr-3 font-medium">Description</th>
                <th className="py-2.5 pr-3 font-medium text-right">Amount</th>
                <th className="py-2.5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40">
              {filteredEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-surface-container-low/50">
                  <td className="py-3 pr-3 tabular-nums text-on-surface-variant whitespace-nowrap">
                    {entry.date}
                  </td>
                  <td className="py-3 pr-3 font-medium text-on-surface whitespace-nowrap">
                    {entry.category}
                  </td>
                  <td className="py-3 pr-3 text-on-surface-variant">{entry.description}</td>
                  <td
                    className={`py-3 pr-3 text-right font-semibold tabular-nums whitespace-nowrap ${
                      entry.type === 'income' ? 'text-success' : 'text-on-surface'
                    }`}
                  >
                    {entry.type === 'income' ? '+' : ''}₹{entry.amountInr.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      className="text-[12px] text-error hover:underline"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
};
