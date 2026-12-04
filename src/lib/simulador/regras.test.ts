import { describe, expect, it } from "vitest";
import { chaveDoArmazenamento, dataNaSimulacao, juntarTransferencias, lerFiltrosSimulador, montarSimulacao, type LinhaSimulacao } from "./regras";

const linha = (chave: string, data: string, valorCentavos: number, extra: Partial<LinhaSimulacao> = {}): LinhaSimulacao => ({
  chave,
  data,
  dataOriginal: data,
  descricao: chave,
  categoria: "",
  conta: "Itaú",
  valorCentavos,
  tipo: "pendente",
  ...extra,
});
const sim = (saldo: number, linhas: LinhaSimulacao[], desmarcadas: string[] = [], de = "2026-12-01") => montarSimulacao(saldo, linhas, new Set(desmarcadas), de);
const saldos = (s: ReturnType<typeof sim>) => Object.fromEntries(s.dias.flatMap((d) => d.linhas).map((l) => [l.chave, l.saldo]));

describe("filtros do simulador", () => {
  it("padrão: mês de hoje, todas as contas", () => {
    expect(lerFiltrosSimulador({}, "2026-12-04")).toEqual({ contas: [], de: "2026-12-01", ate: "2026-12-31" });
  });
  it("várias contas, período invertido e corte em 366 dias", () => {
    expect(lerFiltrosSimulador({ contas: "conta:3,conta:5", de: "2026-12-31", ate: "2026-12-01" }, "2026-12-04")).toEqual({ contas: [3, 5], de: "2026-12-01", ate: "2026-12-31" });
    expect(lerFiltrosSimulador({ contas: "cartao:2" }, "2026-12-04").contas).toEqual([]);
    expect(lerFiltrosSimulador({ de: "2026-01-01", ate: "2029-01-01" }, "2026-12-04").ate).toBe("2027-01-01");
  });
  it("início longe demais no futuro é puxado para perto", () => {
    expect(lerFiltrosSimulador({ de: "2030-01-01", ate: "2030-01-31" }, "2026-12-04").de).toBe("2027-12-05");
  });
  it("chave do armazenamento", () => {
    expect(chaveDoArmazenamento("2026-12-01", "2026-12-31", [])).toBe("simulador:2026-12-01:2026-12-31:todas");
    expect(chaveDoArmazenamento("2026-12-01", "2026-12-31", [3, 5])).toBe("simulador:2026-12-01:2026-12-31:conta:3,conta:5");
  });
});

describe("dataNaSimulacao", () => {
  it("vencido entra hoje; nada passa do fim", () => {
    expect(dataNaSimulacao("2026-11-20", "2026-12-04", "2026-12-31")).toBe("2026-12-04");
    expect(dataNaSimulacao("2026-12-10", "2026-12-04", "2026-12-31")).toBe("2026-12-10");
    expect(dataNaSimulacao("2026-11-20", "2026-12-04", "2026-11-30")).toBe("2026-11-30");
  });
});

describe("montarSimulacao", () => {
  const linhas = [linha("a", "2026-12-05", 100_00), linha("b", "2026-12-10", -300_00), linha("c", "2026-12-20", -50_00)];

  it("parte do saldo inicial e acumula dia a dia", () => {
    const s = sim(200_00, linhas);
    expect(saldos(s)).toEqual({ a: 300_00, b: 0, c: -50_00 });
    expect(s.saldoInicial).toBe(200_00);
    expect(s.saldoFinal).toBe(-50_00);
    expect(s.entradas).toBe(100_00);
    expect(s.saidas).toBe(350_00);
  });
  it("desmarcar muda as linhas seguintes e não as anteriores", () => {
    const s = sim(200_00, linhas, ["b"]);
    expect(saldos(s)).toEqual({ a: 300_00, b: null, c: 250_00 });
    expect(s.saldoFinal).toBe(250_00);
    expect(s.foraDaSimulacao).toBe(-300_00);
  });
  it("realizado não pode ser desmarcado", () => {
    const s = sim(0, [linha("p", "2026-12-02", -40_00, { tipo: "pago" })], ["p"]);
    expect(s.saldoFinal).toBe(-40_00);
    expect(s.dias[0]!.linhas[0]!.marcada).toBe(true);
  });
  it("entradas antes das saídas no mesmo dia, e o negativo usa o fechamento do dia", () => {
    const s = sim(0, [linha("saida", "2026-12-05", -100_00), linha("entrada", "2026-12-05", 100_00)]);
    expect(s.dias[0]!.linhas.map((l) => l.chave)).toEqual(["entrada", "saida"]);
    expect(s.primeiroNegativo).toBeNull();
    expect(s.dias[0]!.fechamento).toBe(0);
  });
  it("primeiro dia negativo e menor saldo", () => {
    const s = sim(200_00, linhas);
    expect(s.primeiroNegativo).toEqual({ valor: -50_00, data: "2026-12-20" });
    expect(s.menorSaldo).toEqual({ valor: -50_00, data: "2026-12-20" });
    const bom = sim(200_00, linhas, ["b", "c"]);
    expect(bom.primeiroNegativo).toBeNull();
    expect(bom.menorSaldo).toEqual({ valor: 200_00, data: null });
  });
  it("vencidos vão para o vencimento de hoje, no próprio dia", () => {
    const s = sim(100_00, [linha("v", dataNaSimulacao("2026-11-20", "2026-12-04", "2026-12-31"), -30_00, { vencido: true, dataOriginal: "2026-11-20" })]);
    expect(s.dias[0]!.data).toBe("2026-12-04");
    expect(s.saldoFinal).toBe(70_00);
  });
  it("período no futuro: o que vence antes do início muda o saldo inicial", () => {
    const s = sim(1000_00, [linha("antes", "2026-12-20", -200_00), linha("dentro", "2027-01-05", -100_00)], [], "2027-01-01");
    expect(s.antes.flatMap((d) => d.linhas).map((l) => l.chave)).toEqual(["antes"]);
    expect(s.saldoInicial).toBe(800_00);
    expect(s.saldoFinal).toBe(700_00);
    expect(s.entradas + s.saidas).toBe(100_00);
    const sem = sim(1000_00, [linha("antes", "2026-12-20", -200_00)], ["antes"], "2027-01-01");
    expect(sem.saldoInicial).toBe(1000_00);
  });
  it("fatura parcialmente paga entra pelo restante (valor já calculado na linha)", () => {
    expect(sim(500_00, [linha("f1", "2026-12-10", -120_00, { descricao: "Fatura-Nubank" })]).saldoFinal).toBe(380_00);
  });
});

describe("juntarTransferencias", () => {
  const perna = (chave: string, valor: number, conta: string, transferenciaId: number | null) => ({ ...linha(chave, "2026-12-05", valor, { conta }), transferenciaId });
  it("junta as duas pernas numa linha sem valor, que não muda o saldo", () => {
    const r = juntarTransferencias([perna("s", -50_00, "Itaú", 1), perna("e", 50_00, "Bradesco", 1), perna("x", -10_00, "Itaú", null)]);
    expect(r.map((l) => l.chave)).toEqual(["t1", "x"]);
    expect(r[0]).toMatchObject({ tipo: "interna", valorCentavos: 0, descricao: "Transferência Itaú → Bradesco" });
    expect(sim(100_00, r).saldoFinal).toBe(90_00);
  });
  it("perna sem par continua como entrada ou saída", () => {
    const r = juntarTransferencias([perna("s", -50_00, "Itaú", 2)]);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ chave: "s", valorCentavos: -50_00, tipo: "pendente" });
    expect("transferenciaId" in r[0]!).toBe(false);
  });
});
