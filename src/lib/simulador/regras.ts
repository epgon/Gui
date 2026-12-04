/**
 * Contas do Simulador de Saldo (sem banco de dados). Testes em regras.test.ts.
 * Datas no formato "2026-12-04"; dinheiro em centavos, com sinal (entrada +, saída -).
 * Nada aqui é gravado: o navegador chama estas funções de novo a cada checkbox.
 */
import { parametro, type ParametrosBusca } from "@/lib/cadastros/filtros";
import { dataValida } from "@/lib/datas";
import { mesDe, somarDias } from "@/lib/lancamentos/regras";
import { contasDoDestino, destinoDasContas } from "@/lib/lancamentos/tipos";

/** Até quantos dias a simulação mostra de uma vez (e quanto o início pode ficar no futuro). */
export const LIMITE_SIMULADOR_DIAS = 366;

export type FiltrosSimulador = {
  /** Contas escolhidas; vazio = todas as que entram nos saldos. */
  contas: number[];
  de: string;
  ate: string;
};

/** Período e contas da URL. Padrão: o mês de hoje e todas as contas dos saldos. */
export function lerFiltrosSimulador(sp: ParametrosBusca, hoje: string): FiltrosSimulador {
  const mes = mesDe(hoje.slice(0, 7));
  const partes = parametro(sp, "contas").split(",");
  const contas = partes.length <= 100 && partes.every((p) => /^conta:\d+$/.test(p)) ? [...new Set(contasDoDestino(parametro(sp, "contas")))] : [];
  let de = dataValida(parametro(sp, "de")) ? parametro(sp, "de") : mes.inicio;
  let ate = dataValida(parametro(sp, "ate")) ? parametro(sp, "ate") : mes.fim;
  if (ate < de) [de, ate] = [ate, de];
  const maisLonge = somarDias(hoje, LIMITE_SIMULADOR_DIAS);
  if (de > maisLonge) de = maisLonge;
  const limite = somarDias(de, LIMITE_SIMULADOR_DIAS - 1);
  if (ate > limite) ate = limite;
  if (ate < de) ate = de;
  return { contas, de, ate };
}

/** O que a URL guarda das contas ("conta:3,conta:5"), e a chave do que foi desmarcado no navegador. */
export const textoDasContas = (contas: number[]) => destinoDasContas(contas);
export const chaveDoArmazenamento = (de: string, ate: string, contas: number[]) => `simulador:${de}:${ate}:${textoDasContas(contas) || "todas"}`;

/**
 * Uma linha da simulação.
 * - pago: já aconteceu (data do pagamento); sempre conta.
 * - pendente: ainda não pago; o usuário marca ou desmarca.
 * - interna: transferência entre duas contas escolhidas; não muda o saldo somado.
 */
export type LinhaSimulacao = {
  chave: string;
  /** Dia em que entra na simulação (pendente vencido entra hoje). */
  data: string;
  /** Data do pagamento (pago) ou do vencimento (pendente). */
  dataOriginal: string;
  descricao: string;
  categoria: string;
  conta: string;
  valorCentavos: number;
  tipo: "pago" | "pendente" | "interna";
  vencido?: boolean;
  previsto?: boolean;
};

export type LinhaCalculada = LinhaSimulacao & {
  marcada: boolean;
  /** Saldo depois desta linha; null quando está desmarcada. */
  saldo: number | null;
};

export type DiaSimulacao = { data: string; linhas: LinhaCalculada[]; fechamento: number };

export type Simulacao = {
  /** Pendentes que entram antes do início do período (período que começa no futuro). */
  antes: DiaSimulacao[];
  /** Saldo no começo do período: o saldo real mais o que foi marcado em "antes". */
  saldoInicial: number;
  dias: DiaSimulacao[];
  entradas: number;
  saidas: number;
  /** Efeito líquido do que foi desmarcado dentro do período. */
  foraDaSimulacao: number;
  saldoFinal: number;
  /** data null = no começo do período. */
  menorSaldo: { valor: number; data: string | null };
  primeiroNegativo: { valor: number; data: string } | null;
};

/** Dia em que o lançamento entra na simulação: vencido entra hoje; nada passa do fim do período. */
export function dataNaSimulacao(data: string, hoje: string, ate: string): string {
  const d = data < hoje ? hoje : data;
  return d > ate ? ate : d;
}

/** Entradas antes das saídas no mesmo dia (o salário do dia cobre o boleto do dia). */
const grupoDoDia = (x: LinhaSimulacao) => (x.tipo === "interna" || x.valorCentavos === 0 ? 1 : x.valorCentavos > 0 ? 0 : 2);

/**
 * Junta as duas pernas de uma transferência entre contas escolhidas numa linha só, sem valor.
 * Perna sem par (a outra conta não foi escolhida, ou está fora das datas buscadas) continua como entrada ou saída.
 */
export function juntarTransferencias<T extends LinhaSimulacao & { transferenciaId?: number | null }>(itens: T[]): LinhaSimulacao[] {
  const porId = new Map<number, T[]>();
  for (const x of itens) if (x.transferenciaId != null) porId.set(x.transferenciaId, [...(porId.get(x.transferenciaId) ?? []), x]);
  const pares = new Map<number, [T, T]>();
  for (const [id, pernas] of porId) {
    const saida = pernas.find((p) => p.valorCentavos < 0);
    const entrada = pernas.find((p) => p.valorCentavos > 0);
    if (pernas.length === 2 && saida && entrada) pares.set(id, [saida, entrada]);
  }
  const visto = new Set<number>();
  const resultado: LinhaSimulacao[] = [];
  for (const x of itens) {
    const par = x.transferenciaId != null ? pares.get(x.transferenciaId) : undefined;
    if (!par) {
      const resto: LinhaSimulacao & { transferenciaId?: number | null } = { ...x };
      delete resto.transferenciaId;
      resultado.push(resto);
      continue;
    }
    if (visto.has(x.transferenciaId!)) continue;
    visto.add(x.transferenciaId!);
    const [saida, entrada] = par;
    resultado.push({
      chave: `t${x.transferenciaId}`,
      data: saida.data,
      dataOriginal: saida.dataOriginal,
      descricao: `Transferência ${saida.conta} → ${entrada.conta}`,
      categoria: "Transferência",
      conta: `${saida.conta} → ${entrada.conta}`,
      valorCentavos: 0,
      tipo: "interna",
    });
  }
  return resultado;
}

/**
 * Calcula o saldo dia a dia. `saldoReal` é o saldo real das contas no dia anterior ao primeiro dia (ou o de hoje,
 * quando o período começa no futuro). Linha desmarcada não muda o saldo; realizado e transferência interna sempre contam.
 */
export function montarSimulacao(saldoReal: number, linhas: LinhaSimulacao[], desmarcadas: ReadonlySet<string>, de: string): Simulacao {
  const ordenadas = linhas
    .map((l, i) => ({ l, i }))
    .sort((a, b) => a.l.data.localeCompare(b.l.data) || grupoDoDia(a.l) - grupoDoDia(b.l) || a.i - b.i)
    .map((x) => x.l);

  let saldo = saldoReal;
  /** Agrupa por dia, acumulando o saldo a partir do que já foi somado. */
  const agrupar = (lista: LinhaSimulacao[]): DiaSimulacao[] => {
    const dias: DiaSimulacao[] = [];
    for (const l of lista) {
      const marcada = l.tipo !== "pendente" || !desmarcadas.has(l.chave);
      if (marcada) saldo += l.valorCentavos;
      let dia = dias.at(-1);
      if (!dia || dia.data !== l.data) {
        dia = { data: l.data, linhas: [], fechamento: saldo };
        dias.push(dia);
      }
      dia.linhas.push({ ...l, marcada, saldo: marcada ? saldo : null });
      dia.fechamento = saldo;
    }
    return dias;
  };

  const antes = agrupar(ordenadas.filter((l) => l.data < de));
  const saldoInicial = saldo;
  const dias = agrupar(ordenadas.filter((l) => l.data >= de));

  let entradas = 0;
  let saidas = 0;
  let fora = 0;
  for (const l of dias.flatMap((d) => d.linhas)) {
    if (!l.marcada) fora += l.valorCentavos;
    else if (l.valorCentavos > 0) entradas += l.valorCentavos;
    else saidas -= l.valorCentavos;
  }

  let menor: Simulacao["menorSaldo"] = { valor: saldoInicial, data: null };
  let primeiroNegativo: Simulacao["primeiroNegativo"] = saldoInicial < 0 ? { valor: saldoInicial, data: de } : null;
  for (const d of dias) {
    if (d.fechamento < menor.valor) menor = { valor: d.fechamento, data: d.data };
    if (!primeiroNegativo && d.fechamento < 0) primeiroNegativo = { valor: d.fechamento, data: d.data };
  }
  return { antes, saldoInicial, dias, entradas, saidas, foraDaSimulacao: fora, saldoFinal: saldo, menorSaldo: menor, primeiroNegativo };
}
