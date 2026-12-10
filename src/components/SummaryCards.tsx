import { ArrowDownRight, ArrowUpRight, Landmark, PiggyBank, Wallet } from 'lucide-react';
import { formatBRL } from '../utils/format';

export type SummaryCardKey = 'balance' | 'reserved' | 'income' | 'expense' | 'savings';

interface SummaryCardsProps {
  income: number;
  expense: number;
  balance: number;
  goalsSaved: number;
  investmentsTotal: number;
  savingsRate: number;
  activeCard: SummaryCardKey | null;
  onSelectCard: (key: SummaryCardKey) => void;
}

export function SummaryCards({
  income,
  expense,
  balance,
  goalsSaved,
  investmentsTotal,
  savingsRate,
  activeCard,
  onSelectCard,
}: SummaryCardsProps) {
  const reservedTotal = goalsSaved + investmentsTotal;

  const cards: Array<{
    key: SummaryCardKey;
    label: string;
    value: string;
    hint: string;
    icon: typeof Wallet;
    accent: string;
    valueColor: string;
    activeRing: string;
  }> = [
    {
      key: 'balance',
      label: 'Saldo Disponível',
      value: formatBRL(balance),
      hint: balance >= 0 ? 'Livre após despesas e aportes' : 'Atenção: saldo negativo',
      icon: Wallet,
      accent:
        balance >= 0
          ? 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30'
          : 'text-rose-400 bg-rose-500/15 border-rose-500/30',
      valueColor: balance >= 0 ? 'text-white' : 'text-rose-400',
      activeRing: 'border-indigo-500/70 ring-1 ring-indigo-500/40',
    },
    {
      key: 'reserved',
      label: 'Dinheiro Guardado',
      value: formatBRL(reservedTotal),
      hint: `Objetivos ${formatBRL(goalsSaved)} · Invest. ${formatBRL(investmentsTotal)}`,
      icon: Landmark,
      accent: 'text-violet-400 bg-violet-500/15 border-violet-500/30',
      valueColor: 'text-violet-300',
      activeRing: 'border-violet-500/70 ring-1 ring-violet-500/40',
    },
    {
      key: 'income',
      label: 'Receitas',
      value: formatBRL(income),
      hint: 'Entradas registradas',
      icon: ArrowUpRight,
      accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
      valueColor: 'text-emerald-300',
      activeRing: 'border-emerald-500/70 ring-1 ring-emerald-500/40',
    },
    {
      key: 'expense',
      label: 'Despesas',
      value: formatBRL(expense),
      hint: 'Saídas e aportes',
      icon: ArrowDownRight,
      accent: 'text-rose-400 bg-rose-500/15 border-rose-500/30',
      valueColor: 'text-rose-300',
      activeRing: 'border-rose-500/70 ring-1 ring-rose-500/40',
    },
    {
      key: 'savings',
      label: 'Taxa de Economia',
      value: `${savingsRate.toFixed(1)}%`,
      hint: savingsRate >= 20 ? 'Acima da meta de 20%' : 'Meta sugerida: 20%',
      icon: PiggyBank,
      accent: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30',
      valueColor: 'text-cyan-300',
      activeRing: 'border-cyan-500/70 ring-1 ring-cyan-500/40',
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeCard === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectCard(card.key)}
            className={`group cursor-pointer rounded-2xl border bg-[#0d1222]/85 p-5 text-left shadow-lg shadow-black/20 backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-indigo-500/40 ${
              isActive ? card.activeRing : 'border-slate-800/80'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                {card.label}
              </span>
              <div className={`rounded-xl border p-2 ${card.accent}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className={`mt-3 text-2xl font-bold tracking-tight ${card.valueColor}`}>
              {card.value}
            </p>
            <div className="mt-1 flex items-center justify-between gap-2">
              <p className="truncate text-xs text-slate-500">{card.hint}</p>
              <span className="shrink-0 text-[10px] font-medium text-indigo-400 opacity-0 transition group-hover:opacity-100">
                detalhes →
              </span>
            </div>
          </button>
        );
      })}
    </section>
  );
}
