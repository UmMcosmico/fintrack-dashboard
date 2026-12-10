import type { Transaction } from '../types';

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatDateBR(isoDate: string): string {
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

export function formatMonthLabel(ym: string): string {
  const [y, m] = ym.split('-');
  if (!y || !m) return ym;
  const date = new Date(Number(y), Number(m) - 1, 1);
  const label = new Intl.DateTimeFormat('pt-BR', { month: 'short', year: 'numeric' }).format(date);
  return label.charAt(0).toUpperCase() + label.slice(1).replace('.', '');
}

export function exportTransactionsCSV(transactions: Transaction[]): void {
  const header = ['Data', 'Título', 'Tipo', 'Categoria', 'Valor (BRL)', 'Observação'];
  const rows = transactions.map((t) => [
    formatDateBR(t.date),
    `"${t.title.replaceAll('"', '""')}"`,
    t.type === 'income' ? 'Receita' : 'Despesa',
    t.category,
    t.amount.toFixed(2).replace('.', ','),
    `"${(t.note ?? '').replaceAll('"', '""')}"`,
  ]);

  const csv = '\uFEFF' + [header.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `fintrack-extrato-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
