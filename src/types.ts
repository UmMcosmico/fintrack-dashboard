export type TransactionType = 'income' | 'expense';

export type Category =
  | 'Salário'
  | 'Freelance'
  | 'Investimentos'
  | 'Objetivos'
  | 'Moradia'
  | 'Alimentação'
  | 'Transporte'
  | 'Saúde'
  | 'Lazer'
  | 'Educação'
  | 'Outros';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string; // YYYY-MM-DD
  note?: string;
  goalId?: string;
}

export interface CategoryBudget {
  category: Category;
  limit: number;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  deadline?: string; // YYYY-MM-DD
  color: string;
}

export const CATEGORY_COLORS: Record<Category, string> = {
  Salário: '#34d399',
  Freelance: '#22d3ee',
  Investimentos: '#818cf8',
  Objetivos: '#06b6d4',
  Moradia: '#f472b6',
  Alimentação: '#fb923c',
  Transporte: '#facc15',
  Saúde: '#f87171',
  Lazer: '#c084fc',
  Educação: '#38bdf8',
  Outros: '#94a3b8',
};

export const INCOME_CATEGORIES: Category[] = ['Salário', 'Freelance', 'Investimentos', 'Outros'];
export const EXPENSE_CATEGORIES: Category[] = [
  'Moradia',
  'Alimentação',
  'Transporte',
  'Saúde',
  'Lazer',
  'Educação',
  'Objetivos',
  'Outros',
];
export const ALL_CATEGORIES: Category[] = [
  'Salário',
  'Freelance',
  'Investimentos',
  'Objetivos',
  'Moradia',
  'Alimentação',
  'Transporte',
  'Saúde',
  'Lazer',
  'Educação',
  'Outros',
];
