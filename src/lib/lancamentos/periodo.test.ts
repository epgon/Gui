import { describe, expect, it } from "vitest";
import { deslocarPeriodo, inicioDaSemana, lerPeriodo, noPeriodo, parametrosDoPeriodo, periodoEm, rotuloDoPeriodo } from "./periodo";

const hoje = "2026-12-10"; // quinta-feira
const ler = (p: Partial<{ periodo: string; mes: string; de: string; ate: string }>) => lerPeriodo({ periodo: "", mes: "", de: "", ate: "", ...p }, hoje);

describe("período dos Lançamentos", () => {
  it("sem nada no endereço vale o mês atual (comportamento de sempre)", () => {
    expect(ler({})).toEqual({ modo: "mes", inicio: "2026-12-01", fim: "2026-12-31" });
    expect(ler({ mes: "2026-02" })).toEqual({ modo: "mes", inicio: "2026-02-01", fim: "2026-02-28" });
  });

  it("Hoje, Semana (domingo a sábado) e Personalizado", () => {
    expect(ler({ periodo: "dia" })).toEqual({ modo: "dia", inicio: hoje, fim: hoje });
    expect(ler({ periodo: "semana" })).toEqual({ modo: "semana", inicio: "2026-12-06", fim: "2026-12-12" });
    expect(inicioDaSemana("2026-12-06")).toBe("2026-12-06");
    expect(ler({ periodo: "personalizado", de: "2026-12-15", ate: "2026-12-01" })).toEqual({ modo: "personalizado", inicio: "2026-12-01", fim: "2026-12-15" });
    expect(ler({ periodo: "personalizado", de: "2026-02-30" }).modo).toBe("mes");
    expect(ler({ periodo: "personalizado", de: "2020-01-01", ate: "2030-01-01" }).fim).toBe("2022-01-01");
  });

  it("as setas andam conforme o modo", () => {
    expect(deslocarPeriodo(ler({}), -1)).toEqual({ modo: "mes", inicio: "2026-11-01", fim: "2026-11-30" });
    expect(deslocarPeriodo(ler({ periodo: "dia" }), 1)).toEqual({ modo: "dia", inicio: "2026-12-11", fim: "2026-12-11" });
    expect(deslocarPeriodo(ler({ periodo: "semana" }), 1)).toEqual({ modo: "semana", inicio: "2026-12-13", fim: "2026-12-19" });
    expect(deslocarPeriodo(ler({ periodo: "personalizado", de: "2026-12-01", ate: "2026-12-10" }), 1)).toEqual({ modo: "personalizado", inicio: "2026-12-11", fim: "2026-12-20" });
  });

  it("parâmetros, troca de modo e rótulos", () => {
    expect(parametrosDoPeriodo(ler({}))).toEqual({ periodo: "", mes: "2026-12", de: "", ate: "" });
    expect(parametrosDoPeriodo(ler({ periodo: "semana" }))).toEqual({ periodo: "semana", mes: "", de: "2026-12-06", ate: "" });
    expect(periodoEm("mes", "2027-01-15")).toEqual({ modo: "mes", inicio: "2027-01-01", fim: "2027-01-31" });
    expect(rotuloDoPeriodo(ler({}))).toBe("Dezembro de 2026");
    expect(rotuloDoPeriodo(ler({ periodo: "dia" }))).toBe("Quinta, 10/12/2026");
    expect(rotuloDoPeriodo(ler({ periodo: "semana" }))).toBe("06/12 a 12/12/2026");
    expect(rotuloDoPeriodo(ler({ periodo: "personalizado", de: "2026-12-28", ate: "2027-01-03" }))).toBe("28/12/2026 a 03/01/2027");
    expect(noPeriodo(ler({ periodo: "semana" }))).toBe("de 06/12 a 12/12/2026");
  });
});
