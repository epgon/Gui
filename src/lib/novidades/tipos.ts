/**
 * Novidades do Sistema (Administração > Novidades do Sistema): o que mudou no Gui,
 * escrito para quem usa. Os itens ficam em `registro.ts` (dados no código, sem banco):
 * cada PR que muda algo visível acrescenta o seu item lá. Veja a convenção no README.
 */

export const TIPOS_NOVIDADE = [
  { valor: "novo", rotulo: "Novo" },
  { valor: "melhoria", rotulo: "Melhoria" },
  { valor: "correcao", rotulo: "Correção" },
] as const;
export type TipoNovidade = (typeof TIPOS_NOVIDADE)[number]["valor"];

export type Novidade = {
  /** Identificador estável: "AAAA-MM-DD-assunto-curto" (em minúsculas, com hífen). Nunca troque depois de publicado. */
  id: string;
  /** Dia em que a mudança entrou no sistema (merge), no formato AAAA-MM-DD, no horário de Brasília. */
  data: string;
  tipo: TipoNovidade;
  /** Título curto, como o usuário falaria ("Excluir cartão sem uso"). */
  titulo: string;
  /** Uma frase que aparece na lista. */
  resumo: string;
  /** O que mudou, em parágrafos curtos. Aceita **negrito**. */
  texto: string[];
  /** Onde ver a mudança no sistema (opcional). */
  onde?: { rotulo: string; href: string };
  /** Número do pull request no GitHub (opcional, só para referência). */
  pr?: number;
};

/** Chave da tabela `configuracao` com os ids das novidades já vistas. */
export const CHAVE_VISTAS = "novidades.vistas";
/** Quantos ids de novidades vistas ficam guardados (os mais antigos saem). */
export const MAXIMO_VISTAS = 500;

export const ROTULO_TIPO: Record<TipoNovidade, string> = Object.fromEntries(TIPOS_NOVIDADE.map((t) => [t.valor, t.rotulo])) as Record<TipoNovidade, string>;

/** Lê a lista de vistas gravada (qualquer coisa estranha vira lista vazia). */
export function lerVistasDe(valor: unknown): string[] {
  return Array.isArray(valor) ? valor.filter((x): x is string => typeof x === "string") : [];
}

/** Junta as novas vistas às antigas, sem repetir e sem passar do máximo. */
export function juntarVistas(antigas: unknown, novas: string[]): string[] {
  const lista = lerVistasDe(antigas);
  return [...lista.filter((x) => !novas.includes(x)), ...novas].slice(-MAXIMO_VISTAS);
}

/** Mais recentes primeiro; no mesmo dia, mantém a ordem em que foram escritas no registro. */
export function ordenarNovidades(lista: Novidade[]): Novidade[] {
  return lista
    .map((n, i) => ({ n, i }))
    .sort((a, b) => (a.n.data === b.n.data ? a.i - b.i : a.n.data < b.n.data ? 1 : -1))
    .map((x) => x.n);
}

/** Quantas novidades ainda não foram vistas. */
export function contarNaoVistas(lista: Novidade[], vistas: string[]): number {
  return lista.filter((n) => !vistas.includes(n.id)).length;
}

/** "01/12/2026" a partir de "2026-12-01". */
export function dataLegivel(iso: string): string {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}
