/**
 * Configurações da Listagem (engrenagem acima da tabela): colunas, ordenação e "Outros"
 * de cada lista, e os campos do Filtro Avançado e da Impressão Personalizada.
 */
import { GARANTIAS, ROTULO_SITUACAO_DIVIDA, TIPOS_DIVIDA } from "@/lib/dividas/regras";
import type { CampoAvancado } from "./avancado";

export type ColunaConfig = { chave: string; rotulo: string; fixa?: boolean; padrao: boolean };

export type TelaListagem = {
  titulo: string;
  colunas: ColunaConfig[];
  /** Campos do Filtro Avançado (também são as opções de Ordenação). */
  campos: CampoAvancado[];
  /** Cadastro com Campo Auxiliar (Parâmetros > Campos Auxiliares). */
  auxiliar?: "contas" | "cartoes" | "categorias" | "contatos" | "formas" | "tags";
  /** A lista tem ordem própria (árvore das categorias): sem a aba Ordenação. */
  semOrdenacao?: boolean;
  /** Campos oferecidos na aba Ordenação, quando diferem dos do Filtro Avançado (padrão: `campos`). */
  camposOrdenacao?: { chave: string; rotulo: string }[];
  /** Ordenação de fábrica (padrão: nenhuma, a ordem que vem do banco). */
  ordenacaoPadrao?: Ordenacao[];
  /** A lista pode destacar registros de hoje, vencidos e a situação (aba Outros). */
  destaques?: boolean;
  /** A lista mostra a faixa "Saldo Anterior" no topo, que pode ser ocultada (aba Outros). */
  saldoAnterior?: boolean;
};

/** Campos da aba Ordenação da tela. */
export function camposDeOrdenacao(def: TelaListagem): { chave: string; rotulo: string }[] {
  return def.camposOrdenacao ?? def.campos;
}

const SITUACAO: CampoAvancado = { chave: "situacao", rotulo: "Situação", tipo: "lista", opcoes: [{ valor: "Ativo", rotulo: "Ativo" }, { valor: "Inativo", rotulo: "Inativo" }] };
const comuns = (aux: boolean): CampoAvancado[] => [
  { chave: "codigo", rotulo: "Código", tipo: "numero" },
  ...(aux ? [{ chave: "auxiliar", rotulo: "Campo Auxiliar", tipo: "texto" as const }] : []),
  { chave: "cadastrado", rotulo: "Cadastrado", tipo: "data" },
  { chave: "atualizado", rotulo: "Atualizado", tipo: "data" },
];
const colunasComuns = (aux: boolean): ColunaConfig[] => [
  { chave: "codigo", rotulo: "Código", padrao: false },
  ...(aux ? [{ chave: "auxiliar", rotulo: "Campo Auxiliar", padrao: false }] : []),
  { chave: "cadastrado", rotulo: "Cadastrado", padrao: false },
  { chave: "atualizado", rotulo: "Atualizado", padrao: false },
];

const UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];
const SIM_NAO: CampoAvancado["tipo"] = "booleano";

export const TELAS_LISTAGEM: Record<string, TelaListagem> = {
  lancamentos: {
    titulo: "Lançamentos",
    destaques: true,
    saldoAnterior: true,
    ordenacaoPadrao: [{ campo: "data", direcao: "asc" }],
    colunas: [
      { chave: "codigo", rotulo: "Código", padrao: false },
      { chave: "data", rotulo: "Data", fixa: true, padrao: true },
      { chave: "dataCompra", rotulo: "Data de Compra", padrao: false },
      { chave: "dataReferencia", rotulo: "Data de Referência", padrao: false },
      { chave: "dataPagamento", rotulo: "Data de Pagamento", padrao: false },
      { chave: "banco", rotulo: "Logotipo do Banco ou Cartão", padrao: true },
      { chave: "conta", rotulo: "Conta Financeira ou Cartão", padrao: false },
      { chave: "contato", rotulo: "Cliente ou Fornecedor", padrao: true },
      { chave: "cor", rotulo: "Cor da Categoria", padrao: true },
      { chave: "descricao", rotulo: "Descrição", fixa: true, padrao: true },
      { chave: "documento", rotulo: "Documento", padrao: false },
      { chave: "categoria", rotulo: "Categoria", padrao: false },
      { chave: "forma", rotulo: "Forma de Pagamento", padrao: false },
      { chave: "tags", rotulo: "Tags", padrao: false },
      { chave: "observacao", rotulo: "Observação", padrao: false },
      { chave: "anexos", rotulo: "Anexos", padrao: false },
      { chave: "valorPago", rotulo: "Valor Pago", padrao: false },
      { chave: "valor", rotulo: "Valor", fixa: true, padrao: true },
      { chave: "situacao", rotulo: "Situação", padrao: true },
      { chave: "saldo", rotulo: "Saldo Acumulado", padrao: false },
    ],
    // O Filtro Avançado de Lançamentos tem campos próprios (lib/lancamentos/avancado.ts): aqui só a ordenação.
    campos: [],
    camposOrdenacao: [
      { chave: "codigo", rotulo: "Código" },
      { chave: "data", rotulo: "Data" },
      { chave: "dataCompra", rotulo: "Data de Compra" },
      { chave: "dataReferencia", rotulo: "Data de Referência" },
      { chave: "dataPagamento", rotulo: "Data de Pagamento" },
      { chave: "conta", rotulo: "Conta Financeira ou Cartão" },
      { chave: "contato", rotulo: "Cliente ou Fornecedor" },
      { chave: "descricao", rotulo: "Descrição" },
      { chave: "documento", rotulo: "Documento" },
      { chave: "categoria", rotulo: "Categoria" },
      { chave: "forma", rotulo: "Forma de Pagamento" },
      { chave: "valor", rotulo: "Valor" },
    ],
  },
  dividas: {
    titulo: "Minhas Dívidas",
    colunas: [
      { chave: "divida", rotulo: "Dívida", fixa: true, padrao: true },
      { chave: "tipo", rotulo: "Tipo", padrao: true },
      { chave: "situacao", rotulo: "Situação", padrao: true },
      { chave: "proximo", rotulo: "Próximo Vencimento", padrao: true },
      { chave: "parcelas", rotulo: "Parcelas", padrao: true },
      { chave: "taxa", rotulo: "Taxa (% a.m.)", padrao: true },
      { chave: "saldo", rotulo: "Saldo Devedor", padrao: true },
      { chave: "progresso", rotulo: "Progresso", padrao: true },
      ...colunasComuns(false),
    ],
    campos: [
      { chave: "descricao", rotulo: "Dívida", tipo: "texto" },
      { chave: "credor", rotulo: "Credor", tipo: "texto" },
      { chave: "tipo", rotulo: "Tipo", tipo: "lista", opcoes: TIPOS_DIVIDA.map((t) => ({ valor: t.rotulo, rotulo: t.rotulo })) },
      { chave: "situacao", rotulo: "Situação", tipo: "lista", opcoes: Object.values(ROTULO_SITUACAO_DIVIDA).map((r) => ({ valor: r, rotulo: r })) },
      { chave: "garantia", rotulo: "Garantia", tipo: "lista", opcoes: GARANTIAS.map((g) => ({ valor: g.rotulo, rotulo: g.rotulo })) },
      { chave: "proximo", rotulo: "Próximo Vencimento", tipo: "data" },
      { chave: "contratacao", rotulo: "Data da Contratação", tipo: "data" },
      { chave: "parcelasPagas", rotulo: "Parcelas Pagas", tipo: "numero" },
      { chave: "parcelasTotal", rotulo: "Total de Parcelas", tipo: "numero" },
      { chave: "taxa", rotulo: "Taxa (% a.m.)", tipo: "numero" },
      { chave: "saldo", rotulo: "Saldo Devedor", tipo: "dinheiro" },
      { chave: "valorOriginal", rotulo: "Valor Original", tipo: "dinheiro" },
      { chave: "diasAtraso", rotulo: "Dias de Atraso", tipo: "numero" },
      ...comuns(false),
    ],
  },
  "contas-financeiras": {
    titulo: "Contas Financeiras",
    auxiliar: "contas",
    colunas: [
      { chave: "conta", rotulo: "Conta Financeira", fixa: true, padrao: true },
      { chave: "tipo", rotulo: "Tipo", padrao: true },
      { chave: "saldo", rotulo: "Saldo Inicial", padrao: true },
      { chave: "saldoAtual", rotulo: "Saldo Atual", padrao: true },
      { chave: "saldos", rotulo: "Nos saldos", padrao: true },
      { chave: "situacao", rotulo: "Situação", padrao: true },
      ...colunasComuns(true),
    ],
    campos: [
      { chave: "descricao", rotulo: "Conta Financeira", tipo: "texto" },
      { chave: "banco", rotulo: "Banco", tipo: "texto" },
      { chave: "tipo", rotulo: "Tipo", tipo: "texto" },
      { chave: "saldoInicial", rotulo: "Saldo Inicial", tipo: "dinheiro" },
      { chave: "saldoAtual", rotulo: "Saldo Atual", tipo: "dinheiro" },
      { chave: "considerar", rotulo: "Considerar nos saldos", tipo: SIM_NAO },
      SITUACAO,
      ...comuns(true),
    ],
  },
  "cartoes-de-credito": {
    titulo: "Cartões de Crédito",
    auxiliar: "cartoes",
    colunas: [
      { chave: "cartao", rotulo: "Cartão de Crédito", fixa: true, padrao: true },
      { chave: "fechamento", rotulo: "Fechamento", padrao: true },
      { chave: "vencimento", rotulo: "Vencimento", padrao: true },
      { chave: "pagamento", rotulo: "Conta para Pagamento", padrao: true },
      { chave: "uso", rotulo: "Uso do Limite", padrao: true },
      { chave: "limite", rotulo: "Limite", padrao: true },
      { chave: "situacao", rotulo: "Situação", padrao: true },
      { chave: "faturas", rotulo: "Faturas", padrao: true },
      ...colunasComuns(true),
    ],
    campos: [
      { chave: "descricao", rotulo: "Cartão de Crédito", tipo: "texto" },
      { chave: "banco", rotulo: "Bandeira ou Emissor", tipo: "texto" },
      { chave: "fechamento", rotulo: "Dia do Fechamento", tipo: "numero" },
      { chave: "vencimento", rotulo: "Dia do Vencimento", tipo: "numero" },
      { chave: "conta", rotulo: "Conta para Pagamento", tipo: "texto" },
      { chave: "limite", rotulo: "Limite", tipo: "dinheiro" },
      { chave: "ilimitado", rotulo: "Ilimitado", tipo: SIM_NAO },
      SITUACAO,
      ...comuns(true),
    ],
  },
  categorias: {
    titulo: "Categorias",
    auxiliar: "categorias",
    semOrdenacao: true,
    colunas: [
      { chave: "cor", rotulo: "Cor", padrao: true },
      { chave: "numero", rotulo: "Numeração", padrao: true },
      { chave: "categoria", rotulo: "Categoria", fixa: true, padrao: true },
      { chave: "tipo", rotulo: "Tipo", padrao: true },
      { chave: "situacao", rotulo: "Situação", padrao: true },
      ...colunasComuns(true),
    ],
    campos: [
      { chave: "nome", rotulo: "Categoria", tipo: "texto" },
      { chave: "numero", rotulo: "Numeração", tipo: "texto" },
      { chave: "tipo", rotulo: "Tipo", tipo: "lista", opcoes: [{ valor: "Receita", rotulo: "Receita" }, { valor: "Despesa", rotulo: "Despesa" }, { valor: "Especial", rotulo: "Especial" }] },
      { chave: "nivel", rotulo: "Nível", tipo: "numero" },
      SITUACAO,
      ...comuns(true),
    ],
  },
  "clientes-e-fornecedores": {
    titulo: "Clientes e Fornecedores",
    auxiliar: "contatos",
    colunas: [
      { chave: "nome", rotulo: "Nome", fixa: true, padrao: true },
      { chave: "documento", rotulo: "CPF ou CNPJ", padrao: false },
      { chave: "email", rotulo: "E-mail", padrao: false },
      { chave: "telefone", rotulo: "Telefone", padrao: true },
      { chave: "cidade", rotulo: "Cidade", padrao: true },
      { chave: "papel", rotulo: "Tipo", padrao: true },
      { chave: "situacao", rotulo: "Situação", padrao: true },
      ...colunasComuns(true),
    ],
    campos: [
      { chave: "nome", rotulo: "Nome", tipo: "texto" },
      { chave: "razaoSocial", rotulo: "Razão Social", tipo: "texto" },
      { chave: "pessoa", rotulo: "Pessoa", tipo: "lista", opcoes: [{ valor: "Física", rotulo: "Física" }, { valor: "Jurídica", rotulo: "Jurídica" }] },
      { chave: "documento", rotulo: "Documento", tipo: "texto" },
      { chave: "email", rotulo: "E-mail", tipo: "texto" },
      { chave: "telefone", rotulo: "Telefone", tipo: "texto" },
      {
        chave: "sexo",
        rotulo: "Sexo",
        tipo: "lista",
        opcoes: [
          { valor: "Masculino", rotulo: "Masculino" },
          { valor: "Feminino", rotulo: "Feminino" },
          { valor: "Outro", rotulo: "Outro" },
          { valor: "Não informado", rotulo: "Não informado" },
        ],
      },
      { chave: "nascimento", rotulo: "Nascimento", tipo: "data" },
      { chave: "cliente", rotulo: "Cliente", tipo: SIM_NAO },
      { chave: "fornecedor", rotulo: "Fornecedor", tipo: SIM_NAO },
      { chave: "cep", rotulo: "CEP", tipo: "texto" },
      { chave: "endereco", rotulo: "Endereço", tipo: "texto" },
      { chave: "numero", rotulo: "Número", tipo: "texto" },
      { chave: "complemento", rotulo: "Complemento", tipo: "texto" },
      { chave: "bairro", rotulo: "Bairro", tipo: "texto" },
      { chave: "cidade", rotulo: "Cidade", tipo: "texto" },
      { chave: "uf", rotulo: "Estado", tipo: "lista", opcoes: UFS.map((u) => ({ valor: u, rotulo: u })) },
      { chave: "observacoes", rotulo: "Observação", tipo: "texto" },
      SITUACAO,
      ...comuns(true),
    ],
  },
  "formas-de-pagamento": {
    titulo: "Formas de Pagamento",
    auxiliar: "formas",
    colunas: [
      { chave: "forma", rotulo: "Forma de Pagamento", fixa: true, padrao: true },
      { chave: "sigla", rotulo: "Sigla", padrao: true },
      { chave: "situacao", rotulo: "Situação", padrao: true },
      ...colunasComuns(true),
    ],
    campos: [{ chave: "descricao", rotulo: "Forma de Pagamento", tipo: "texto" }, { chave: "sigla", rotulo: "Sigla", tipo: "texto" }, SITUACAO, ...comuns(true)],
  },
  tags: {
    titulo: "Tags",
    auxiliar: "tags",
    colunas: [{ chave: "tag", rotulo: "Tag", fixa: true, padrao: true }, { chave: "situacao", rotulo: "Situação", padrao: true }, ...colunasComuns(true)],
    campos: [{ chave: "descricao", rotulo: "Tag", tipo: "texto" }, SITUACAO, ...comuns(true)],
  },
  auditoria: {
    titulo: "Auditoria",
    colunas: [
      { chave: "horario", rotulo: "Horário", fixa: true, padrao: true },
      { chave: "descricao", rotulo: "Descrição", fixa: true, padrao: true },
      { chave: "dados", rotulo: "Dados", padrao: true },
      { chave: "tela", rotulo: "Tela", padrao: false },
      { chave: "acao", rotulo: "Ação", padrao: false },
      { chave: "codigo", rotulo: "Código", padrao: false },
    ],
    campos: [],
    semOrdenacao: true,
  },
};

export const POR_PAGINA_OPCOES = [10, 15, 20, 30, 50, 100] as const;

/** Um critério de ordenação; a lista pode ter vários, na ordem de prioridade. */
export type Ordenacao = { campo: string; direcao: "asc" | "desc" };

export type Destaques = { hoje: boolean; vencidos: boolean; situacao: boolean };
export const DESTAQUES_PADRAO: Destaques = { hoje: true, vencidos: true, situacao: true };

/** Tela gravada à parte com a aparência que vale para todas as listas. */
export const TELA_GLOBAL = "*";

export type PreferenciaListagem = {
  /** Colunas visíveis. */
  colunas: string[];
  ordenacao: Ordenacao[];
  porPagina: number;
  /** Mostra todos os registros de uma vez, sem páginas. */
  semPaginacao: boolean;
  /** Aparência em todas as listagens. */
  destacarPares: boolean;
  compactar: boolean;
  destaques: Destaques;
  /** Mostra a faixa "Saldo Anterior" no topo da lista (e na impressão/exportação). Só nas telas com `saldoAnterior`. */
  mostrarSaldoAnterior: boolean;
};

export function preferenciaPadrao(tela: string): PreferenciaListagem {
  const t = TELAS_LISTAGEM[tela];
  return {
    colunas: t ? t.colunas.filter((c) => c.padrao || c.fixa).map((c) => c.chave) : [],
    ordenacao: t?.ordenacaoPadrao ?? [],
    porPagina: 20,
    semPaginacao: false,
    destacarPares: true,
    compactar: false,
    destaques: { ...DESTAQUES_PADRAO },
    mostrarSaldoAnterior: true,
  };
}

type Gravada = Partial<{ colunas: unknown; ordenacao: unknown; porPagina: unknown; semPaginacao: unknown; destacarPares: unknown; compactar: unknown; destaques: unknown; mostrarSaldoAnterior: unknown }>;

/** Confere o que veio do banco (ou da tela): só colunas e campos que existem, fixas sempre visíveis. */
export function normalizarPreferencia(tela: string, gravada: Gravada | null | undefined): PreferenciaListagem {
  const t = TELAS_LISTAGEM[tela];
  const padrao = preferenciaPadrao(tela);
  if (!t || !gravada) return padrao;
  const existentes = t.colunas.map((c) => c.chave);
  const lista = Array.isArray(gravada.colunas) ? gravada.colunas.filter((c): c is string => typeof c === "string" && existentes.includes(c)) : [];
  const colunas = lista.length ? [...new Set([...t.colunas.filter((c) => c.fixa).map((c) => c.chave), ...lista])] : padrao.colunas;
  // Aceita também o formato antigo (um só critério, fora de uma lista).
  const bruta = gravada.ordenacao === undefined || gravada.ordenacao === null ? null : Array.isArray(gravada.ordenacao) ? gravada.ordenacao : [gravada.ordenacao];
  const permitidos = camposDeOrdenacao(t).map((c) => c.chave);
  const ordenacao: Ordenacao[] = t.semOrdenacao
    ? []
    : bruta === null
      ? padrao.ordenacao
      : bruta
          .filter((o): o is { campo: string; direcao?: unknown } => !!o && typeof o === "object" && typeof (o as { campo?: unknown }).campo === "string" && permitidos.includes((o as { campo: string }).campo))
          .map((o) => ({ campo: o.campo, direcao: o.direcao === "desc" ? ("desc" as const) : ("asc" as const) }))
          .filter((o, i, todos) => todos.findIndex((x) => x.campo === o.campo) === i);
  const porPagina = (POR_PAGINA_OPCOES as readonly number[]).includes(Number(gravada.porPagina)) ? Number(gravada.porPagina) : padrao.porPagina;
  const d = (gravada.destaques ?? {}) as Partial<Record<keyof Destaques, unknown>>;
  const destaque = (k: keyof Destaques) => (typeof d[k] === "boolean" ? (d[k] as boolean) : DESTAQUES_PADRAO[k]);
  return {
    colunas,
    ordenacao,
    porPagina,
    semPaginacao: gravada.semPaginacao === true,
    destacarPares: typeof gravada.destacarPares === "boolean" ? gravada.destacarPares : true,
    compactar: typeof gravada.compactar === "boolean" ? gravada.compactar : false,
    destaques: { hoje: destaque("hoje"), vencidos: destaque("vencidos"), situacao: destaque("situacao") },
    mostrarSaldoAnterior: gravada.mostrarSaldoAnterior !== false,
  };
}

/** Só as colunas ligadas (as que não estão na configuração, como o menu de três pontos, ficam sempre). */
export function colunasVisiveis<C extends { chave: string }>(tela: string, colunas: C[], pref: PreferenciaListagem): C[] {
  const t = TELAS_LISTAGEM[tela];
  if (!t) return colunas;
  const configuraveis = new Set(t.colunas.map((c) => c.chave));
  return colunas.filter((c) => !configuraveis.has(c.chave) || pref.colunas.includes(c.chave));
}
