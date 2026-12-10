import { useRef, useState, type DragEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Download,
  FileSpreadsheet,
  Landmark,
  Upload,
  X,
} from 'lucide-react';
import { ALL_CATEGORIES, type Category, type Transaction } from '../types';
import { formatBRL, formatDateBR } from '../utils/format';
import {
  downloadSampleCSV,
  parseStatementFile,
  type ParsedTransaction,
  type StatementMode,
} from '../utils/importStatement';

interface ImportModalProps {
  isOpen: boolean;
  existingTransactions: Transaction[];
  onClose: () => void;
  onImport: (items: Array<Omit<Transaction, 'id'>>) => void;
}

export function ImportModal({
  isOpen,
  existingTransactions,
  onClose,
  onImport,
}: ImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<StatementMode>('card');
  const [fileName, setFileName] = useState<string>('');
  const [rawContent, setRawContent] = useState<string>('');
  const [items, setItems] = useState<ParsedTransaction[]>([]);
  const [error, setError] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  if (!isOpen) return null;

  function processContent(name: string, content: string, nextMode: StatementMode) {
    setError('');
    const parsed = parseStatementFile(name, content, nextMode, existingTransactions);
    if (parsed.length === 0) {
      setError(
        'Não encontramos lançamentos válidos neste arquivo. Verifique se é um CSV ou OFX de fatura/extrato.'
      );
      setItems([]);
      return;
    }
    setItems(parsed);
  }

  function handleFile(file: File) {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      setRawContent(text);
      processContent(file.name, text, mode);
    };
    reader.onerror = () => setError('Erro ao ler o arquivo selecionado.');
    reader.readAsText(file, 'utf-8');
  }

  function handleModeSwitch(nextMode: StatementMode) {
    setMode(nextMode);
    if (rawContent && fileName) {
      processContent(fileName, rawContent, nextMode);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  function toggleItem(tempId: string) {
    setItems((prev) =>
      prev.map((item) =>
        item.tempId === tempId ? { ...item, selected: !item.selected } : item
      )
    );
  }

  function updateCategory(tempId: string, category: Category) {
    setItems((prev) =>
      prev.map((item) => (item.tempId === tempId ? { ...item, category } : item))
    );
  }

  function handleConfirmImport() {
    const selected = items
      .filter((i) => i.selected)
      .map(({ title, amount, type, category, date, note }) => ({
        title,
        amount,
        type,
        category,
        date,
        note,
      }));
    if (selected.length === 0) return;
    onImport(selected);
    handleResetAndClose();
  }

  function handleResetAndClose() {
    setFileName('');
    setRawContent('');
    setItems([]);
    setError('');
    onClose();
  }

  const selectedCount = items.filter((i) => i.selected).length;
  const duplicateCount = items.filter((i) => i.isDuplicate).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl border border-slate-700/80 bg-[#0d1222] p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Importar Fatura do Cartão ou Extrato
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Suporta <strong>CSV</strong> e <strong>OFX</strong> (Nubank, Inter, Itaú, Bradesco, C6, BB, Caixa). Processado 100% no seu navegador.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Toggle + Sample Download */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-[#090d18] p-1">
            <button
              type="button"
              onClick={() => handleModeSwitch('card')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                mode === 'card'
                  ? 'bg-indigo-600/25 text-indigo-300 ring-1 ring-indigo-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CreditCard className="h-3.5 w-3.5" /> Fatura de Cartão
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('bank')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                mode === 'bank'
                  ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Landmark className="h-3.5 w-3.5" /> Extrato Bancário
            </button>
          </div>

          <button
            type="button"
            onClick={downloadSampleCSV}
            className="inline-flex items-center gap-1.5 text-xs text-indigo-400 transition hover:text-indigo-300 hover:underline"
          >
            <Download className="h-3.5 w-3.5" /> Baixar fatura CSV de exemplo
          </button>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
            isDragging
              ? 'border-indigo-400 bg-indigo-500/10'
              : 'border-slate-700 bg-[#090d18]/70 hover:border-indigo-500/60 hover:bg-[#090d18]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.ofx,.qfx,.txt"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          {fileName ? (
            <div className="flex items-center gap-2 text-sm text-indigo-300">
              <FileSpreadsheet className="h-5 w-5" />
              <span className="font-medium">{fileName}</span>
              <span className="text-xs text-slate-500">(clique para trocar)</span>
            </div>
          ) : (
            <>
              <Upload className="h-7 w-7 text-indigo-400" />
              <p className="mt-2 text-sm font-medium text-slate-200">
                Arraste seu arquivo CSV ou OFX aqui, ou clique para selecionar
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {mode === 'card'
                  ? 'Modo Fatura: valores positivos entram como Despesa e negativos como estorno/crédito'
                  : 'Modo Extrato: valores negativos entram como Despesa e positivos como Receita'}
              </p>
            </>
          )}
        </div>

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Preview Table */}
        {items.length > 0 && (
          <div className="mt-4 flex min-h-0 flex-1 flex-col">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                {items.length} lançamento(s) identificado(s) · {selectedCount} selecionado(s)
              </span>
              {duplicateCount > 0 && (
                <span className="text-amber-400">
                  {duplicateCount} possível(is) duplicata(s) desmarcada(s) automaticamente
                </span>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto rounded-xl border border-slate-800 bg-[#090d18]">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-[#0d1222] text-[11px] uppercase text-slate-400">
                  <tr>
                    <th className="p-2.5">Importar</th>
                    <th className="p-2.5">Data</th>
                    <th className="p-2.5">Descrição</th>
                    <th className="p-2.5">Categoria</th>
                    <th className="p-2.5 text-right">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {items.map((item) => (
                    <tr
                      key={item.tempId}
                      className={item.selected ? 'hover:bg-slate-800/40' : 'opacity-45'}
                    >
                      <td className="p-2.5">
                        <input
                          type="checkbox"
                          checked={item.selected}
                          onChange={() => toggleItem(item.tempId)}
                          className="h-4 w-4 rounded accent-indigo-500"
                        />
                      </td>
                      <td className="p-2.5 font-mono text-slate-400">
                        {formatDateBR(item.date)}
                      </td>
                      <td className="p-2.5 text-slate-100">
                        <p className="font-medium">{item.title}</p>
                        {item.isDuplicate && (
                          <span className="text-[10px] text-amber-400">
                            Já existe no extrato
                          </span>
                        )}
                      </td>
                      <td className="p-2.5">
                        <select
                          value={item.category}
                          onChange={(e) =>
                            updateCategory(item.tempId, e.target.value as Category)
                          }
                          className="rounded-lg border border-slate-700 bg-[#0d1222] px-2 py-1 text-xs text-slate-200 outline-none focus:border-indigo-500"
                        >
                          {ALL_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td
                        className={`p-2.5 text-right font-mono font-semibold ${
                          item.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {item.type === 'income' ? '+ ' : '- '}
                        {formatBRL(item.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleResetAndClose}
            className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={selectedCount === 0}
            onClick={handleConfirmImport}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Importar {selectedCount > 0 ? `${selectedCount} lançamento(s)` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}
