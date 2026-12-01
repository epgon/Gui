import { describe, expect, it } from "vitest";
import { lerFiltrosExtrato, mesesDoPeriodo, montarExtrato, rotuloSaldoFinal, type LinhaExtrato } from "./extrato-regras";

const linha = (chave: string, data: string, valorCentavos: number): LinhaExtrato => ({ chave, data, descricao: chave, categoria: "", conta: "", valorCentavos });

describe("filtros do Extrato", () => {
  it("padrão: o mês de hoje e todas as contas", () => {
    expect(lerFiltrosExtrato({}, "2026-12-01")).toEqual({ destino: "", de: "2026-12-01", ate: "2026-12-31" });
  });
  it("aceita só conta (cartão não tem extrato) e desvira o período", () => {
    expect(lerFiltrosExtrato({ destino: "cartao:3", de: "2026-11-30", ate: "2026-11-01" }, "2026-12-01")).toEqual({ destino: "", de: "2026-11-01", ate: "2026-11-30" });
    expect(lerFiltrosExtrato({ destino: "conta:7" }, "2026-12-01").destino).toBe("conta:7");
  });
  it("corta períodos longos demais", () => {
    expect(lerFiltrosExtrato({ de: "2026-01-01", ate: "2028-01-01" }, "2026-12-01").ate).toBe("2027-01-01");
  });
  it("lista os meses do período", () => {
    expect(mesesDoPeriodo("2026-11-15", "2027-01-10")).toEqual(["2026-11", "2026-12", "2027-01"]);
  });
});

describe("montarExtrato", () => {
  const filtros = { destino: "", de: "2026-12-01", ate: "2026-12-31" };
  const e = montarExtrato({
    filtros,
    hoje: "2026-12-10",
    saldoAnterior: 100000,
    realizados: [linha("b", "2026-12-05", -30000), linha("a", "2026-12-02", 500000)],
    futuros: [linha("d", "2026-12-20", -150000), linha("c", "2026-12-08", -2000)],
  });
  it("saldo linha a linha em ordem de data, a partir do saldo anterior", () => {
    expect(e.realizados.map((x) => [x.chave, x.saldo])).toEqual([["a", 600000], ["b", 570000]]);
    expect(e.entradas).toBe(500000);
    expect(e.saidas).toBe(30000);
    expect(e.saldoFinal).toBe(570000);
  });
  it("futuros continuam do saldo atual até o saldo projetado", () => {
    expect(e.futuros.map((x) => [x.chave, x.saldo])).toEqual([["c", 568000], ["d", 418000]]);
    expect(e.saidasFuturas).toBe(152000);
    expect(e.saldoProjetado).toBe(418000);
  });
  it("sem movimento, os saldos ficam no saldo anterior", () => {
    const vazio = montarExtrato({ filtros, hoje: "2026-12-10", saldoAnterior: 5000, realizados: [], futuros: [] });
    expect([vazio.saldoFinal, vazio.saldoProjetado]).toEqual([5000, 5000]);
  });
  it("chama de Saldo Atual quando o período chega até hoje", () => {
    expect(rotuloSaldoFinal(e)).toBe("Saldo Atual");
    expect(rotuloSaldoFinal({ ateHoje: false, filtros: { ...filtros, ate: "2026-11-30" } })).toBe("Saldo em 30/11/2026");
  });
});
