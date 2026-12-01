import { describe, expect, it } from "vitest";
import { encontrarItem } from "@/lib/menu";
import { NOVIDADES } from "./registro";
import { contarNaoVistas, dataLegivel, juntarVistas, MAXIMO_VISTAS, ordenarNovidades, TIPOS_NOVIDADE, type Novidade } from "./tipos";

describe("registro das Novidades do Sistema", () => {
  it("tem ids únicos no formato AAAA-MM-DD-assunto, começando pela data do item", () => {
    const ids = NOVIDADES.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const n of NOVIDADES) {
      expect(n.id).toMatch(/^\d{4}-\d{2}-\d{2}-[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(n.id.startsWith(n.data)).toBe(true);
    }
  });

  it("tem datas válidas e tipos conhecidos", () => {
    const tipos = TIPOS_NOVIDADE.map((t) => t.valor) as string[];
    for (const n of NOVIDADES) {
      expect(n.data).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new Date(`${n.data}T12:00:00Z`).toISOString().slice(0, 10)).toBe(n.data);
      expect(tipos).toContain(n.tipo);
    }
  });

  it("não tem título, resumo ou texto vazios", () => {
    for (const n of NOVIDADES) {
      expect(n.titulo.trim()).not.toBe("");
      expect(n.titulo.length).toBeLessThanOrEqual(70);
      expect(n.resumo.trim()).not.toBe("");
      expect(n.texto.length).toBeGreaterThan(0);
      for (const p of n.texto) expect(p.trim()).not.toBe("");
    }
  });

  it("aponta só para telas que existem", () => {
    for (const n of NOVIDADES) {
      if (!n.onde || n.onde.href === "/") continue;
      expect(encontrarItem(n.onde.href), n.id).not.toBeNull();
    }
  });
});

describe("funções das Novidades", () => {
  const item = (id: string, data: string): Novidade => ({ id, data, tipo: "novo", titulo: id, resumo: id, texto: [id] });

  it("ordena da mais recente para a mais antiga, mantendo a ordem do registro no mesmo dia", () => {
    const lista = [item("a", "2026-11-01"), item("b", "2026-12-01"), item("c", "2026-12-01"), item("d", "2026-11-15")];
    expect(ordenarNovidades(lista).map((n) => n.id)).toEqual(["b", "c", "d", "a"]);
  });

  it("conta as não vistas", () => {
    const lista = [item("a", "2026-11-01"), item("b", "2026-12-01")];
    expect(contarNaoVistas(lista, [])).toBe(2);
    expect(contarNaoVistas(lista, ["a", "x"])).toBe(1);
  });

  it("junta vistas sem repetir, ignora lixo e respeita o máximo", () => {
    expect(juntarVistas(["a", 3, "b"], ["b", "c"])).toEqual(["a", "b", "c"]);
    expect(juntarVistas("lixo", ["a"])).toEqual(["a"]);
    const muitas = Array.from({ length: MAXIMO_VISTAS }, (_, i) => `n${i}`);
    const juntas = juntarVistas(muitas, ["nova"]);
    expect(juntas).toHaveLength(MAXIMO_VISTAS);
    expect(juntas.at(-1)).toBe("nova");
  });

  it("formata a data", () => {
    expect(dataLegivel("2026-12-01")).toBe("01/12/2026");
  });
});
