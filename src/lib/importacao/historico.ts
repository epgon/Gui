/**
 * Sugestão de categoria pelo histórico: quando uma linha importada tem a mesma descrição
 * (ou quase) de um lançamento que você já categorizou, a categoria vem preenchida.
 * Sem banco de dados: tem testes em historico.test.ts.
 *
 * Regras de decisão:
 * - Regras de importação têm prioridade; o histórico só preenche linhas sem categoria.
 * - Vale a categoria usada por ÚLTIMO (não a mais frequente): se você corrigiu a categoria
 *   uma vez, a correção já vale na próxima importação, sem precisar "ganhar" das antigas.
 * - Só sugere categoria da mesma natureza da linha (despesa com despesa, receita com receita).
 */
import { normalizar } from "./texto";

/**
 * Prefixos de intermediários de pagamento: "IFD*", "MP*", "EBN*", "99Food *", "PAG*"...
 * Uma palavra curta colada (ou quase) num asterisco, no começo da descrição.
 */
const PREFIXO_PAGAMENTO = /^[a-z0-9]{1,10} ?\* ?/;

/** "PARC 02/06", "PARCELA 2 DE 6", "02/06", "2/6" (parcelamento no cartão). */
const PARCELA = /\bparc(?:ela)?\.? ?\d{1,3} ?(?:\/|de) ?\d{1,3}\b|\b\d{1,3} ?\/ ?\d{1,3}\b/g;

/**
 * A "chave" da descrição para comparar com o histórico: sem acento e maiúsculas, sem
 * parcela ("PARC 02/06"), sem prefixo de intermediário ("IFD*", "MP*") e sem palavras com
 * números (códigos que mudam a cada compra, como "BD3W98"). Vazia se não sobrar nada.
 */
export function chaveHistorico(descricao: string): string {
  let t = normalizar(descricao ?? "").replace(PARCELA, " ");
  const semPrefixo = t.replace(PREFIXO_PAGAMENTO, "");
  // Se o prefixo era tudo ("PIX*"), fica com o texto inteiro.
  if (/[a-z]/.test(semPrefixo)) t = semPrefixo;
  return t
    .replace(/[^a-z0-9 ]+/g, " ")
    .split(" ")
    .filter((p) => p && !/\d/.test(p))
    .join(" ");
}

/**
 * Chave mais curta, sem a última palavra (normalmente a cidade: "FARMA CONDE SA ATIBAIA" e
 * "FARMA CONDE SA MAIRIPORA"). Só quando sobram pelo menos duas palavras e 6 letras, para
 * não juntar descrições genéricas demais. Usada só quando a chave completa não acha nada.
 */
export function chaveCurta(chave: string): string | null {
  const partes = chave.split(" ").filter(Boolean);
  if (partes.length < 3) return null;
  const curta = partes.slice(0, -1).join(" ");
  return curta.replace(/ /g, "").length >= 6 ? curta : null;
}

/** Um lançamento (ou linha já categorizada) que serve de exemplo. Maior `ordem` = mais recente. */
export type ExemploHistorico = {
  descricao: string;
  tipo: "receita" | "despesa";
  categoriaId: number;
  contatoId: number | null;
  ordem: number;
};

export type Sugestao = { categoriaId: number; contatoId: number | null; parecida: boolean };

/** Índice do histórico: para cada tipo + chave, o exemplo mais recente. */
export class IndiceHistorico {
  private completas = new Map<string, ExemploHistorico>();
  private curtas = new Map<string, ExemploHistorico>();

  constructor(exemplos: ExemploHistorico[] = []) {
    for (const e of exemplos) this.adicionar(e);
  }

  adicionar(e: ExemploHistorico) {
    const chave = chaveHistorico(e.descricao);
    if (!chave) return;
    guardar(this.completas, `${e.tipo}|${chave}`, e);
    const curta = chaveCurta(chave);
    if (curta) guardar(this.curtas, `${e.tipo}|${curta}`, e);
  }

  /** A categoria da última vez: primeiro pela descrição completa, depois sem a cidade. */
  sugerir(descricao: string, tipo: "receita" | "despesa"): Sugestao | null {
    const chave = chaveHistorico(descricao);
    if (!chave) return null;
    const exato = this.completas.get(`${tipo}|${chave}`);
    if (exato) return { categoriaId: exato.categoriaId, contatoId: exato.contatoId, parecida: false };
    const curta = chaveCurta(chave);
    const parecido = (curta && (this.curtas.get(`${tipo}|${curta}`) ?? this.completas.get(`${tipo}|${curta}`))) || null;
    return parecido ? { categoriaId: parecido.categoriaId, contatoId: parecido.contatoId, parecida: true } : null;
  }
}

function guardar(mapa: Map<string, ExemploHistorico>, chave: string, e: ExemploHistorico) {
  const atual = mapa.get(chave);
  if (!atual || e.ordem > atual.ordem) mapa.set(chave, e);
}
