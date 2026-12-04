import "server-only";
import { and, asc, eq, gte, inArray, isNotNull, lte, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { ParametrosBusca } from "@/lib/cadastros/filtros";
import { montarArvore, rotuloCategoria } from "@/lib/categorias";
import { formatarData } from "@/lib/datas";
import { nomeArquivo, type ColunaTabela, type LinhaTabela, type Tabela } from "@/lib/exportacao/tabela";
import { carregarOpcoes, contasDoSaldo, lerFiltros, listarLancamentos, saldosDasContas, valorRealizadoSql } from "@/lib/lancamentos/consultas";
import { somarDias } from "@/lib/lancamentos/regras";
import { SOMENTE_CONTAS, type LinhaLista } from "@/lib/lancamentos/tipos";
import { lerFiltrosExtrato, mesesDoPeriodo, montarExtrato, rotuloSaldoFinal, type Extrato, type LinhaExtrato } from "./extrato-regras";

const { lancamento: l, contaFinanceira: conta, categoria, cartaoCredito: cartao } = schema;

/** Categoria das linhas sem categoria própria. */
export function categoriaPadrao(tipo: string, detalhado: boolean): string {
  if (detalhado) return "Detalhado";
  if (tipo === "transferencia_saida" || tipo === "transferencia_entrada") return "Transferência";
  if (tipo === "pagamento_fatura") return "Fatura do cartão";
  if (tipo === "saldo_inicial") return "Saldo Inicial";
  return "";
}

/** Pagos e recebidos das contas no período, pela data e pelo valor do pagamento (o que o Extrato e o Simulador de Saldo mostram). */
export async function realizadosDoPeriodo(contas: number[], de: string, ate: string): Promise<(LinhaExtrato & { transferenciaId: number | null })[]> {
  const naConta = contas.length ? inArray(l.contaId, contas) : sql`false`;
  const db = getDb();
  const [linhasDb, categorias] = await Promise.all([
    db
      .select({
        id: l.id,
        data: l.dataPagamento,
        descricao: l.descricao,
        tipo: l.tipo,
        formato: l.formato,
        categoriaId: l.categoriaId,
        transferenciaId: l.transferenciaId,
        parcelaNumero: l.parcelaNumero,
        parcelaTotal: l.parcelaTotal,
        conta: conta.descricao,
        valor: valorRealizadoSql,
      })
      .from(l)
      .leftJoin(conta, eq(conta.id, l.contaId))
      .where(and(naConta, isNotNull(l.dataPagamento), gte(l.dataPagamento, de), lte(l.dataPagamento, ate)))
      .orderBy(asc(l.dataPagamento), asc(l.id)),
    db
      .select({ id: categoria.id, nome: categoria.nome, categoriaPaiId: categoria.categoriaPaiId, ordem: categoria.ordem, cor: categoria.cor, natureza: categoria.natureza, especial: categoria.especial, ativo: categoria.ativo, padraoSistema: categoria.padraoSistema })
      .from(categoria),
  ]);
  const arvore = new Map(montarArvore(categorias).map((c) => [c.id, c]));
  return linhasDb.map((x) => {
    const cat = x.categoriaId ? arvore.get(x.categoriaId) : undefined;
    return {
      chave: `r${x.id}`,
      data: x.data!,
      descricao: x.descricao + (x.parcelaNumero && x.parcelaTotal ? ` (${x.parcelaNumero}/${x.parcelaTotal})` : ""),
      categoria: cat && x.formato !== "detalhado" ? rotuloCategoria(cat) : categoriaPadrao(x.tipo, x.formato === "detalhado"),
      conta: x.conta ?? "",
      valorCentavos: Number(x.valor),
      transferenciaId: x.transferenciaId,
    };
  });
}

/**
 * Extrato de uma conta (ou de todas as que entram nos saldos), como o do banco:
 * - Saldo anterior e realizados pelo que foi pago/recebido (data e valor do pagamento), as mesmas contas do Saldo Atual das contas;
 * - Futuros (vencidos sem pagar, a vencer e recorrentes previstos) vêm da mesma lista de Lançamentos, com a fatura do cartão numa linha só.
 */
export async function calcularExtrato(sp: ParametrosBusca, hoje: string): Promise<Extrato> {
  const filtros = lerFiltrosExtrato(sp, hoje);
  const { de, ate } = filtros;
  const contas = (await contasDoSaldo(filtros.destino)) ?? [];
  const db = getDb();

  // Saldo anterior: o realizado até o dia anterior ao início, somando as contas do escopo.
  const anteriores = await saldosDasContas(somarDias(de, -1));
  const saldoAnterior = contas.reduce((s, id) => s + (anteriores.get(id) ?? 0), 0);

  const realizados = await realizadosDoPeriodo(contas, de, ate);

  // Futuros: a lista de Lançamentos de cada mês do período (mesmo escopo), só o que ainda não foi pago.
  const destinoLista = filtros.destino || SOMENTE_CONTAS;
  const meses = await Promise.all(mesesDoPeriodo(de, ate).map((mes) => listarLancamentos(lerFiltros({ mes, destino: destinoLista }, hoje), hoje)));
  // "Todas as contas": só as contas que entram nos saldos; faturas entram todas (como no Saldo Previsto de Lançamentos).
  const noEscopo = new Set(contas);
  const cartoesNoEscopo = filtros.destino
    ? null
    : new Set((await db.select({ id: cartao.id, contaPagamentoId: cartao.contaPagamentoId }).from(cartao)).filter((c) => c.contaPagamentoId === null || noEscopo.has(c.contaPagamentoId)).map((c) => c.id));
  const entra = (x: LinhaLista) => {
    if (x.situacao === "realizado" || x.data < de || x.data > ate) return false;
    if (cartoesNoEscopo === null) return true;
    return x.eCartao || x.faturaId !== null ? x.cartaoId === null || cartoesNoEscopo.has(x.cartaoId) : x.contaId != null && noEscopo.has(x.contaId);
  };
  const futuros: LinhaExtrato[] = meses
    .flatMap((m) => m.linhas)
    .filter(entra)
    .map((x) => ({
      chave: x.chave,
      data: x.data,
      descricao: x.descricao + (x.parcela ? ` (${x.parcela})` : ""),
      categoria: x.categoria ?? categoriaPadrao(x.tipo, x.itens.length > 0),
      conta: x.contaOuCartao,
      // Fatura já paga em parte: só o que falta pagar (o que foi pago já está nos realizados).
      valorCentavos: x.compras.length ? x.compras.filter((c) => c.situacao !== "realizado").reduce((s, c) => s + c.valorCentavos, 0) : x.valorCentavos,
      situacao: x.situacao === "vencido" ? ("vencido" as const) : ("a_vencer" as const),
      previsto: x.previsto !== null,
    }))
    .filter((x) => x.valorCentavos !== 0);

  return montarExtrato({ filtros, hoje, saldoAnterior, realizados, futuros });
}

/** Nome da conta escolhida (ou "Todas as contas"). */
export async function rotuloDaConta(destino: string): Promise<string> {
  if (!destino) return "Todas as contas (as que entram nos saldos)";
  const opcoes = await carregarOpcoes();
  return opcoes.destinos.find((d) => d.valor === destino)?.rotulo ?? "?";
}

/** Impressão (PDF) e exportação (Excel e CSV) do Extrato. */
export async function tabelaExtrato(sp: ParametrosBusca, hoje: string): Promise<Tabela> {
  const e = await calcularExtrato(sp, hoje);
  const { de, ate, destino } = e.filtros;
  const linha = (x: LinhaExtrato & { saldo: number }, futuro = false): LinhaTabela => ({
    celulas: [x.data, x.descricao + (x.previsto ? " · previsto" : "") + (futuro && x.situacao === "vencido" ? " · vencido" : ""), x.categoria, x.conta, x.valorCentavos > 0 ? x.valorCentavos : null, x.valorCentavos < 0 ? x.valorCentavos : null, x.saldo],
  });
  const destaque = (rotulo: string, saldo: number, estilo: "grupo" | "total" = "grupo"): LinhaTabela => ({ celulas: [null, rotulo, null, null, null, null, saldo], estilo });
  const linhas: LinhaTabela[] = [
    destaque("Saldo anterior", e.saldoAnterior),
    ...e.realizados.map((x) => linha(x)),
    { celulas: [null, "Total do período", null, null, e.entradas, -e.saidas, null], estilo: "grupo" },
    destaque(rotuloSaldoFinal(e), e.saldoFinal, "total"),
  ];
  if (e.futuros.length) {
    linhas.push({ celulas: [null, "Lançamentos futuros / previstos", null, null, null, null, null], estilo: "grupo" });
    linhas.push(...e.futuros.map((x) => linha(x, true)));
    linhas.push({ celulas: [null, "Total dos futuros", null, null, e.entradasFuturas, -e.saidasFuturas, null], estilo: "grupo" });
    linhas.push(destaque("Saldo projetado", e.saldoProjetado, "total"));
  }
  // Com uma conta só, a coluna "Conta ou Cartão" sai.
  const semConta = <T>(xs: T[]) => (destino ? xs.filter((_, i) => i !== 3) : xs);
  const colunas: ColunaTabela[] = semConta([
    { titulo: "Data", tipo: "data", largura: 1 },
    { titulo: "Descrição", largura: 3 },
    { titulo: "Categoria", largura: 1.8 },
    { titulo: "Conta ou Cartão", largura: 1.6 },
    { titulo: "Entrada", tipo: "dinheiro", largura: 1.2 },
    { titulo: "Saída", tipo: "dinheiro", largura: 1.2 },
    { titulo: "Saldo", tipo: "dinheiro", largura: 1.3 },
  ]);
  return {
    titulo: "Extrato",
    filtros: [`Conta: ${await rotuloDaConta(destino)}`, `Período: ${formatarData(de)} a ${formatarData(ate)}`],
    colunas,
    linhas: linhas.map((x) => ({ ...x, celulas: semConta(x.celulas) })),
    orientacao: "paisagem",
    avisos: ["Realizados pela data e pelo valor do pagamento. Futuros pela data de vencimento; a fatura do cartão aparece numa linha só."],
    registros: e.realizados.length + e.futuros.length,
    arquivo: nomeArquivo(`extrato ${de} a ${ate}`, hoje),
  };
}
