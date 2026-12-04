import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { ParametrosBusca } from "@/lib/cadastros/filtros";
import { contasDoSaldo, juntarNasFaturas, lerFiltros, listarLancamentos, saldosDasContas } from "@/lib/lancamentos/consultas";
import { mesDe, somarDias } from "@/lib/lancamentos/regras";
import { destinoDasContas, type LinhaLista } from "@/lib/lancamentos/tipos";
import { categoriaPadrao, realizadosDoPeriodo } from "@/lib/relatorios/extrato";
import { mesesDoPeriodo } from "@/lib/relatorios/extrato-regras";
import { dataNaSimulacao, juntarTransferencias, lerFiltrosSimulador, type FiltrosSimulador, type LinhaSimulacao } from "./regras";

const { cartaoCredito: cartao } = schema;

/** Quantos meses para trás procurar contas vencidas e ainda não pagas. */
const MESES_PARA_TRAS = 6;

export type DadosSimulador = {
  filtros: FiltrosSimulador;
  /** Contas realmente usadas (as escolhidas, ou todas as dos saldos). */
  contas: number[];
  hoje: string;
  /** Saldo real das contas nesta data (o dia anterior ao início, ou hoje quando o período começa no futuro). */
  dataDoSaldo: string;
  saldoReal: number;
  linhas: LinhaSimulacao[];
  avisos: string[];
};

/** Lista de Lançamentos de um mês, com as compras previstas de cartão dentro da linha da fatura. */
async function pendentesDoMes(mes: string, destino: string, hoje: string): Promise<LinhaLista[]> {
  const { linhas } = await listarLancamentos(lerFiltros({ mes, destino }, hoje), hoje);
  const previstos = linhas.filter((x) => x.previsto !== null);
  const reais = linhas.filter((x) => x.previsto === null);
  return previstos.length ? [...reais, ...juntarNasFaturas(previstos, reais, hoje)] : reais;
}

/**
 * Simulador de Saldo: tudo o que a tela precisa para calcular no navegador. Nada é gravado.
 * - Saldo real das contas no dia anterior ao início (ou o de hoje, se o período começa no futuro);
 * - pagos e recebidos do período (sempre contam);
 * - pendentes: vencidos (entram hoje), a vencer e recorrentes previstos, com a fatura do cartão numa linha só.
 */
export async function calcularSimulador(sp: ParametrosBusca, hoje: string): Promise<DadosSimulador> {
  const filtros = lerFiltrosSimulador(sp, hoje);
  const { de, ate } = filtros;
  const contas = filtros.contas.length ? filtros.contas : ((await contasDoSaldo("")) ?? []);
  const destino = destinoDasContas(contas);

  const dataDoSaldo = somarDias(de, -1) > hoje ? hoje : somarDias(de, -1);
  const saldos = await saldosDasContas(dataDoSaldo);
  const saldoReal = contas.reduce((s, id) => s + (saldos.get(id) ?? 0), 0);

  const avisos: string[] = [];
  if (!contas.length) return { filtros, contas, hoje, dataDoSaldo, saldoReal, linhas: [], avisos: ["Nenhuma conta entra nos saldos. Escolha uma conta acima."] };

  const pagos = await realizadosDoPeriodo(contas, de, ate);

  // Meses a olhar: de alguns meses antes (vencidos sem pagar) até o fim do período. Em lotes, para não sobrecarregar o banco.
  let inicio = mesDe((de < hoje ? de : hoje).slice(0, 7)).inicio;
  for (let i = 0; i < MESES_PARA_TRAS; i++) inicio = mesDe(inicio.slice(0, 7)).anterior + "-01";
  const meses = mesesDoPeriodo(inicio, ate);
  const doMes: LinhaLista[][] = [];
  for (let i = 0; i < meses.length; i += 4) doMes.push(...(await Promise.all(meses.slice(i, i + 4).map((m) => pendentesDoMes(m, destino, hoje)))));

  const pendentes = doMes
    .flat()
    .filter((x) => x.situacao !== "realizado" && x.data <= ate)
    .map((x) => {
      // Fatura já paga em parte: só o que falta pagar (o que foi pago já está nos pagos).
      const valor = x.compras.length ? x.compras.filter((c) => c.situacao !== "realizado").reduce((s, c) => s + c.valorCentavos, 0) : x.valorCentavos;
      return {
        chave: x.chave,
        data: dataNaSimulacao(x.data, hoje, ate),
        dataOriginal: x.data,
        descricao: x.descricao + (x.parcela ? ` (${x.parcela})` : ""),
        categoria: x.categoria ?? categoriaPadrao(x.tipo, x.itens.length > 0),
        conta: x.contaOuCartao,
        valorCentavos: valor,
        tipo: "pendente" as const,
        vencido: x.situacao === "vencido",
        previsto: x.previsto !== null,
        transferenciaId: x.transferenciaId,
      };
    })
    .filter((x) => x.valorCentavos !== 0);

  const doPeriodo = pagos.map((x) => ({ ...x, dataOriginal: x.data, tipo: "pago" as const }));
  const linhas = juntarTransferencias([...doPeriodo, ...pendentes]);

  const semConta = await getDb().select({ descricao: cartao.descricao }).from(cartao).where(and(isNull(cartao.contaPagamentoId), eq(cartao.ativo, true)));
  const ativosSemConta = semConta.map((c) => c.descricao);
  if (ativosSemConta.length) avisos.push(`Cartão sem conta de pagamento fica de fora da simulação: ${ativosSemConta.join(", ")}.`);
  return { filtros, contas, hoje, dataDoSaldo, saldoReal, linhas, avisos };
}
