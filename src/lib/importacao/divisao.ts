/**
 * Detalhar uma linha importada em várias categorias (como a aba "Detalhado" do lançamento).
 * Tudo em centavos inteiros. Sem acesso ao banco: pode rodar no navegador e no servidor.
 */
import type { CamposLinha, ItemDivisao } from "./tipos";

export const MAX_ITENS = 100;

/** Linha detalhada (tem pelo menos dois itens). */
export const temDivisao = (c: Pick<CamposLinha, "itens"> | null | undefined): boolean => (c?.itens?.length ?? 0) > 0;

export const somaItens = (itens: Pick<ItemDivisao, "valorCentavos">[]): number => itens.reduce((s, i) => s + i.valorCentavos, 0);

/** Quanto falta (positivo) ou sobra (negativo) para os itens fecharem o valor da linha. */
export const restante = (totalCentavos: number, itens: Pick<ItemDivisao, "valorCentavos">[]): number => totalCentavos - somaItens(itens);

/** Mensagem do primeiro problema dos itens, ou null se estão corretos. Só confere a forma; as categorias o servidor confere. */
export function problemaDosItens(itens: Pick<ItemDivisao, "valorCentavos" | "categoriaId">[], totalCentavos: number): string | null {
  if (itens.length < 2) return "Detalhe a linha em pelo menos 2 itens.";
  if (itens.length > MAX_ITENS) return `Use no máximo ${MAX_ITENS} itens.`;
  for (const [i, it] of itens.entries()) {
    if (!Number.isSafeInteger(it.valorCentavos) || it.valorCentavos <= 0) return `O valor do item ${i + 1} precisa ser maior que zero.`;
    if (!it.categoriaId) return `Escolha a categoria do item ${i + 1}.`;
  }
  const falta = restante(totalCentavos, itens);
  if (falta !== 0) return falta > 0 ? "Os itens ainda não fecham o valor da linha." : "Os itens passam do valor da linha.";
  return null;
}

/**
 * Itens de outra parcela da mesma compra, com valores proporcionais ao novo total.
 * Os centavos de arredondamento ficam no maior item (o primeiro, no empate), e a soma fecha sempre.
 */
export function itensProporcionais(itens: ItemDivisao[], novoTotalCentavos: number): ItemDivisao[] {
  const total = somaItens(itens);
  if (total === novoTotalCentavos || total <= 0) return itens.map((i) => ({ ...i }));
  const novos = itens.map((i) => ({ ...i, valorCentavos: Math.round((i.valorCentavos * novoTotalCentavos) / total) }));
  const diferenca = novoTotalCentavos - somaItens(novos);
  if (diferenca !== 0) {
    const maior = novos.reduce((m, it, idx) => (it.valorCentavos > novos[m].valorCentavos ? idx : m), 0);
    novos[maior].valorCentavos += diferenca;
  }
  return novos;
}
