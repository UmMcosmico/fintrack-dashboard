# FinTrack — Dashboard Financeiro Pessoal

Aplicação web moderna em **React + TypeScript + Tailwind CSS** para controle de finanças pessoais, com gráficos interativos, metas de orçamento por categoria, CRUD completo de transações, filtros combinados, persistência local (`localStorage`) e exportação para CSV.

## Funcionalidades

- **Indicadores interativos (KPIs):** Saldo Disponível, Dinheiro Guardado (Objetivos + Investimentos), Receitas, Despesas e Taxa de Economia — todos clicáveis para detalhamento imediato.
- **Importação de Fatura/Extrato (CSV e OFX):** arraste e solte arquivos de bancos brasileiros (Nubank, Inter, Itaú, Bradesco, C6, BB, Caixa), com auto-categorização inteligente, detecção de duplicatas e pré-visualização editável 100% no navegador.
- **Gráficos interativos em SVG:**
  - *Receitas vs. Despesas* por mês com tooltip de valores em `R$`.
  - *Despesas por Categoria* (gráfico Donut) clicável para filtrar as transações da categoria.
- **Orçamento Mensal e Objetivos de Economia:** metas mensais editáveis (sempre por mês de referência) + objetivos como *Viagem* e *Reserva de Emergência* com aportes sincronizados automaticamente ao saldo.
- **CRUD Completo:** adicionar, editar e excluir receitas e despesas com validação de campos.
- **Filtros combinados:** busca por texto + mês + tipo + categoria.
- **Persistência e Exportação:** salva automaticamente no navegador (`localStorage`) e exporta o extrato filtrado em **CSV** compatível com Excel.

## Tecnologias

- **React 19** + **TypeScript 5**
- **Vite 6**
- **Tailwind CSS v4**
- **Lucide React** (ícones)

## Como rodar localmente

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento
npm run dev

# 3. Gerar build de produção
npm run build
```

## Estrutura do projeto

```text
fintrack-dashboard/
├── .github/workflows/ci.yml        # CI: typecheck + build no GitHub Actions
├── src/
│   ├── components/
│   │   ├── BudgetPanel.tsx         # Barras de metas de orçamento
│   │   ├── ChartsSection.tsx       # Gráfico mensal + Donut por categoria
│   │   ├── SummaryCards.tsx        # Cards de KPIs
│   │   └── TransactionModal.tsx    # Modal de criação/edição (CRUD)
│   ├── data/
│   │   └── seed.ts                 # Dados iniciais de demonstração
│   ├── utils/
│   │   └── format.ts               # Formatação BRL, datas e exportação CSV
│   ├── types.ts                    # Tipagens TypeScript e paleta de categorias
│   ├── App.tsx                     # Estado principal, filtros e tabela
│   └── main.tsx
└── package.json
```

---

Desenvolvido por [Marcos Portela](https://github.com/UmMcosmico).
