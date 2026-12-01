import { describe, expect, it } from "vitest";
import { chaveCurta, chaveHistorico, IndiceHistorico, type ExemploHistorico } from "./historico";

const ex = (descricao: string, categoriaId: number, ordem: number, extra: Partial<ExemploHistorico> = {}): ExemploHistorico => ({
  descricao,
  tipo: "despesa",
  categoriaId,
  contatoId: null,
  ordem,
  ...extra,
});

describe("chaveHistorico", () => {
  it("ignora maiúsculas, acentos e espaços", () => {
    expect(chaveHistorico("  Padaria  São  João ")).toBe(chaveHistorico("PADARIA SAO JOAO"));
    expect(chaveHistorico("BAR DO LINO ATIBAIA")).toBe("bar do lino atibaia");
  });

  it("tira a parcela", () => {
    expect(chaveHistorico("MAGAZINE LUIZA PARC 02/06")).toBe("magazine luiza");
    expect(chaveHistorico("MAGAZINE LUIZA PARC 03/06")).toBe("magazine luiza");
    expect(chaveHistorico("MAGAZINE LUIZA 05/10")).toBe("magazine luiza");
    expect(chaveHistorico("Loja X parcela 2 de 6")).toBe("loja x");
  });

  it("tira prefixos de intermediários de pagamento", () => {
    expect(chaveHistorico("IFD*PALOMBELLO RESTAUR ATIBAIA")).toBe("palombello restaur atibaia");
    expect(chaveHistorico("IFD *FARMA CONDE SA ATIBAIA")).toBe("farma conde sa atibaia");
    expect(chaveHistorico("MP*JOSEMILDA MAIRIPORA")).toBe("josemilda mairipora");
    expect(chaveHistorico("99Food *Picanha na T buBraganca Paul")).toBe("picanha na t bubraganca paul");
    expect(chaveHistorico("EBN*SPOTIFY")).toBe("spotify");
  });

  it("tira códigos com números que mudam a cada compra", () => {
    expect(chaveHistorico("Google CLOUD BD3W98 SAO PAULO")).toBe(chaveHistorico("Google CLOUD 453LKB SAO PAULO"));
    expect(chaveHistorico("Google GOOGLE*ONE 05M SAO PAULO")).toBe("google google one sao paulo");
  });

  it("não fica vazia quando o prefixo é tudo o que há", () => {
    expect(chaveHistorico("PIX*")).toBe("pix");
    expect(chaveHistorico("12345")).toBe("");
  });
});

describe("chaveCurta", () => {
  it("tira a última palavra (cidade) só quando sobra algo específico", () => {
    expect(chaveCurta("farma conde sa atibaia")).toBe("farma conde sa");
    expect(chaveCurta("uber trip")).toBeNull();
    expect(chaveCurta("a b c")).toBeNull();
  });
});

describe("IndiceHistorico", () => {
  it("sugere a categoria usada da última vez (a mais recente, não a mais frequente)", () => {
    const indice = new IndiceHistorico([ex("BAR DO LINO ATIBAIA", 1, 10), ex("BAR DO LINO ATIBAIA", 1, 20), ex("bar do lino atibaia", 7, 30), ex("BAR DO LINO ATIBAIA", 1, 5)]);
    expect(indice.sugerir("BAR DO LINO ATIBAIA", "despesa")).toEqual({ categoriaId: 7, contatoId: null, parecida: false });
  });

  it("casa variações: parcela, prefixo e código", () => {
    const indice = new IndiceHistorico([ex("IFD*PALOMBELLO RESTAUR ATIBAIA", 3, 1), ex("MAGAZINE LUIZA PARC 01/10", 4, 1), ex("Google CLOUD BD3W98 SAO PAULO", 5, 1)]);
    expect(indice.sugerir("PALOMBELLO RESTAUR ATIBAIA", "despesa")?.categoriaId).toBe(3);
    expect(indice.sugerir("MAGAZINE LUIZA PARC 02/10", "despesa")?.categoriaId).toBe(4);
    expect(indice.sugerir("Google CLOUD 453LKB SAO PAULO", "despesa")?.categoriaId).toBe(5);
  });

  it("mesma loja em outra cidade vira sugestão parecida; a descrição exata ganha dela", () => {
    const indice = new IndiceHistorico([ex("IFD *FARMA CONDE SA ATIBAIA", 8, 1)]);
    expect(indice.sugerir("IFD *FARMA CONDE SA MAIRIPORA", "despesa")).toEqual({ categoriaId: 8, contatoId: null, parecida: true });
    indice.adicionar(ex("IFD *FARMA CONDE SA MAIRIPORA", 9, 0));
    expect(indice.sugerir("IFD *FARMA CONDE SA MAIRIPORA", "despesa")).toEqual({ categoriaId: 9, contatoId: null, parecida: false });
  });

  it("não junta descrições curtas diferentes", () => {
    const indice = new IndiceHistorico([ex("UBER TRIP", 2, 1), ex("REI DOS SABORES MAIRIPORA", 6, 1)]);
    expect(indice.sugerir("UBER EATS", "despesa")).toBeNull();
    expect(indice.sugerir("REI DO CAFE MAIRIPORA", "despesa")).toBeNull();
  });

  it("só sugere categoria do mesmo tipo (despesa x receita)", () => {
    const indice = new IndiceHistorico([ex("PIX JOAO SILVA", 11, 1, { tipo: "receita" })]);
    expect(indice.sugerir("PIX JOAO SILVA", "despesa")).toBeNull();
    expect(indice.sugerir("PIX JOAO SILVA", "receita")?.categoriaId).toBe(11);
  });

  it("leva o contato junto", () => {
    const indice = new IndiceHistorico([ex("POSTO DONA GERTRUDES ATIBAIA", 12, 1, { contatoId: 40 })]);
    expect(indice.sugerir("POSTO DONA GERTRUDES ATIBAIA", "despesa")).toEqual({ categoriaId: 12, contatoId: 40, parecida: false });
  });

  it("sem histórico ou descrição só com números: nada", () => {
    expect(new IndiceHistorico().sugerir("BAR DO LINO", "despesa")).toBeNull();
    expect(new IndiceHistorico([ex("123", 1, 1)]).sugerir("123", "despesa")).toBeNull();
  });
});
