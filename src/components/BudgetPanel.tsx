import { AlertTriangle } from 'lucide-react';
import { CATEGORY_COLORS, type CategoryBudget, type Transaction } from '../types';
import { formatBRL } from '../utils/format';

interface BudgetPanelProps {
  budgets: CategoryBudget[];
  filteredTransactions: Transaction[];
}

export function BudgetPanel({ budgets, filteredTransactions }: BudgetPanelProps) {
  return (
    <section className="rounded-2xl border border-slate-800/80 bg-[#0d1222]/85 p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">Metas de Orçamento</h2>
          <p className="text-xs text-slate-400">
            Acompanhamento de gastos por categoria no período filtrado
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        {budgets.map((budget) => {
          const spent = filteredTransactions
            .filter((t) => t.type === 'expense' && t.category === budget.category)
            .reduce((acc, t) => acc + t.amount, 0);
          const pct = Math.min(100, Math.round((spent / budget.limit) * 100));
          const overLimit = spent > budget.limit;
          const warning = !overLimit && pct >= 80;

          return (
            <div
              key={budget.category}
              className="rounded-xl border border-slate-800 bg-[#0a0f1d] p-3.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">{budget.category}</span>
                {overLimit ? (
                  <span className="flex items-center gap-1 font-semibold text-rose-400">
                    <AlertTriangle className="h-3.5 w-3.5" /> Excedido
                  </span>
                ) : (
                  <span className="font-mono text-slate-400">{pct}%</span>
                )}
              </div>

              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: overLimit
                      ? '#f43f5e'
                      : warning
                        ? '#f59e0b'
                        : CATEGORY_COLORS[budget.category],
                  }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                <span>{formatBRL(spent)}</span>
                <span>de {formatBRL(budget.limit)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
