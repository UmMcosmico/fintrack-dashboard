import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { BudgetPanel } from './components/BudgetPanel';
import { ChartsSection } from './components/ChartsSection';
import { GoalModal, type GoalModalMode } from './components/GoalModal';
import { ImportModal } from './components/ImportModal';
import { SummaryCards, type SummaryCardKey } from './components/SummaryCards';
import { TransactionModal } from './components/TransactionModal';
import {
  createSeedTransactions,
  DEFAULT_BUDGETS,
  DEFAULT_SAVINGS_GOALS,
} from './data/seed';
import {
  ALL_CATEGORIES,
  CATEGORY_COLORS,
  type Category,
  type CategoryBudget,
  type SavingsGoal,
  type Transaction,
  type TransactionType,
} from './types';
import {
  exportTransactionsCSV,
  formatBRL,
  formatDateBR,
  formatMonthLabel,
} from './utils/format';

const STORAGE_KEY = 'fintrack:transactions:v2';
const BUDGETS_KEY = 'fintrack:budgets:v2';
const GOALS_KEY = 'fintrack:goals:v2';

function loadInitialTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Transaction[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialBudgets(): CategoryBudget[] {
  try {
    const raw = localStorage.getItem(BUDGETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CategoryBudget[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialGoals(): SavingsGoal[] {
  try {
    const raw = localStorage.getItem(GOALS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavingsGoal[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(loadInitialTransactions);
  const [budgets, setBudgets] = useState<CategoryBudget[]>(loadInitialBudgets);
  const [goals, setGoals] = useState<SavingsGoal[]>(loadInitialGoals);
  const [search, setSearch] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<'all' | TransactionType>('all');
  const [selectedCategory, setSelectedCategory] = useState<'all' | Category>('all');
  const [reservedOnly, setReservedOnly] = useState(false);
  const [activeBudgetTab, setActiveBudgetTab] = useState<'budgets' | 'goals'>('budgets');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [goalModalMode, setGoalModalMode] = useState<GoalModalMode | null>(null);
  const transactionsSectionRef = useRef<HTMLElement | null>(null);
  const budgetSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
  }, [goals]);

  const availableMonths = useMemo(() => {
    const set = new Set(transactions.map((t) => t.date.slice(0, 7)));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  // Metas mensais sempre usam 1 único mês (o filtrado ou o mês mais recente disponível)
  const budgetReferenceMonth = useMemo(() => {
    if (selectedMonth !== 'all') return selectedMonth;
    return availableMonths[0] ?? new Date().toISOString().slice(0, 7);
  }, [selectedMonth, availableMonths]);

  const budgetMonthTransactions = useMemo(() => {
    return transactions.filter((t) => t.date.startsWith(budgetReferenceMonth));
  }, [transactions, budgetReferenceMonth]);

  const chartTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (selectedMonth !== 'all' && !t.date.startsWith(selectedMonth)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          t.title.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.note ?? '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [transactions, selectedMonth, search]);

  const filteredTransactions = useMemo(() => {
    return chartTransactions
      .filter((t) => {
        if (reservedOnly) {
          return t.category === 'Objetivos' || t.category === 'Investimentos' || Boolean(t.goalId);
        }
        if (selectedType !== 'all' && t.type !== selectedType) return false;
        if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [chartTransactions, reservedOnly, selectedType, selectedCategory]);

  const activeSummaryCard: SummaryCardKey | null = useMemo(() => {
    if (reservedOnly) return 'reserved';
    if (selectedCategory === 'all' && selectedType === 'income') return 'income';
    if (selectedCategory === 'all' && selectedType === 'expense') return 'expense';
    return null;
  }, [reservedOnly, selectedCategory, selectedType]);

  const reservedBalances = useMemo(() => {
    const goalsSaved = goals.reduce((acc, g) => acc + g.savedAmount, 0);
    const investmentsTotal = transactions
      .filter((t) => t.category === 'Investimentos')
      .reduce((acc, t) => acc + t.amount, 0);
    return { goalsSaved, investmentsTotal };
  }, [goals, transactions]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    let savedInGoals = 0;
    for (const t of chartTransactions) {
      if (t.type === 'income') {
        income += t.amount;
      } else {
        expense += t.amount;
        if (t.category === 'Objetivos' || t.goalId) {
          savedInGoals += t.amount;
        }
      }
    }
    // Qualquer despesa ou aporte em objetivo sai do saldo disponível
    const balance = income - expense;
    // Aportes em objetivos contam como economia na taxa de economia
    const effectiveSavings = balance + savedInGoals;
    const savingsRate = income > 0 ? Math.max(0, (effectiveSavings / income) * 100) : 0;
    return { income, expense, balance, savingsRate };
  }, [chartTransactions]);

  function handleSaveTransaction(data: Omit<Transaction, 'id'>, existingId?: string) {
    if (existingId) {
      const previous = transactions.find((t) => t.id === existingId);
      if (previous?.goalId && previous.amount !== data.amount) {
        const diff = data.amount - previous.amount;
        setGoals((prev) =>
          prev.map((g) =>
            g.id === previous.goalId
              ? { ...g, savedAmount: Math.max(0, g.savedAmount + diff) }
              : g
          )
        );
      }
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === existingId ? { ...data, id: existingId, goalId: previous?.goalId } : t
        )
      );
    } else {
      const id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `tx-${Date.now()}`;
      setTransactions((prev) => [{ ...data, id }, ...prev]);
    }
  }

  function handleDelete(id: string) {
    const target = transactions.find((t) => t.id === id);
    if (target?.goalId) {
      setGoals((prev) =>
        prev.map((g) =>
          g.id === target.goalId
            ? { ...g, savedAmount: Math.max(0, g.savedAmount - target.amount) }
            : g
        )
      );
    }
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }

  function handleEdit(tx: Transaction) {
    setEditingTx(tx);
    setIsModalOpen(true);
  }

  function handleOpenNew() {
    setEditingTx(null);
    setIsModalOpen(true);
  }

  function handleImportTransactions(items: Array<Omit<Transaction, 'id'>>) {
    const imported: Transaction[] = items.map((item, idx) => ({
      ...item,
      id:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `tx-imp-${Date.now()}-${idx}`,
    }));
    setTransactions((prev) => [...imported, ...prev]);
  }

  function handleResetDemo() {
    setTransactions(createSeedTransactions());
    setBudgets(DEFAULT_BUDGETS);
    setGoals(DEFAULT_SAVINGS_GOALS);
    setReservedOnly(false);
    setSelectedMonth('all');
    setSelectedType('all');
    setSelectedCategory('all');
    setSearch('');
  }

  function handleClearAll() {
    setTransactions([]);
    setBudgets([]);
    setGoals([]);
    setReservedOnly(false);
    setSelectedMonth('all');
    setSelectedType('all');
    setSelectedCategory('all');
    setSearch('');
  }

  function handleSaveBudget(budget: CategoryBudget) {
    setBudgets((prev) => {
      const exists = prev.some((b) => b.category === budget.category);
      if (exists) {
        return prev.map((b) => (b.category === budget.category ? budget : b));
      }
      return [...prev, budget];
    });
  }

  function handleDeleteBudget(category: Category) {
    setBudgets((prev) => prev.filter((b) => b.category !== category));
  }

  function handleSaveGoal(data: Omit<SavingsGoal, 'id'>, existingId?: string) {
    if (existingId) {
      setGoals((prev) => prev.map((g) => (g.id === existingId ? { ...data, id: existingId } : g)));
    } else {
      const id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `goal-${Date.now()}`;
      setGoals((prev) => [...prev, { ...data, id }]);
    }
  }

  function handleDeleteGoal(id: string) {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }

  function handleDepositGoal(id: string, amount: number) {
    const goal = goals.find((g) => g.id === id);
    if (!goal || amount <= 0) return;

    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, savedAmount: g.savedAmount + amount } : g))
    );

    const txId =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `tx-goal-${Date.now()}`;

    const depositDate =
      selectedMonth !== 'all'
        ? `${selectedMonth}-${String(new Date().getDate()).padStart(2, '0')}`
        : new Date().toISOString().slice(0, 10);

    setTransactions((prev) => [
      {
        id: txId,
        title: `Aporte: ${goal.title}`,
        amount,
        type: 'expense',
        category: 'Objetivos',
        date: depositDate,
        note: `Guardado no objetivo "${goal.title}"`,
        goalId: goal.id,
      },
      ...prev,
    ]);
  }

  function handleSelectSummaryCard(key: SummaryCardKey) {
    if (key === 'reserved') {
      if (reservedOnly) {
        setReservedOnly(false);
        return;
      }
      setReservedOnly(true);
      setSelectedType('all');
      setSelectedCategory('all');
      setActiveBudgetTab('goals');
      transactionsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (key === 'savings') {
      setReservedOnly(false);
      setActiveBudgetTab('goals');
      budgetSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    setReservedOnly(false);
    setSelectedCategory('all');

    if (key === 'income') {
      setSelectedType((prev) => (prev === 'income' ? 'all' : 'income'));
      transactionsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (key === 'expense') {
      setSelectedType((prev) => (prev === 'expense' ? 'all' : 'expense'));
      transactionsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    // Saldo Disponível: mostra todas as transações
    setSelectedType('all');
    transactionsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleSelectChartCategory(category: Category) {
    setReservedOnly(false);
    if (selectedCategory === category) {
      setSelectedCategory('all');
      setSelectedType('all');
      return;
    }
    setSelectedCategory(category);
    setSelectedType('expense');
    transactionsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <header className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800/80 bg-[#0d1222]/85 p-5 backdrop-blur-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">FinTrack</h1>
              <p className="text-xs text-slate-400">
                Dashboard Financeiro Pessoal · Persistência local & exportação CSV
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsImportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3.5 py-2 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/25"
            >
              <Upload className="h-3.5 w-3.5" /> Importar Fatura/Extrato
            </button>
            <button
              type="button"
              onClick={() => exportTransactionsCSV(filteredTransactions)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" /> Exportar CSV
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-800"
              title="Carregar dados de demonstração"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Dados Demo
            </button>
            {(transactions.length > 0 || budgets.length > 0 || goals.length > 0) && (
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
                title="Zerar todos os dados"
              >
                <Trash2 className="h-3.5 w-3.5" /> Limpar Tudo
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenNew}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500"
            >
              <Plus className="h-4 w-4" /> Nova Transação
            </button>
          </div>
        </header>

        {/* KPI Summary Cards */}
        <SummaryCards
          income={totals.income}
          expense={totals.expense}
          balance={totals.balance}
          goalsSaved={reservedBalances.goalsSaved}
          investmentsTotal={reservedBalances.investmentsTotal}
          savingsRate={totals.savingsRate}
          activeCard={activeSummaryCard}
          onSelectCard={handleSelectSummaryCard}
        />

        {/* Interactive Charts */}
        <ChartsSection
          allTransactions={transactions}
          filteredTransactions={chartTransactions}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectChartCategory}
        />

        {/* Budgets & Savings Goals */}
        <div ref={budgetSectionRef} className="scroll-mt-6">
          <BudgetPanel
            budgets={budgets}
            goals={goals}
            monthlyTransactions={budgetMonthTransactions}
            referenceMonth={budgetReferenceMonth}
            activeTab={activeBudgetTab}
            onTabChange={setActiveBudgetTab}
            onAddBudget={() => setGoalModalMode({ kind: 'budget' })}
            onEditBudget={(b) => setGoalModalMode({ kind: 'budget', editing: b })}
            onDeleteBudget={handleDeleteBudget}
            onAddGoal={() => setGoalModalMode({ kind: 'savings' })}
            onEditGoal={(g) => setGoalModalMode({ kind: 'savings', editing: g })}
            onDeleteGoal={handleDeleteGoal}
            onDepositGoal={handleDepositGoal}
          />
        </div>

        {/* Transactions Table & Filters */}
        <section
          ref={transactionsSectionRef}
          className="scroll-mt-6 rounded-2xl border border-slate-800/80 bg-[#0d1222]/85 p-5"
        >
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-white">Transações</h2>
                {reservedOnly && (
                  <button
                    type="button"
                    onClick={() => setReservedOnly(false)}
                    className="rounded-full border border-violet-500/40 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-medium text-violet-300 transition hover:bg-violet-500/25"
                  >
                    Dinheiro Guardado (Objetivos &amp; Invest.) ×
                  </button>
                )}
                {!reservedOnly && selectedType !== 'all' && selectedCategory === 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedType('all')}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                      selectedType === 'income'
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                        : 'border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                    }`}
                  >
                    {selectedType === 'income' ? 'Receitas ×' : 'Despesas ×'}
                  </button>
                )}
                {selectedCategory !== 'all' && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setSelectedType('all');
                    }}
                    className="rounded-full border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300 transition hover:bg-indigo-500/25"
                  >
                    {selectedCategory} ×
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {filteredTransactions.length} registro(s) encontrado(s)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Buscar descrição..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-44 rounded-xl border border-slate-700 bg-[#090d18] py-2 pl-8 pr-3 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500 sm:w-52"
                />
              </div>

              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="rounded-xl border border-slate-700 bg-[#090d18] px-3 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="all">Todos os meses</option>
                {availableMonths.map((ym) => (
                  <option key={ym} value={ym}>
                    {formatMonthLabel(ym)}
                  </option>
                ))}
              </select>

              <select
                value={selectedType}
                onChange={(e) => {
                  setReservedOnly(false);
                  setSelectedType(e.target.value as 'all' | TransactionType);
                }}
                className="rounded-xl border border-slate-700 bg-[#090d18] px-3 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="all">Todos os tipos</option>
                <option value="income">Receitas</option>
                <option value="expense">Despesas</option>
              </select>

              <select
                value={selectedCategory}
                onChange={(e) => {
                  setReservedOnly(false);
                  setSelectedCategory(e.target.value as 'all' | Category);
                }}
                className="rounded-xl border border-slate-700 bg-[#090d18] px-3 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="all">Todas categorias</option>
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {reservedOnly && (
            <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-violet-500/25 bg-violet-500/5 p-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {goals.map((g) => (
                <div key={g.id} className="rounded-lg border border-slate-800 bg-[#0a0f1d] p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">{g.title}</span>
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: g.color }}
                    />
                  </div>
                  <p className="mt-1 font-mono text-sm font-bold text-violet-300">
                    {formatBRL(g.savedAmount)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Meta: {formatBRL(g.targetAmount)}
                  </p>
                </div>
              ))}
              <div className="rounded-lg border border-slate-800 bg-[#0a0f1d] p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">Investimentos</span>
                  <span className="h-2 w-2 rounded-full bg-indigo-400" />
                </div>
                <p className="mt-1 font-mono text-sm font-bold text-indigo-300">
                  {formatBRL(reservedBalances.investmentsTotal)}
                </p>
                <p className="text-[11px] text-slate-500">Categoria Investimentos</p>
              </div>
            </div>
          )}

          <div className="mt-4 overflow-x-auto">
            {filteredTransactions.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                Nenhuma transação encontrada para os filtros selecionados.
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="pb-3 font-medium">Descrição</th>
                    <th className="pb-3 font-medium">Categoria</th>
                    <th className="pb-3 font-medium">Data</th>
                    <th className="pb-3 text-right font-medium">Valor</th>
                    <th className="pb-3 text-right font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredTransactions.map((tx) => (
                    <tr
                      key={tx.id}
                      className="transition hover:bg-slate-800/30"
                    >
                      <td className="py-3 pr-3">
                        <p className="font-medium text-slate-100">{tx.title}</p>
                        {tx.note && <p className="text-xs text-slate-500">{tx.note}</p>}
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
                          style={{
                            borderColor: `${CATEGORY_COLORS[tx.category]}44`,
                            backgroundColor: `${CATEGORY_COLORS[tx.category]}18`,
                            color: CATEGORY_COLORS[tx.category],
                          }}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: CATEGORY_COLORS[tx.category] }}
                          />
                          {tx.category}
                        </span>
                      </td>
                      <td className="py-3 pr-3 font-mono text-xs text-slate-400">
                        {formatDateBR(tx.date)}
                      </td>
                      <td
                        className={`py-3 pr-3 text-right font-mono font-semibold ${
                          tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {tx.type === 'income' ? '+ ' : '- '}
                        {formatBRL(tx.amount)}
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(tx)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-indigo-300"
                            title="Editar"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(tx.id)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-rose-400"
                            title="Excluir"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <footer className="pb-4 text-center text-xs text-slate-500">
          FinTrack · Desenvolvido por{' '}
          <a
            href="https://github.com/UmMcosmico"
            target="_blank"
            rel="noreferrer"
            className="text-indigo-400 hover:underline"
          >
            Marcos Portela
          </a>
        </footer>
      </div>

      <TransactionModal
        isOpen={isModalOpen}
        editing={editingTx}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTransaction}
      />

      <GoalModal
        mode={goalModalMode}
        onClose={() => setGoalModalMode(null)}
        onSaveBudget={handleSaveBudget}
        onSaveGoal={handleSaveGoal}
      />

      <ImportModal
        isOpen={isImportOpen}
        existingTransactions={transactions}
        onClose={() => setIsImportOpen(false)}
        onImport={handleImportTransactions}
      />
    </div>
  );
}
export default App;
