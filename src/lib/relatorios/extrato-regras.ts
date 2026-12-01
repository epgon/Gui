/**
 * Contas do relatório Extrato (sem banco de dados). Testes em extrato-regras.test.ts.
 * Datas no formato "2026-11-24"; dinheiro em centavos, com sinal (entrada +, saída -).
 */
import { parametro, type ParametrosBusca } from "@/lib/cadastros/filtros";
import { dataValida, formatarData } from "@/lib/datas";
import { mesDe, saldosAcumulados, somarDias } from "@/lib/lancamentos/regras";

/** Até quantos dias o Extrato mostra de uma vez. */
export const LIMITE_EXTRATO_DIAS = 366;

export type FiltrosExtrato = {
  /** "conta:12" ou "" (todas as contas que entram nos saldos). */
  destino: string;
  de: string;
  ate: string;
};

/** Uma linha do Extrato: um lançamento da conta, um pagamento de fatura ou um previsto. */
export type LinhaExtrato = {
  chave: string;
  /** Realizados: data do pagamento. Futuros: data de vencimento. */
  data: string;
  descricao: string;
  categoria: string;
  /** Conta ou cartão (útil quando o Extrato junta várias contas). */
  conta: string;
  valorCentavos: number;
  /** Só nos futuros: vencido (ficou para trás sem pagar) ou a vencer. */
  situacao?: "vencido" | "a_vencer";
  previsto?: boolean;
};

export type LinhaComSaldo = LinhaExtrato & { saldo: number };

export type Extrato = {
  filtros: FiltrosExtrato;
  saldoAnterior: number;
  realizados: LinhaComSaldo[];
  entradas: number;
  saidas: number;
  /** Saldo depois do último realizado (é o "Saldo Atual" quando o período chega até hoje). */
  saldoFinal: number;
  /** true: o período vai até hoje ou depois, então o saldo final é o saldo de hoje. */
  ateHoje: boolean;
  futuros: LinhaComSaldo[];
  entradasFuturas: number;
  saidasFuturas: number;
  saldoProjetado: number;
};

/** Período e conta da URL. Padrão: o mês de hoje, todas as contas. Período invertido é desvirado; longo demais é cortado. */
export function lerFiltrosExtrato(sp: ParametrosBusca, hoje: string): FiltrosExtrato {
  const mes = mesDe(hoje.slice(0, 7));
  const destino = /^conta:\d+$/.test(parametro(sp, "destino")) ? parametro(sp, "destino") : "";
  let de = dataValida(parametro(sp, "de")) ? parametro(sp, "de") : mes.inicio;
  let ate = dataValida(parametro(sp, "ate")) ? parametro(sp, "ate") : mes.fim;
  if (ate < de) [de, ate] = [ate, de];
  const limite = somarDias(de, LIMITE_EXTRATO_DIAS - 1);
  if (ate > limite) ate = limite;
  return { destino, de, ate };
}

/** Meses ("2026-11") que o período toca, em ordem. */
export function mesesDoPeriodo(de: string, ate: string): string[] {
  const meses: string[] = [];
  let m = de.slice(0, 7);
  while (m <= ate.slice(0, 7)) {
    meses.push(m);
    m = mesDe(m).seguinte;
  }
  return meses;
}

const somar = (linhas: LinhaExtrato[], sinal: 1 | -1) => linhas.reduce((s, x) => (Math.sign(x.valorCentavos) === sinal ? s + Math.abs(x.valorCentavos) : s), 0);
const porData = (a: LinhaExtrato, b: LinhaExtrato) => a.data.localeCompare(b.data);

/**
 * Monta o Extrato: saldo anterior, realizados com o saldo linha a linha até o saldo atual,
 * e depois os futuros (vencidos e a vencer) com o saldo projetado continuando do saldo atual.
 */
export function montarExtrato(o: { filtros: FiltrosExtrato; hoje: string; saldoAnterior: number; realizados: LinhaExtrato[]; futuros: LinhaExtrato[] }): Extrato {
  const realizados = [...o.realizados].sort(porData);
  const futuros = [...o.futuros].sort(porData);
  const saldosR = saldosAcumulados(realizados, o.saldoAnterior);
  const comSaldoR = realizados.map((x) => ({ ...x, saldo: saldosR[x.chave]! }));
  const saldoFinal = comSaldoR.at(-1)?.saldo ?? o.saldoAnterior;
  const saldosF = saldosAcumulados(futuros, saldoFinal);
  const comSaldoF = futuros.map((x) => ({ ...x, saldo: saldosF[x.chave]! }));
  return {
    filtros: o.filtros,
    saldoAnterior: o.saldoAnterior,
    realizados: comSaldoR,
    entradas: somar(realizados, 1),
    saidas: somar(realizados, -1),
    saldoFinal,
    ateHoje: o.filtros.ate >= o.hoje,
    futuros: comSaldoF,
    entradasFuturas: somar(futuros, 1),
    saidasFuturas: somar(futuros, -1),
    saldoProjetado: comSaldoF.at(-1)?.saldo ?? saldoFinal,
  };
}

/** "Saldo Atual" quando o período chega até hoje; senão "Saldo em 30/11/2026". */
export const rotuloSaldoFinal = (e: Pick<Extrato, "ateHoje" | "filtros">) => (e.ateHoje ? "Saldo Atual" : `Saldo em ${formatarData(e.filtros.ate)}`);
