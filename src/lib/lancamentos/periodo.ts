/**
 * Período da lista de Lançamentos: Hoje (um dia), Semana, Mês ou Personalizado, e qual data do lançamento é usada
 * para filtrar (Vencimento, Pagamento ou Referência). Sem nada no endereço, vale o mês atual pelo vencimento,
 * como sempre foi. Puro (sem banco): a tela e o servidor usam as mesmas regras.
 */
import { dataValida, formatarData } from "@/lib/datas";
import { mesDe, somarDias } from "./regras";

export type ModoPeriodo = "dia" | "semana" | "mes" | "personalizado";
export type DataDoFiltro = "vencimento" | "pagamento" | "referencia";

export const MODOS_PERIODO: { valor: ModoPeriodo; rotulo: string }[] = [
  { valor: "dia", rotulo: "Hoje" },
  { valor: "semana", rotulo: "Semana" },
  { valor: "mes", rotulo: "Mês" },
  { valor: "personalizado", rotulo: "Personalizado" },
];

export const DATAS_DO_FILTRO: { valor: DataDoFiltro; rotulo: string; dica: string }[] = [
  { valor: "vencimento", rotulo: "Vencimento", dica: "Filtra pela data de vencimento (a coluna Data)." },
  { valor: "pagamento", rotulo: "Pagamento", dica: "Filtra pela data em que foi pago ou recebido: só aparecem os lançamentos realizados." },
  { valor: "referencia", rotulo: "Data de Referência", dica: "Filtra pela data de referência; quem não tem usa o vencimento." },
];

/** Período personalizado mais longo aceito (para a tela não travar). */
export const MAX_DIAS_PERSONALIZADO = 731;

export type Periodo = { modo: ModoPeriodo; inicio: string; fim: string };

const DIAS_SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const diaDaSemana = (iso: string) => new Date(iso + "T12:00:00Z").getUTCDay();
const diasEntre = (de: string, ate: string) => Math.round((Date.parse(ate + "T12:00:00Z") - Date.parse(de + "T12:00:00Z")) / 86400000);

/** Domingo da semana da data (a semana vai de domingo a sábado, como na Agenda). */
export const inicioDaSemana = (iso: string) => somarDias(iso, -diaDaSemana(iso));

/** Lê o período do endereço: periodo (dia, semana, personalizado; vazio = mês), mes, de e ate. */
export function lerPeriodo(p: { periodo: string; mes: string; de: string; ate: string }, hoje: string): Periodo {
  const de = dataValida(p.de) ? p.de : "";
  const ate = dataValida(p.ate) ? p.ate : "";
  if (p.periodo === "dia") {
    const dia = de || hoje;
    return { modo: "dia", inicio: dia, fim: dia };
  }
  if (p.periodo === "semana") {
    const inicio = inicioDaSemana(de || hoje);
    return { modo: "semana", inicio, fim: somarDias(inicio, 6) };
  }
  if (p.periodo === "personalizado" && (de || ate)) {
    let [inicio, fim] = [de || ate, ate || de];
    if (fim < inicio) [inicio, fim] = [fim, inicio];
    if (diasEntre(inicio, fim) > MAX_DIAS_PERSONALIZADO) fim = somarDias(inicio, MAX_DIAS_PERSONALIZADO);
    return { modo: "personalizado", inicio, fim };
  }
  const m = mesDe(/^\d{4}-(0[1-9]|1[0-2])$/.test(p.mes) ? p.mes : hoje.slice(0, 7));
  return { modo: "mes", inicio: m.inicio, fim: m.fim };
}

/** Parâmetros do endereço que levam a um período (os que não valem para o modo ficam vazios). */
export function parametrosDoPeriodo(p: Periodo): { periodo: string; mes: string; de: string; ate: string } {
  if (p.modo === "mes") return { periodo: "", mes: p.inicio.slice(0, 7), de: "", ate: "" };
  return { periodo: p.modo, mes: "", de: p.inicio, ate: p.modo === "personalizado" ? p.fim : "" };
}

/** O mesmo modo, em volta de uma data (para trocar de modo ou voltar para hoje). */
export function periodoEm(modo: ModoPeriodo, data: string, atual?: Periodo): Periodo {
  if (modo === "personalizado") return atual ? { modo, inicio: atual.inicio, fim: atual.fim } : { modo, inicio: data, fim: data };
  return lerPeriodo({ periodo: modo === "mes" ? "" : modo, mes: data.slice(0, 7), de: data, ate: "" }, data);
}

/** Anterior (-1) ou seguinte (+1): um dia, uma semana, um mês ou o mesmo número de dias do personalizado. */
export function deslocarPeriodo(p: Periodo, passo: 1 | -1): Periodo {
  if (p.modo === "mes") {
    const m = mesDe(p.inicio.slice(0, 7));
    return periodoEm("mes", `${passo > 0 ? m.seguinte : m.anterior}-01`);
  }
  const dias = p.modo === "dia" ? 1 : p.modo === "semana" ? 7 : diasEntre(p.inicio, p.fim) + 1;
  return { modo: p.modo, inicio: somarDias(p.inicio, passo * dias), fim: somarDias(p.fim, passo * dias) };
}

/** "Dezembro de 2026", "Quinta, 10/12/2026", "06/12 a 12/12/2026" ou "01/12/2026 a 15/01/2027". */
export function rotuloDoPeriodo(p: Periodo): string {
  if (p.modo === "mes") return mesDe(p.inicio.slice(0, 7)).rotulo;
  if (p.inicio === p.fim) return `${DIAS_SEMANA[diaDaSemana(p.inicio)]}, ${formatarData(p.inicio)}`;
  const mesmoAno = p.inicio.slice(0, 4) === p.fim.slice(0, 4);
  return `${mesmoAno ? formatarData(p.inicio).slice(0, 5) : formatarData(p.inicio)} a ${formatarData(p.fim)}`;
}

/** Texto para frases ("em Dezembro de 2026", "de 06/12 a 12/12/2026", "em Quinta, 10/12/2026"). */
export function noPeriodo(p: Periodo): string {
  return p.modo === "mes" || p.inicio === p.fim ? `em ${rotuloDoPeriodo(p)}` : `de ${rotuloDoPeriodo(p)}`;
}
