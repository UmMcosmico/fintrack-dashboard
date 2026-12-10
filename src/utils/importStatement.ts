import type { Category, Transaction, TransactionType } from '../types';

export type StatementMode = 'bank' | 'card';

export interface ParsedTransaction {
  tempId: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string; // YYYY-MM-DD
  note?: string;
  selected: boolean;
  isDuplicate: boolean;
}

const KEYWORD_RULES: Array<{ category: Category; keywords: string[] }> = [
  {
    category: 'Alimentação',
    keywords: [
      'ifood', 'uber eats', 'rappi', 'supermercado', 'mercado', 'atacadao', 'assai',
      'carrefour', 'extra', 'pao de acucar', 'padaria', 'restaurante', 'lanchonete',
      'burger', 'mcdonald', 'pizza', 'acai', 'cafeteria', 'cafe', 'hortifruti', 'feira',
    ],
  },
  {
    category: 'Transporte',
    keywords: [
      'uber', '99app', '99pop', 'cabify', 'posto', 'shell', 'ipiranga', 'petrobras',
      'combustivel', 'gasolina', 'estacionamento', 'pedagio', 'sem parar', 'metro',
      'onibus', 'passagem', 'azul', 'gol', 'latam',
    ],
  },
  {
    category: 'Moradia',
    keywords: [
      'aluguel', 'condominio', 'iptu', 'energia', 'enel', 'coelba', 'cemig', 'cpfl',
      'light', 'agua', 'sabesp', 'embasa', 'internet', 'vivo', 'claro', 'tim', 'oi',
      'gas', 'leroy',
    ],
  },
  {
    category: 'Saúde',
    keywords: [
      'farmacia', 'drogasil', 'droga raia', 'pague menos', 'drogaria', 'panvel',
      'unimed', 'amil', 'sulamerica', 'bradesco saude', 'hapvida', 'hospital',
      'clinica', 'laboratorio', 'medico', 'dentista', 'academia', 'smartfit',
    ],
  },
  {
    category: 'Lazer',
    keywords: [
      'netflix', 'spotify', 'disney', 'hbo', 'max', 'prime video', 'youtube', 'globoplay',
      'cinema', 'cinemark', 'ingresso', 'steam', 'playstation', 'xbox', 'nintendo',
      'bar', 'show', 'viagem', 'airbnb', 'booking', 'hotel',
    ],
  },
  {
    category: 'Educação',
    keywords: [
      'udemy', 'alura', 'coursera', 'rocketseat', 'hotmart', 'kiwify', 'faculdade',
      'universidade', 'escola', 'curso', 'livraria', 'kindle', 'saraiva', 'mensalidade',
    ],
  },
  {
    category: 'Investimentos',
    keywords: [
      'dividendo', 'rendimento', 'tesouro', 'cdb', 'lci', 'lca', 'fii', 'corretora',
      'xp ', 'rico', 'clear', 'nuinvest', 'btg', 'aplicacao', 'juros sobre capital',
    ],
  },
  {
    category: 'Salário',
    keywords: ['salario', 'folha', 'holerite', 'remuneracao', 'pro-labore', 'prolabore'],
  },
];

export function guessCategory(title: string, type: TransactionType): Category {
  const norm = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  for (const rule of KEYWORD_RULES) {
    if (rule.keywords.some((kw) => norm.includes(kw))) {
      return rule.category;
    }
  }
  return type === 'income' ? 'Outros' : 'Outros';
}

function parseDateToISO(raw: string): string | null {
  const clean = raw.trim().replace(/^["']|["']$/g, '');
  if (!clean) return null;

  // YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = clean.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
  }

  // DD/MM/YYYY or DD-MM-YYYY
  const brMatch = clean.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (brMatch) {
    return `${brMatch[3]}-${brMatch[2].padStart(2, '0')}-${brMatch[1].padStart(2, '0')}`;
  }

  // OFX YYYYMMDD...
  const ofxMatch = clean.match(/^(\d{4})(\d{2})(\d{2})/);
  if (ofxMatch) {
    return `${ofxMatch[1]}-${ofxMatch[2]}-${ofxMatch[3]}`;
  }

  return null;
}

function parseAmount(raw: string): number | null {
  let clean = raw
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/R\$/gi, '')
    .replace(/\s+/g, '');

  if (!clean) return null;

  // Formato brasileiro: 1.234,56 ou -150,00
  if (clean.includes(',')) {
    const lastComma = clean.lastIndexOf(',');
    const lastDot = clean.lastIndexOf('.');
    if (lastComma > lastDot) {
      clean = clean.replaceAll('.', '').replace(',', '.');
    } else {
      clean = clean.replaceAll(',', '');
    }
  }

  const num = Number(clean);
  return Number.isFinite(num) ? num : null;
}

function splitCSVLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function isDuplicateEntry(
  candidate: { date: string; amount: number; title: string },
  existing: Transaction[]
): boolean {
  const normTitle = candidate.title.trim().toLowerCase();
  return existing.some(
    (t) =>
      t.date === candidate.date &&
      Math.abs(t.amount - candidate.amount) < 0.01 &&
      t.title.trim().toLowerCase() === normTitle
  );
}

export function parseOFX(
  content: string,
  mode: StatementMode,
  existing: Transaction[]
): ParsedTransaction[] {
  const blocks = content.match(/<STMTTRN>[\s\S]*?(?:<\/STMTTRN>|(?=<STMTTRN>)|$)/gi) ?? [];
  const results: ParsedTransaction[] = [];

  blocks.forEach((block, idx) => {
    const getTag = (tag: string) => {
      const m = block.match(new RegExp(`<${tag}>([^<\\r\\n]+)`, 'i'));
      return m ? m[1].trim() : '';
    };

    const date = parseDateToISO(getTag('DTPOSTED'));
    const rawAmount = parseAmount(getTag('TRNAMT'));
    const title = getTag('MEMO') || getTag('NAME') || 'Lançamento Bancário';

    if (!date || rawAmount === null || rawAmount === 0) return;

    const type: TransactionType =
      mode === 'card'
        ? rawAmount > 0
          ? 'expense'
          : 'income'
        : rawAmount < 0
          ? 'expense'
          : 'income';

    const amount = Math.abs(rawAmount);
    const dup = isDuplicateEntry({ date, amount, title }, existing);

    results.push({
      tempId: `ofx-${idx}-${Date.now()}`,
      title,
      amount,
      type,
      category: guessCategory(title, type),
      date,
      note: 'Importado via OFX',
      selected: !dup,
      isDuplicate: dup,
    });
  });

  return results;
}

export function parseCSV(
  content: string,
  mode: StatementMode,
  existing: Transaction[]
): ParsedTransaction[] {
  const lines = content
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  // Detecta delimitador dominante (; ou ,)
  const sample = lines[0];
  const delimiter = (sample.match(/;/g)?.length ?? 0) >= (sample.match(/,/g)?.length ?? 0) ? ';' : ',';

  const headers = splitCSVLine(lines[0], delimiter).map((h) =>
    h
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
  );

  const findCol = (names: string[]) =>
    headers.findIndex((h) => names.some((n) => h.includes(n)));

  let dateIdx = findCol(['data', 'date', 'dt']);
  let titleIdx = findCol(['titulo', 'title', 'descricao', 'desc', 'historico', 'estabelecimento', 'lancamento', 'memo']);
  let amountIdx = findCol(['valor', 'amount', 'price', 'total', 'quantia']);
  const typeIdx = findCol(['tipo', 'type']);
  const catIdx = findCol(['categoria', 'category']);

  // Fallback posicional para CSVs sem cabeçalho padrão (ex.: data,descricao,valor)
  let startRow = 1;
  if (dateIdx === -1 && amountIdx === -1) {
    const firstCols = splitCSVLine(lines[0], delimiter);
    if (firstCols.length >= 3 && parseDateToISO(firstCols[0])) {
      dateIdx = 0;
      titleIdx = 1;
      amountIdx = firstCols.length - 1;
      startRow = 0;
    } else {
      dateIdx = 0;
      titleIdx = 1;
      amountIdx = Math.min(2, headers.length - 1);
    }
  }

  const results: ParsedTransaction[] = [];

  for (let i = startRow; i < lines.length; i++) {
    const cols = splitCSVLine(lines[i], delimiter);
    const date = parseDateToISO(cols[dateIdx] ?? '');
    const rawAmount = parseAmount(cols[amountIdx] ?? '');
    const title = (cols[titleIdx] ?? '').replace(/^["']|["']$/g, '').trim() || 'Lançamento CSV';

    if (!date || rawAmount === null || rawAmount === 0) continue;

    let type: TransactionType;
    if (typeIdx !== -1 && cols[typeIdx]) {
      const tVal = cols[typeIdx].toLowerCase();
      type = tVal.includes('receit') || tVal.includes('credit') || tVal.includes('income')
        ? 'income'
        : 'expense';
    } else {
      type =
        mode === 'card'
          ? rawAmount > 0
            ? 'expense'
            : 'income'
          : rawAmount < 0
            ? 'expense'
            : 'income';
    }

    const amount = Math.abs(rawAmount);
    const dup = isDuplicateEntry({ date, amount, title }, existing);

    let category = guessCategory(title, type);
    if (catIdx !== -1 && cols[catIdx]) {
      const rawCat = cols[catIdx].trim();
      const validCategories: Category[] = [
        'Salário', 'Freelance', 'Investimentos', 'Objetivos',
        'Moradia', 'Alimentação', 'Transporte', 'Saúde', 'Lazer', 'Educação', 'Outros',
      ];
      const matched = validCategories.find(
        (c) => c.toLowerCase() === rawCat.toLowerCase()
      );
      if (matched) category = matched;
    }

    results.push({
      tempId: `csv-${i}-${Date.now()}`,
      title,
      amount,
      type,
      category,
      date,
      note: 'Importado via CSV',
      selected: !dup,
      isDuplicate: dup,
    });
  }

  return results;
}

export function parseStatementFile(
  fileName: string,
  content: string,
  mode: StatementMode,
  existing: Transaction[]
): ParsedTransaction[] {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.ofx') || lower.endsWith('.qfx') || content.includes('<STMTTRN>')) {
    return parseOFX(content, mode, existing);
  }
  return parseCSV(content, mode, existing);
}

export function downloadSampleCSV(): void {
  const today = new Date();
  const ym = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const sample = [
    'date,title,amount',
    `${ym}-02,IFOOD *RESTAURANTE,64.90`,
    `${ym}-03,UBER *TRIP,28.50`,
    `${ym}-04,NETFLIX.COM,44.90`,
    `${ym}-05,DROGASIL FARMACIA,87.40`,
    `${ym}-06,SUPERMERCADO ASSAI,312.80`,
    `${ym}-08,UDEMY *CURSO REACT,39.90`,
  ].join('\n');

  const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'exemplo-fatura-cartao.csv';
  link.click();
  URL.revokeObjectURL(url);
}
