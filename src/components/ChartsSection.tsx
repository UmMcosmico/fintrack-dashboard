import { useState } from 'react';
import { CATEGORY_COLORS, type Category, type Transaction } from '../types';
import { formatBRL, formatMonthLabel } from '../utils/format';

interface ChartsSectionProps {
  allTransactions: Transaction[];
  filteredTransactions: Transaction[];
  selectedCategory: 'all' | Category;
  onSelectCategory: (category: Category) => void;
}

export function ChartsSection({
  allTransactions,
  filteredTransactions,
  selectedCategory,
  onSelectCategory,
}: ChartsSectionProps) {
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);
  const [hoveredCat, setHoveredCat] = useState<Category | null>(null);

  // Agrupamento mensal (últimos 6 meses com dados)
  const monthlyMap = new Map<string, { income: number; expense: number }>();
  for (const tx of allTransactions) {
    const ym = tx.date.slice(0, 7);
    const entry = monthlyMap.get(ym) ?? { income: 0, expense: 0 };
    if (tx.type === 'income') entry.income += tx.amount;
    else entry.expense += tx.amount;
    monthlyMap.set(ym, entry);
  }
  const monthlyData = Array.from(monthlyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6)
    .map(([ym, vals]) => ({ ym, label: formatMonthLabel(ym), ...vals }));

  const maxMonthly = Math.max(
    1,
    ...monthlyData.flatMap((d) => [d.income, d.expense])
  );

  // Despesas por categoria (no filtro atual)
  const catMap = new Map<Category, number>();
  for (const tx of filteredTransactions) {
    if (tx.type === 'expense') {
      catMap.set(tx.category, (catMap.get(tx.category) ?? 0) + tx.amount);
    }
  }
  const categoryData = Array.from(catMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([category, amount]) => ({ category, amount }));
  const totalExpenses = categoryData.reduce((acc, item) => acc + item.amount, 0);

  // Donut SVG geometry
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-5">
      {/* Gráfico de Barras Mensal */}
      <div className="rounded-2xl border border-slate-800/80 bg-[#0d1222]/85 p-5 lg:col-span-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-white">Receitas vs. Despesas</h2>
            <p className="text-xs text-slate-400">Evolução mensal consolidada</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Receitas
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" /> Despesas
            </span>
          </div>
        </div>

        {monthlyData.length === 0 ? (
          <div className="flex h-52 items-center justify-center text-sm text-slate-500">
            Adicione transações para visualizar a evolução mensal.
          </div>
        ) : (
          <div className="mt-6 flex h-52 items-end justify-around gap-3 pt-4">
            {monthlyData.map((item) => {
              const incH = Math.max(4, Math.round((item.income / maxMonthly) * 150));
              const expH = Math.max(4, Math.round((item.expense / maxMonthly) * 150));
              const isHovered = hoveredMonth === item.ym;

              return (
                <div
                  key={item.ym}
                  onMouseEnter={() => setHoveredMonth(item.ym)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  className="relative flex flex-1 flex-col items-center gap-2"
                >
                  {isHovered && (
                    <div className="pointer-events-none absolute -top-14 z-10 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900/95 px-2.5 py-1.5 text-[11px] shadow-xl">
                      <p className="font-semibold text-emerald-300">+ {formatBRL(item.income)}</p>
                      <p className="font-semibold text-rose-300">- {formatBRL(item.expense)}</p>
                    </div>
                  )}
                  <div className="flex items-end gap-1.5">
                    <div
                      style={{ height: `${incH}px` }}
                      className="w-5 rounded-t-md bg-gradient-to-t from-emerald-600/80 to-emerald-400 transition-all duration-300 sm:w-7"
                    />
                    <div
                      style={{ height: `${expH}px` }}
                      className="w-5 rounded-t-md bg-gradient-to-t from-rose-600/80 to-rose-400 transition-all duration-300 sm:w-7"
                    />
                  </div>
                  <span className="text-[11px] font-medium text-slate-400">{item.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Gráfico Donut por Categoria */}
      <div className="rounded-2xl border border-slate-800/80 bg-[#0d1222]/85 p-5 lg:col-span-2">
        <h2 className="text-base font-semibold text-white">Despesas por Categoria</h2>
        <p className="text-xs text-slate-400">
          Clique em uma categoria para ver suas transações
        </p>

        {categoryData.length === 0 ? (
          <div className="flex h-52 items-center justify-center text-sm text-slate-500">
            Nenhuma despesa neste filtro.
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
              <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="#182038"
                  strokeWidth="16"
                />
                {categoryData.map((item) => {
                  const percent = item.amount / totalExpenses;
                  const dashLength = percent * circumference;
                  const dashOffset = -cumulativePercent * circumference;
                  cumulativePercent += percent;
                  const isActive = hoveredCat === item.category || selectedCategory === item.category;

                  return (
                    <circle
                      key={item.category}
                      cx="75"
                      cy="75"
                      r={radius}
                      fill="none"
                      stroke={CATEGORY_COLORS[item.category]}
                      strokeWidth={isActive ? 20 : 16}
                      strokeDasharray={`${dashLength} ${circumference}`}
                      strokeDashoffset={dashOffset}
                      className="cursor-pointer transition-all duration-200"
                      onMouseEnter={() => setHoveredCat(item.category)}
                      onMouseLeave={() => setHoveredCat(null)}
                      onClick={() => onSelectCategory(item.category)}
                    />
                  );
                })}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] uppercase tracking-wider text-slate-400">
                  {hoveredCat ?? 'Total'}
                </span>
                <span className="text-sm font-bold text-white">
                  {formatBRL(
                    hoveredCat ? (catMap.get(hoveredCat) ?? 0) : totalExpenses
                  )}
                </span>
              </div>
            </div>

            <ul className="w-full space-y-2 text-xs">
              {categoryData.slice(0, 6).map((item) => {
                const pct = Math.round((item.amount / totalExpenses) * 100);
                const isSelected = selectedCategory === item.category;
                return (
                  <li
                    key={item.category}
                    onMouseEnter={() => setHoveredCat(item.category)}
                    onMouseLeave={() => setHoveredCat(null)}
                    onClick={() => onSelectCategory(item.category)}
                    className={`flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 transition ${
                      isSelected
                        ? 'bg-indigo-500/20 ring-1 ring-indigo-500/50'
                        : 'hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-slate-200">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: CATEGORY_COLORS[item.category] }}
                      />
                      {item.category}
                    </span>
                    <span className="font-mono text-slate-400">{pct}%</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
