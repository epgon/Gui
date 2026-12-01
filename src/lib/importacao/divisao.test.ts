import { describe, expect, it } from "vitest";
import { itensProporcionais, problemaDosItens, restante, somaItens, temDivisao } from "./divisao";
import type { ItemDivisao } from "./tipos";

const item = (valorCentavos: number, categoriaId: number | null = 1, descricao = ""): ItemDivisao => ({ valorCentavos, categoriaId, descricao });

describe("detalhar linha importada", () => {
  it("fecha quando a soma bate em centavos (R$ 33,38 = mouse pad + presente)", () => {
    expect(problemaDosItens([item(1990, 1), item(1348, 2)], 3338)).toBeNull();
  });

  it("mostra o restante e bloqueia quando não bate", () => {
    const itens = [item(1990), item(1000, 2)];
    expect(restante(3338, itens)).toBe(348);
    expect(problemaDosItens(itens, 3338)).toMatch(/não fecham/);
    expect(problemaDosItens([item(3000), item(1000, 2)], 3338)).toMatch(/passam/);
  });

  it("exige 2 itens, valor maior que zero e categoria", () => {
    expect(problemaDosItens([item(3338)], 3338)).toMatch(/2 itens/);
    expect(problemaDosItens([item(3338), item(0, 2)], 3338)).toMatch(/maior que zero/);
    expect(problemaDosItens([item(-100), item(3438, 2)], 3338)).toMatch(/maior que zero/);
    expect(problemaDosItens([item(1000), item(2338, null)], 3338)).toMatch(/categoria do item 2/);
    expect(problemaDosItens([item(1000.5), item(2337.5, 2)], 3338)).toMatch(/maior que zero/);
  });

  it("proporcional: centavos de arredondamento vão para o maior item e a soma fecha", () => {
    const itens = [item(1000, 1), item(2000, 2)];
    const r = itensProporcionais(itens, 3001);
    expect(somaItens(r)).toBe(3001);
    expect(r[1].valorCentavos).toBe(2001);
    expect(itensProporcionais(itens, 3000)).toEqual(itens);
    const tres = itensProporcionais([item(333), item(333), item(334)], 1000);
    expect(somaItens(tres)).toBe(1000);
  });

  it("reconhece linha detalhada", () => {
    expect(temDivisao({ itens: [item(1), item(2)] })).toBe(true);
    expect(temDivisao({ itens: [] })).toBe(false);
    expect(temDivisao({})).toBe(false);
  });
});
