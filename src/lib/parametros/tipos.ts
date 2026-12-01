/**
 * Configurações > Parâmetros e Recursos: formato, valores padrão e leitura segura.
 * Ficam na tabela "configuracao" (chave e valor). Este arquivo serve à tela e ao servidor.
 */

/** Cadastros que podem ter um Campo Auxiliar (um texto extra no cadastro). */
export const CADASTROS_AUXILIARES = [
  { chave: "contas", rotulo: "Contas Financeiras" },
  { chave: "cartoes", rotulo: "Cartões de Crédito" },
  { chave: "categorias", rotulo: "Categorias" },
  { chave: "contatos", rotulo: "Clientes e Fornecedores" },
  { chave: "formas", rotulo: "Formas de Pagamento" },
  { chave: "tags", rotulo: "Tags" },
] as const;
export type CadastroAuxiliar = (typeof CADASTROS_AUXILIARES)[number]["chave"];
export type CampoAuxiliar = { ativo: boolean; rotulo: string };

export const OPCOES_NOVO_ATUALIZADO = [
  { valor: 0, rotulo: "Não destacar" },
  { valor: 24, rotulo: "Últimas 24 horas" },
  { valor: 72, rotulo: "Últimos 3 dias" },
  { valor: 168, rotulo: "Últimos 7 dias" },
  { valor: 720, rotulo: "Últimos 30 dias" },
] as const;

export const OPCOES_PREVISAO = [30, 60, 90, 180, 360, 720] as const;

export type Parametros = {
  /** Texto do cabeçalho do sistema e das impressões. */
  titulo: string;
  exibirCores: boolean;
  exibirNumeracao: boolean;
  /** Por quantas horas um cadastro novo ou alterado fica com o destaque laranja (0 = não destaca). */
  novoAtualizadoHoras: number;
  previsaoRecorrenteDias: number;
  pagamentoParcial: boolean;
  /** Novo lançamento já vem com a Data de Referência preenchida com hoje (desligado por padrão). */
  sugerirDataReferencia: boolean;
  campos: { dataReferencia: boolean; documento: boolean; observacao: boolean; anexos: boolean };
  camposAuxiliares: Record<CadastroAuxiliar, CampoAuxiliar>;
  /** Gestão de Dívidas: multa e juros de mora padrão e as contas do Simulador (reserva, sobra e cenários). */
  dividas: {
    multaPadraoPct: number;
    moraMensalPct: number;
    /** Reserva mínima: quantos meses de despesas médias. */
    reservaMeses: number;
    /** Contas que formam a reserva. Vazio: as contas dos tipos Poupança e Investimento. */
    contasReserva: number[];
    /** Quantos meses fechados entram na média da sobra mensal. */
    sobraMeses: number;
    /** Percentual da sobra livre que cada cenário usa. */
    cenarios: { conservador: number; intermediario: number; acelerado: number };
    /** Consultor Gui: parcelas do mês acima deste % da renda dão um alerta de atenção. */
    limiteRendaAtencaoPct: number;
    /** Consultor Gui: acima deste % da renda o alerta é alto. */
    limiteRendaAltaPct: number;
    /** Consultor Gui: dívida com taxa ao mês acima deste valor é "taxa muito alta". */
    limiteTaxaAltaPct: number;
    /** Consultor Gui: rendimento estimado da reserva (% ao mês), para comparar com a taxa das dívidas. */
    rendimentoReservaPct: number;
    /** Consultor Gui: dívida atrasada há mais de N dias sugere abrir negociação. */
    diasParaNegociar: number;
    /** Regras do Consultor desligadas (R1, R2...). */
    alertasDesligados: string[];
    /** Mostra o cartão Dívidas na Visão Geral principal (quando há dívida ativa). */
    cartaoVisaoGeral: boolean;
  };
  /** Consultor com IA (fase D6): provedor, modelo e limite de perguntas por dia. A chave NÃO fica aqui: vem de GUI_IA_CHAVE. */
  ia: { provedor: string; modelo: string; limiteDiario: number };
};

/** Recursos que podem ser desligados. Desligado, some dos menus e a tela avisa que está desativado. */
export const RECURSOS = [
  { chave: "cartoes", rotulo: "Cartões de Crédito", descricao: "Cartões, faturas e limite.", telas: ["/cadastros/cartoes-de-credito"] },
  { chave: "recorrentes", rotulo: "Lançamentos Recorrentes", descricao: "Contas que se repetem e Planos.", telas: ["/financeiro/recorrentes"] },
  { chave: "agenda", rotulo: "Agenda", descricao: "Calendário com o que vence em cada dia.", telas: ["/financeiro/agenda"] },
  { chave: "contatos", rotulo: "Clientes e Fornecedores", descricao: "Cadastro de pessoas e empresas.", telas: ["/cadastros/clientes-e-fornecedores"] },
  { chave: "formas_pagamento", rotulo: "Formas de Pagamento", descricao: "Pix, boleto, dinheiro...", telas: ["/cadastros/formas-de-pagamento"] },
  { chave: "tags", rotulo: "Tags", descricao: "Etiquetas livres nos lançamentos.", telas: ["/cadastros/tags"] },
  { chave: "orcamentos", rotulo: "Orçamentos", descricao: "Limites de gasto por categoria.", telas: ["/gestao/orcamentos"] },
  { chave: "dividas", rotulo: "Gestão de Dívidas", descricao: "Dívidas, parcelas, saldo devedor e contas em aberto.", telas: ["/gestao/dividas"] },
  { chave: "consultor_ia", rotulo: "Consultor com IA", descricao: "Chat livre com uma IA externa no Consultor Gui (opcional, desligado por padrão).", telas: [], padrao: false },
  { chave: "importacao", rotulo: "Importação", descricao: "Extratos OFX e CSV do banco.", telas: ["/financeiro/importacoes"] },
  { chave: "exportacao", rotulo: "Exportação", descricao: "Exportar listas para Excel e CSV.", telas: [] },
  { chave: "impressao", rotulo: "Impressão", descricao: "Impressão em PDF das listas e relatórios.", telas: [] },
] as const;
export type Recurso = (typeof RECURSOS)[number]["chave"];
/** Recursos que já nascem desligados (a pessoa precisa ligar de propósito). */
const DESLIGADOS_POR_PADRAO = new Set<string>(RECURSOS.filter((r) => "padrao" in r && r.padrao === false).map((r) => r.chave));
export type Recursos = Record<Recurso, boolean>;

const bool = (v: unknown, padrao: boolean) => (typeof v === "boolean" ? v : padrao);
/** Porcentagem de 0 a 100 (multa e juros de atraso); fora disso volta ao padrão. */
const percentual = (v: unknown, padrao: number) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 100 ? v : padrao);

const inteiroEntre = (v: unknown, min: number, max: number, padrao: number) => (typeof v === "number" && Number.isInteger(v) && v >= min && v <= max ? v : padrao);

/** Monta os Parâmetros a partir das linhas da tabela, com o padrão para o que faltar ou estiver errado. */
export function lerParametrosDe(c: Record<string, unknown>): Parametros {
  const horas = Number(c["novo_ou_atualizado_horas"]);
  const dias = Number(c["previsao_recorrente_dias"]);
  const auxGravado = (c["campos_auxiliares"] ?? {}) as Record<string, unknown>;
  const camposAuxiliares = {} as Record<CadastroAuxiliar, CampoAuxiliar>;
  for (const { chave } of CADASTROS_AUXILIARES) {
    const v = (auxGravado && typeof auxGravado === "object" ? auxGravado[chave] : null) as Partial<CampoAuxiliar> | null;
    camposAuxiliares[chave] = {
      ativo: bool(v?.ativo, false),
      rotulo: typeof v?.rotulo === "string" && v.rotulo.trim() ? v.rotulo.trim().slice(0, 40) : "Campo Auxiliar",
    };
  }
  return {
    titulo: typeof c["titulo"] === "string" ? (c["titulo"] as string).slice(0, 60) : "Gui",
    exibirCores: bool(c["categorias.exibir_cores"], true),
    exibirNumeracao: bool(c["categorias.exibir_numeracao"], true),
    novoAtualizadoHoras: OPCOES_NOVO_ATUALIZADO.some((o) => o.valor === horas) ? horas : 24,
    previsaoRecorrenteDias: Number.isInteger(dias) && dias > 0 && dias <= 3650 ? dias : 360,
    pagamentoParcial: bool(c["pagamento_parcial.ativo"], true),
    sugerirDataReferencia: bool(c["lancamentos.sugerir_data_referencia"], false),
    campos: {
      dataReferencia: bool(c["campos.data_referencia"], true),
      documento: bool(c["campos.documento"], true),
      observacao: bool(c["campos.observacao"], true),
      anexos: bool(c["campos.anexos"], true),
    },
    camposAuxiliares,
    dividas: {
      multaPadraoPct: percentual(c["dividas.multa_padrao"], 2),
      moraMensalPct: percentual(c["dividas.mora_padrao"], 1),
      reservaMeses: inteiroEntre(c["dividas.reserva_meses"], 0, 24, 3),
      contasReserva: Array.isArray(c["dividas.contas_reserva"]) ? (c["dividas.contas_reserva"] as unknown[]).filter((x): x is number => Number.isInteger(x) && (x as number) > 0) : [],
      sobraMeses: inteiroEntre(c["dividas.sobra_meses"], 1, 12, 3),
      cenarios: {
        conservador: percentual(c["dividas.cenario_conservador"], 25),
        intermediario: percentual(c["dividas.cenario_intermediario"], 50),
        acelerado: percentual(c["dividas.cenario_acelerado"], 100),
      },
      limiteRendaAtencaoPct: percentual(c["dividas.limite_renda_atencao"], 30),
      limiteRendaAltaPct: percentual(c["dividas.limite_renda_alta"], 50),
      limiteTaxaAltaPct: percentual(c["dividas.limite_taxa_alta"], 6),
      rendimentoReservaPct: percentual(c["dividas.rendimento_reserva"], 0.8),
      diasParaNegociar: inteiroEntre(c["dividas.dias_negociar"], 1, 3650, 90),
      alertasDesligados: Array.isArray(c["dividas.alertas_desligados"]) ? (c["dividas.alertas_desligados"] as unknown[]).filter((x): x is string => typeof x === "string" && /^R\d{1,2}$/.test(x)) : [],
      cartaoVisaoGeral: bool(c["dividas.cartao_visao_geral"], true),
    },
    ia: {
      provedor: typeof c["ia.provedor"] === "string" && /^[a-z0-9_-]{1,30}$/.test(c["ia.provedor"] as string) ? (c["ia.provedor"] as string) : "gemini",
      modelo: typeof c["ia.modelo"] === "string" && /^[A-Za-z0-9._-]{1,80}$/.test(c["ia.modelo"] as string) ? (c["ia.modelo"] as string) : "gemini-2.5-flash",
      limiteDiario: inteiroEntre(c["ia.limite_diario"], 1, 200, 20),
    },
  };
}

export function lerRecursosDe(c: Record<string, unknown>): Recursos {
  const r = {} as Recursos;
  for (const { chave } of RECURSOS) r[chave] = bool(c[`recursos.${chave}`], !DESLIGADOS_POR_PADRAO.has(chave));
  return r;
}

/** Telas (endereços) escondidas pelos recursos desligados. */
export function telasOcultas(r: Recursos): string[] {
  return RECURSOS.filter((x) => !r[x.chave]).flatMap((x) => [...x.telas]);
}

/** Um cadastro é "novo ou atualizado" dentro do período escolhido nos Parâmetros. */
export function novoOuAtualizado(atualizadoEm: Date | string | null | undefined, horas: number, agora = Date.now()): boolean {
  if (!horas || !atualizadoEm) return false;
  const t = new Date(atualizadoEm).getTime();
  return Number.isFinite(t) && agora - t <= horas * 3600_000 && t <= agora + 60_000;
}
