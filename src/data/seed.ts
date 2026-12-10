import type { CategoryBudget, SavingsGoal, Transaction } from '../types';

function monthStr(monthsAgo: number, day: number): string {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

export const DEFAULT_BUDGETS: CategoryBudget[] = [
  { category: 'Moradia', limit: 1500 },
  { category: 'Alimentação', limit: 900 },
  { category: 'Transporte', limit: 450 },
  { category: 'Lazer', limit: 400 },
  { category: 'Educação', limit: 350 },
];

export const DEFAULT_SAVINGS_GOALS: SavingsGoal[] = [
  {
    id: 'goal-1',
    title: 'Viagem de Férias',
    targetAmount: 4500,
    savedAmount: 1650,
    deadline: '2027-07-01',
    color: '#22d3ee',
  },
  {
    id: 'goal-2',
    title: 'Reserva de Emergência',
    targetAmount: 12000,
    savedAmount: 5400,
    deadline: '2027-12-01',
    color: '#34d399',
  },
];

export function createSeedTransactions(): Transaction[] {
  return [
    {
      id: 'tx-1',
      title: 'Salário Mensal',
      amount: 4200,
      type: 'income',
      category: 'Salário',
      date: monthStr(0, 5),
      note: 'Pagamento CLT',
    },
    {
      id: 'tx-2',
      title: 'Landing Page Freelance',
      amount: 1150,
      type: 'income',
      category: 'Freelance',
      date: monthStr(0, 8),
      note: 'Projeto React + Tailwind',
    },
    {
      id: 'tx-3',
      title: 'Aluguel + Condomínio',
      amount: 1350,
      type: 'expense',
      category: 'Moradia',
      date: monthStr(0, 6),
    },
    {
      id: 'tx-4',
      title: 'Supermercado do Mês',
      amount: 640.5,
      type: 'expense',
      category: 'Alimentação',
      date: monthStr(0, 7),
    },
    {
      id: 'tx-5',
      title: 'Curso TypeScript Avançado',
      amount: 189.9,
      type: 'expense',
      category: 'Educação',
      date: monthStr(0, 4),
    },
    {
      id: 'tx-6',
      title: 'Uber e Transporte',
      amount: 215,
      type: 'expense',
      category: 'Transporte',
      date: monthStr(0, 9),
    },
    {
      id: 'tx-7',
      title: 'Cinema e Jantar',
      amount: 195,
      type: 'expense',
      category: 'Lazer',
      date: monthStr(0, 9),
    },
    {
      id: 'tx-8',
      title: 'Dividendos FIIs',
      amount: 145.8,
      type: 'income',
      category: 'Investimentos',
      date: monthStr(0, 10),
    },
    // Mês anterior
    {
      id: 'tx-9',
      title: 'Salário Mensal',
      amount: 4200,
      type: 'income',
      category: 'Salário',
      date: monthStr(1, 5),
    },
    {
      id: 'tx-10',
      title: 'Aluguel + Condomínio',
      amount: 1350,
      type: 'expense',
      category: 'Moradia',
      date: monthStr(1, 6),
    },
    {
      id: 'tx-11',
      title: 'Supermercado + Feira',
      amount: 780,
      type: 'expense',
      category: 'Alimentação',
      date: monthStr(1, 12),
    },
    {
      id: 'tx-12',
      title: 'Plano de Saúde',
      amount: 320,
      type: 'expense',
      category: 'Saúde',
      date: monthStr(1, 15),
    },
    // 2 meses atrás
    {
      id: 'tx-13',
      title: 'Salário Mensal',
      amount: 4200,
      type: 'income',
      category: 'Salário',
      date: monthStr(2, 5),
    },
    {
      id: 'tx-14',
      title: 'Consultoria Front-end',
      amount: 850,
      type: 'income',
      category: 'Freelance',
      date: monthStr(2, 18),
    },
    {
      id: 'tx-15',
      title: 'Aluguel + Contas',
      amount: 1420,
      type: 'expense',
      category: 'Moradia',
      date: monthStr(2, 6),
    },
    {
      id: 'tx-16',
      title: 'Alimentação Geral',
      amount: 710,
      type: 'expense',
      category: 'Alimentação',
      date: monthStr(2, 14),
    },
  ];
}
