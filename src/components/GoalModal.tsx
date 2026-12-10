import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  type Category,
  type CategoryBudget,
  type SavingsGoal,
} from '../types';

export type GoalModalMode =
  | { kind: 'budget'; editing?: CategoryBudget }
  | { kind: 'savings'; editing?: SavingsGoal };

interface GoalModalProps {
  mode: GoalModalMode | null;
  onClose: () => void;
  onSaveBudget: (budget: CategoryBudget) => void;
  onSaveGoal: (goal: Omit<SavingsGoal, 'id'>, existingId?: string) => void;
}

const GOAL_COLORS = ['#22d3ee', '#34d399', '#818cf8', '#f472b6', '#fb923c', '#facc15'];

export function GoalModal({
  mode,
  onClose,
  onSaveBudget,
  onSaveGoal,
}: GoalModalProps) {
  // Budget fields
  const [category, setCategory] = useState<Category>('Moradia');
  const [limit, setLimit] = useState('');

  // Savings goal fields
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [color, setColor] = useState(GOAL_COLORS[0]);

  useEffect(() => {
    if (!mode) return;
    if (mode.kind === 'budget') {
      setCategory(mode.editing?.category ?? 'Moradia');
      setLimit(mode.editing ? String(mode.editing.limit) : '');
    } else {
      setTitle(mode.editing?.title ?? '');
      setTargetAmount(mode.editing ? String(mode.editing.targetAmount) : '');
      setSavedAmount(mode.editing ? String(mode.editing.savedAmount) : '0');
      setDeadline(mode.editing?.deadline ?? '');
      setColor(mode.editing?.color ?? GOAL_COLORS[0]);
    }
  }, [mode]);

  if (!mode) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!mode) return;

    if (mode.kind === 'budget') {
      const numLimit = Number(limit.replace(',', '.'));
      if (Number.isNaN(numLimit) || numLimit <= 0) return;
      onSaveBudget({ category, limit: numLimit });
      onClose();
      return;
    }

    const numTarget = Number(targetAmount.replace(',', '.'));
    const numSaved = Number(savedAmount.replace(',', '.')) || 0;
    if (!title.trim() || Number.isNaN(numTarget) || numTarget <= 0 || numSaved < 0) return;

    onSaveGoal(
      {
        title: title.trim(),
        targetAmount: numTarget,
        savedAmount: numSaved,
        deadline: deadline || undefined,
        color,
      },
      mode.editing?.id
    );
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-700/80 bg-[#0d1222] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            {mode.kind === 'budget'
              ? mode.editing
                ? 'Editar Orçamento Mensal'
                : 'Nova Meta de Orçamento'
              : mode.editing
                ? 'Editar Objetivo'
                : 'Novo Objetivo de Economia'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Fechar modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode.kind === 'budget' ? (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Categoria de despesa
                </label>
                <select
                  value={category}
                  disabled={Boolean(mode.editing)}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090d18] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500 disabled:opacity-60"
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Limite mensal (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  placeholder="Ex.: 1500"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090d18] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Nome do objetivo
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex.: Viagem para o Nordeste, Notebook novo..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090d18] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Meta total (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    placeholder="5000"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#090d18] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Já guardado (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="0"
                    value={savedAmount}
                    onChange={(e) => setSavedAmount(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#090d18] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Data alvo (opcional)
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090d18] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Cor</label>
                <div className="flex items-center gap-2">
                  {GOAL_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`h-7 w-7 rounded-full transition ${
                        color === c ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#0d1222]' : 'opacity-70 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c }}
                      aria-label={`Selecionar cor ${c}`}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
