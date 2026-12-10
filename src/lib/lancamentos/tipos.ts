/** Tipos compartilhados entre a tela de Lançamentos (navegador) e o servidor. */
import type { SituacaoFatura } from "@/lib/cartoes/regras";
import type { DataDoFiltro, ModoPeriodo } from "./periodo";
import type { Situacao, TipoLancamento } from "./regras";

export type Aba = "todos" | "receitas" | "despesas" | "transferencias" | "recorrentes";
export type FiltroSituacao = "" | "nao_realizado" | "realizado" | "a_vencer" | "vencido";

export type OperadorFiltro = "" | "dif";

/** Valor do filtro "Conta ou Cartão" que mostra só as contas financeiras: dos cartões, só a linha da fatura. */
export const SOMENTE_CONTAS = "contas";

/** Ids das contas escolhidas no filtro "Conta ou Cartão" ("conta:3" ou várias: "conta:3,conta:5"). Vazio se não for conta. */
export const contasDoDestino = (destino: string): number[] => (destino.startsWith("conta:") ? destino.split(",").map((x) => Number(x.slice(6))) : []);

/** Monta o valor do filtro a partir das contas escolhidas (sem repetidas). */
export const destinoDasContas = (ids: number[]): string => [...new Set(ids)].map((id) => `conta:${id}`).join(",");

/** Nome do que está no filtro "Conta ou Cartão" ("Bradesco, Banco do Brasil" com várias contas); null sem filtro. */
export function rotuloDoDestino(destino: string, destinos: OpcaoDestino[]): string | null {
  if (!destino) return null;
  if (destino === SOMENTE_CONTAS) return "Somente contas";
  return destino
    .split(",")
    .map((v) => destinos.find((d) => d.valor === v)?.rotulo ?? "?")
    .join(", ");
}

export type Filtros = {
  mes: string; // "2026-11" (no Hoje, Semana e Personalizado: o mês do início)
  /** Hoje (dia), Semana, Mês ou Personalizado ("periodo" da URL; vazio = mês). */
  periodo: ModoPeriodo;
  /** O período já resolvido em datas (de "mes", "de" e "ate" da URL). */
  inicio: string;
  fim: string;
  /** Qual data do lançamento o período filtra ("considerar" da URL; vazio = vencimento). */
  considerar: DataDoFiltro;
  aba: Aba;
  destino: string; // "", "contas" (Somente contas), "conta:3", várias contas "conta:3,conta:5" ou "cartao:2"
  situacao: FiltroSituacao;
  busca: string;
  detalhar: boolean;
  categoria: string;
  forma: string;
  contato: string;
  tag: string;
  /** Operador de cada filtro acima: "" = igual, "dif" = diferente. */
  categoriaOp: OperadorFiltro;
  formaOp: OperadorFiltro;
  contatoOp: OperadorFiltro;
  tagOp: OperadorFiltro;
  /** Filtro Avançado ("av" da URL). */
  avancado: string;
};

export type ItemDetalhe = { id: number; tipo: "receita" | "despesa"; descricao: string; valorCentavos: number; categoria: string; categoriaCor: string };

/** Uma linha da lista: um lançamento ou uma fatura de cartão (agrupando as compras). */
export type LinhaLista = {
  chave: string;
  id: number | null; // null para a linha da fatura
  faturaId: number | null;
  /** Só na linha da fatura: Aberta, Fechada ou Paga. */
  faturaSituacao: SituacaoFatura | null;
  tipo: TipoLancamento;
  formato: "simples" | "detalhado";
  descricao: string;
  /** Com sinal: entradas positivas, saídas negativas. */
  valorCentavos: number;
  data: string;
  dataPagamento: string | null;
  dataCompra: string | null;
  dataReferencia: string | null;
  documento: string | null;
  /** Valor pago (positivo), quando já foi pago. */
  valorPagoCentavos: number | null;
  situacao: Situacao;
  contaOuCartao: string;
  bancoCodigo: string | null;
  bancoNome: string | null;
  eCartao: boolean;
  /** Conta do lançamento (null no cartão e na linha da fatura). */
  contaId?: number | null;
  cartaoId: number | null;
  categoria: string | null;
  categoriaCor: string | null;
  contato: string | null;
  forma: string | null;
  tags: string[];
  parcela: string | null; // "2/12"
  parcelamentoId: number | null;
  transferenciaId: number | null;
  /** Lançamento gravado a partir de um recorrente. */
  recorrenciaId: number | null;
  /** Dívida (Gestão de Dívidas) a que o lançamento pertence. */
  dividaId?: number | null;
  dividaNome?: string | null;
  /** Ocorrência prevista de um recorrente (ainda não gravada): id é null. */
  previsto: Ocorrencia | null;
  realizarAutomaticamente: boolean;
  /** Pago com valor diferente: o valor que o lançamento tinha antes (positivo). */
  valorOriginalCentavos?: number | null;
  /** Restante de um pagamento parcial. */
  restante?: boolean;
  observacao: boolean;
  anexos: number;
  itens: ItemDetalhe[];
  compras: LinhaLista[]; // só na linha da fatura
};

/** Uma ocorrência de recorrente: a regra e a data original. */
export type Ocorrencia = { recorrenciaId: number; data: string };

export type Resumo = {
  receitas: number;
  despesas: number;
  total: number;
  /** null quando o filtro é um cartão (cartão não tem saldo). */
  saldoAnterior: number | null;
  saldoPrevisto: number | null;
  saldoAtual: number | null;
};

export type OpcaoDestino = { valor: string; rotulo: string; grupo: "Contas" | "Cartões"; bancoCodigo: string | null; bancoNome: string | null; ativo: boolean };
export type OpcaoCategoria = { id: number; rotulo: string; cor: string; natureza: "receita" | "despesa"; nivel: number; ativo: boolean };
export type OpcaoSimples = { id: number; rotulo: string; ativo: boolean };
export type OpcaoCartao = { id: number; diaFechamento: number; diaVencimento: number };

export type Opcoes = {
  destinos: OpcaoDestino[];
  cartoes: OpcaoCartao[];
  categorias: OpcaoCategoria[];
  formas: OpcaoSimples[];
  contatos: OpcaoSimples[];
  tags: OpcaoSimples[];
};

export type ItemFormulario = { chave: string; tipo: "receita" | "despesa"; descricao: string; valor: string; categoriaId: string };
export type ParcelaFormulario = { numero: number; descricao: string; data: string; valor: string };

export type DadosParcelar = {
  periodicidade: string;
  quantidade: string;
  iniciarNaParcela: string;
  dividirValor: boolean;
  incluirParcelaNaDescricao: boolean;
  /** Parcelas conferidas/editadas em "Ver Parcelas" (vazio = gerar do jeito padrão). */
  parcelas: ParcelaFormulario[];
};

/** O que o formulário Novo Lançamento envia ao servidor. */
export type DadosLancamento = {
  aba: "simples" | "detalhado" | "transferencia";
  tipo: "receita" | "despesa";
  descricao: string;
  valor: string;
  data: string;
  pago: boolean;
  dataPagamento: string;
  realizarAutomaticamente: boolean;
  destino: string;
  contaDestinoId: string;
  categoriaId: string;
  formaPagamentoId: string;
  contatoId: string;
  tagIds: number[];
  documento: string;
  dataReferencia: string;
  observacao: string;
  itens: ItemFormulario[];
  parcelar: DadosParcelar | null;
  /** "Gerar Recorrente" ligado no Novo Lançamento. */
  recorrente?: DadosRecorrencia | null;
  /** Editando uma ocorrência prevista: ao salvar, ela vira lançamento. */
  ocorrencia?: Ocorrencia | null;
};

/** Bloco de recorrência (Intervalo, Dia Fixo, Início, Repetições ou Fim, Apenas dia útil). */
export type DadosRecorrencia = {
  intervalo: string;
  intervaloDias: string;
  diaFixo: string;
  dataInicio: string;
  fim: "repeticoes" | "data";
  repeticoes: string;
  dataFim: string;
  apenasDiaUtil: boolean;
};

export type AnexoInfo = { id: number; nomeArquivo: string; tipoMime: string; tamanhoBytes: number };

/** Lançamento carregado para edição. */
export type LancamentoEdicao = { id: number; dados: DadosLancamento; anexos: AnexoInfo[]; parcela: string | null; parcelamentoId: number | null };
