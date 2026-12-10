import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Pencil,
  PiggyBank,
  Plus,
  Target,
  Trash2,
} from 'lucide-react';
import {
  CATEGORY_COLORS,
  type Category,
  type CategoryBudget,
  type SavingsGoal,
  type Transaction,
} from '../types';
import { formatBRL, formatDateBR, formatMonthLabel } from '../utils/format';

interface BudgetPanelProps {
  budgets: CategoryBudget[];
  goals: SavingsGoal[];
  monthlyTransactions: Transaction[];
  referenceMonth: string;
  activeTab: 'budgets' | 'goals';
  onTabChange: (tab: 'budgets' | 'goals') => void;
  onAddBudget: () => void;
  onEditBudget: (budget: CategoryBudget) => void;
  onDeleteBudget: (category: Category) => void;
  onAddGoal: () => void;
  onEditGoal: (goal: SavingsGoal) => void;
  onDeleteGoal: (id: string) => void;
  onDepositGoal: (id: string, amount: number) => void;
}

export function BudgetPanel({
  budgets,
  goals,
  monthlyTransactions,
  referenceMonth,
  activeTab,
  onTabChange,
  onAddBudget,
  onEditBudget,
  onDeleteBudget,
  onAddGoal,
  onEditGoal,
  onDeleteGoal,
  onDepositGoal,
}: BudgetPanelProps) {
  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositValue, setDepositValue] = useState('');

  function submitDeposit(goalId: string) {
    const val = Number(depositValue.replace(',', '.'));
    if (!Number.isNaN(val) && val > 0) {
      onDepositGoal(goalId, val);
    }
    setDepositGoalId(null);
    setDepositValue('');
  }

  return (
    <section className="rounded-2xl border border-slate-800/80 bg-[#0d1222]/85 p-5">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl bg-[#090d18] p-1">
            <button
              type="button"
              onClick={() => onTabChange('budgets')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === 'budgets'
                  ? 'bg-indigo-600/25 text-indigo-300 ring-1 ring-indigo-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Target className="h-3.5 w-3.5" /> Orçamento Mensal
            </button>
            <button
              type="button"
              onClick={() => onTabChange('goals')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === 'goals'
                  ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <PiggyBank className="h-3.5 w-3.5" /> Objetivos ({goals.length})
            </button>
          </div>

          {activeTab === 'budgets' && referenceMonth && (
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-[11px] text-slate-300">
              <Calendar className="h-3 w-3 text-indigo-400" />
              Referência: {formatMonthLabel(referenceMonth)}
            </span>
          )}
        </div>

        {activeTab === 'budgets' ? (
          <button
            type="button"
            onClick={onAddBudget}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/25"
          >
            <Plus className="h-3.5 w-3.5" /> Nova Meta Mensal
          </button>
        ) : (
          <button
            type="button"
            onClick={onAddGoal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/25"
          >
            <Plus className="h-3.5 w-3.5" /> Novo Objetivo
          </button>
        )}
      </div>

      {activeTab === 'budgets' ? (
        budgets.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            Nenhuma meta mensal cadastrada. Clique em &quot;Nova Meta Mensal&quot; para começar.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            {budgets.map((budget) => {
              const spent = monthlyTransactions
                .filter((t) => t.type === 'expense' && t.category === budget.category)
                .reduce((acc, t) => acc + t.amount, 0);
              const rawPct = Math.round((spent / budget.limit) * 100);
              const pct = Math.min(100, rawPct);
              const overLimit = spent > budget.limit;
              const warning = !overLimit && rawPct >= 80;

              return (
                <div
                  key={budget.category}
                  className="group rounded-xl border border-slate-800 bg-[#0a0f1d] p-3.5 transition hover:border-slate-700"
                >
                  <div className="flex items-center justify-between gap-1 text-xs">
                    <span className="font-medium text-slate-200">{budget.category}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditBudget(budget)}
                        className="rounded p-1 text-slate-500 transition hover:bg-slate-800 hover:text-indigo-300"
                        title="Editar limite"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBudget(budget.category)}
                        className="rounded p-1 text-slate-500 transition hover:bg-slate-800 hover:text-rose-400"
                        title="Remover meta"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-1 flex items-center justify-between text-[11px]">
                    {overLimit ? (
                      <span className="flex items-center gap-1 font-semibold text-rose-400">
                        <AlertTriangle className="h-3 w-3" /> Excedido ({rawPct}%)
                      </span>
                    ) : (
                      <span className="font-mono text-slate-400">{rawPct}% usado</span>
                    )}
                  </div>

                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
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
        )
      ) : goals.length === 0 ? (
        <div className="py-8 text-center text-sm text-slate-500">
          Nenhum objetivo criado ainda (ex.: Viagem, Reserva de Emergência). Clique em &quot;Novo
          Objetivo&quot;!
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => {
            const pct = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
            const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
            const reached = goal.savedAmount >= goal.targetAmount;

            return (
              <div
                key={goal.id}
                className="rounded-xl border border-slate-800 bg-[#0a0f1d] p-4 transition hover:border-slate-700"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-white">{goal.title}</h3>
                    {goal.deadline && (
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Prazo: {formatDateBR(goal.deadline)}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditGoal(goal)}
                      className="rounded p-1 text-slate-500 transition hover:bg-slate-800 hover:text-indigo-300"
                      title="Editar objetivo"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(goal.id)}
                      className="rounded p-1 text-slate-500 transition hover:bg-slate-800 hover:text-rose-400"
                      title="Excluir objetivo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-lg font-bold text-white">
                    {formatBRL(goal.savedAmount)}
                  </span>
                  <span className="font-mono text-xs text-slate-400">
                    {pct}% de {formatBRL(goal.targetAmount)}
                  </span>
                </div>

                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: reached ? '#34d399' : goal.color,
                    }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">
                    {reached ? 'Meta concluída!' : `Faltam ${formatBRL(remaining)}`}
                  </span>

                  {depositGoalId === goal.id ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.01"
                        min="1"
                        autoFocus
                        placeholder="R$"
                        value={depositValue}
                        onChange={(e) => setDepositValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') submitDeposit(goal.id);
                          if (e.key === 'Escape') setDepositGoalId(null);
                        }}
                        className="w-20 rounded-lg border border-slate-700 bg-[#090d18] px-2 py-1 text-xs text-white outline-none focus:border-cyan-500"
                      />
                      <button
                        type="button"
                        onClick={() => submitDeposit(goal.id)}
                        className="rounded-lg bg-cyan-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-cyan-500"
                      >
                        OK
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setDepositGoalId(goal.id);
                        setDepositValue('');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-300 transition hover:bg-cyan-500/20"
                    >
                      <Plus className="h-3 w-3" /> Aportar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
