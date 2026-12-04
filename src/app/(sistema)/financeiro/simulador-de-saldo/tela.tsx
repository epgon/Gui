"use client";

import { AlertTriangle, ArrowLeftRight, Eye, EyeOff, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { Fragment, useMemo, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { formatarData } from "@/lib/datas";
import { contasDoDestino, destinoDasContas, type OpcaoDestino } from "@/lib/lancamentos/tipos";
import { somarDias } from "@/lib/lancamentos/regras";
import { chaveDoArmazenamento, LIMITE_SIMULADOR_DIAS, montarSimulacao, type DiaSimulacao, type LinhaCalculada } from "@/lib/simulador/regras";
import type { DadosSimulador } from "@/lib/simulador/servidor";
import { FiltroDestino } from "../lancamentos/filtro-destino";
import { ValorOculto } from "../lancamentos/linhas";

const CAMINHO = "/financeiro/simulador-de-saldo";
const campo = "h-9 rounded-md border border-borda bg-white px-2 text-sm outline-none focus:border-verde";
const EVENTO = "simulador-de-saldo";
function assinar(aviso: () => void) {
  window.addEventListener("storage", aviso);
  window.addEventListener(EVENTO, aviso);
  return () => {
    window.removeEventListener("storage", aviso);
    window.removeEventListener(EVENTO, aviso);
  };
}
function lerArmazenado(chave: string): string {
  try {
    return window.localStorage.getItem(chave) ?? "[]";
  } catch {
    return "[]";
  }
}
const botaoTexto = "rounded-md border border-borda bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50";

export function TelaSimulador({ dados, destinos }: { dados: DadosSimulador; destinos: OpcaoDestino[] }) {
  const router = useRouter();
  const { filtros, linhas, hoje, saldoReal, dataDoSaldo, avisos } = dados;
  const { de, ate } = filtros;
  const [novoDe, setNovoDe] = useState(de);
  const [novoAte, setNovoAte] = useState(ate);
  const [ocultar, setOcultar] = useState(false);

  // As linhas desmarcadas ficam só neste navegador (nada vai para o banco), por período e contas.
  const armazenamento = chaveDoArmazenamento(de, ate, filtros.contas);
  const guardado = useSyncExternalStore(
    assinar,
    () => lerArmazenado(armazenamento),
    () => "[]",
  );
  const desmarcadas = useMemo(() => {
    try {
      const lista = JSON.parse(guardado);
      return new Set<string>(Array.isArray(lista) ? lista.filter((x): x is string => typeof x === "string") : []);
    } catch {
      return new Set<string>();
    }
  }, [guardado]);

  const pendentes = useMemo(() => linhas.filter((x) => x.tipo === "pendente"), [linhas]);
  // Chaves que não existem mais (já pagas, por exemplo) são ignoradas.
  const ativas = useMemo(() => new Set([...desmarcadas].filter((c) => pendentes.some((p) => p.chave === c))), [desmarcadas, pendentes]);
  const sim = useMemo(() => montarSimulacao(saldoReal, linhas, ativas, de), [saldoReal, linhas, ativas, de]);

  function guardar(itens: Set<string>) {
    try {
      if (itens.size) window.localStorage.setItem(armazenamento, JSON.stringify([...itens]));
      else window.localStorage.removeItem(armazenamento);
      window.dispatchEvent(new Event(EVENTO));
    } catch {
      // sem armazenamento: a simulação não é guardada
    }
  }
  const alternar = (chave: string) => {
    const novo = new Set(ativas);
    if (!novo.delete(chave)) novo.add(chave);
    guardar(novo);
  };

  function ir(contas: string, inicio = novoDe, fim = novoAte) {
    const q = new URLSearchParams();
    if (contas) q.set("contas", contas);
    if (inicio) q.set("de", inicio);
    if (fim) q.set("ate", fim);
    router.push(`${CAMINHO}?${q}`);
  }
  const contasEscolhidas = destinoDasContas(filtros.contas);
  const nomeDasContas = contasDoDestino(contasEscolhidas).length ? undefined : "Todas as contas dos saldos";

  const mostrarConta = dados.contas.length > 1;
  const colunas = mostrarConta ? 7 : 6;
  const vaiProFuturo = dataDoSaldo !== somarDias(de, -1);
  const rotuloInicial = vaiProFuturo || sim.antes.length ? `Saldo projetado em ${formatarData(somarDias(de, -1))}` : `Saldo real em ${formatarData(somarDias(de, -1))}`;
  const negativo = sim.primeiroNegativo;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <FiltroDestino valor={contasEscolhidas} destinos={destinos} aoMudar={(v) => ir(v)} somenteContas rotuloTodas="Todas as contas dos saldos" />
        <span className="text-sm text-gray-600">de</span>
        <input type="date" value={novoDe} onChange={(e) => setNovoDe(e.target.value)} aria-label="Início do período" className={campo} />
        <span className="text-sm text-gray-600">a</span>
        <input type="date" value={novoAte} onChange={(e) => setNovoAte(e.target.value)} aria-label="Fim do período" className={campo} />
        <button
          type="button"
          onClick={() => novoDe && novoAte && ir(contasEscolhidas)}
          aria-label="Simular"
          title="Simular"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-verde text-white hover:bg-verde-escuro"
        >
          <Search className="h-4 w-4" />
        </button>
        <span className="text-xs text-gray-500">{nomeDasContas ?? `${filtros.contas.length} conta(s)`}</span>
        <button type="button" onClick={() => setOcultar((o) => !o)} aria-label={ocultar ? "Mostrar valores" : "Ocultar valores"} className="ml-auto rounded p-1.5 text-gray-600 hover:bg-gray-100">
          {ocultar ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Cartao rotulo={rotuloInicial} centavos={sim.saldoInicial} ocultar={ocultar} />
        <Cartao rotulo="Entradas marcadas" centavos={sim.entradas} ocultar={ocultar} />
        <Cartao rotulo="Saídas marcadas" centavos={-sim.saidas} ocultar={ocultar} />
        <Cartao rotulo={`Saldo final simulado em ${formatarData(ate)}`} centavos={sim.saldoFinal} ocultar={ocultar} forte />
        <Cartao rotulo={sim.menorSaldo.data ? `Menor saldo (em ${formatarData(sim.menorSaldo.data)})` : "Menor saldo (no início)"} centavos={sim.menorSaldo.valor} ocultar={ocultar} />
      </div>

      {negativo && (
        <button
          type="button"
          onClick={() => document.getElementById(`dia-${negativo.data}`)?.scrollIntoView({ behavior: "smooth", block: "center" })}
          className="flex w-full items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-left text-sm font-medium text-negativo"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          O saldo fica negativo em {formatarData(negativo.data)} ({ocultar ? "•••••" : <ValorOculto centavos={negativo.valor} ocultar={false} className="font-semibold" />}). Clique para ver o dia.
        </button>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={botaoTexto} onClick={() => guardar(new Set())}>
          Marcar todos
        </button>
        <button type="button" className={botaoTexto} onClick={() => guardar(new Set(pendentes.map((p) => p.chave)))}>
          Desmarcar todos
        </button>
        <button type="button" className={botaoTexto} onClick={() => guardar(new Set(pendentes.filter((p) => p.valorCentavos < 0).map((p) => p.chave)))}>
          Desmarcar despesas
        </button>
        <span className="text-xs text-gray-500">
          {pendentes.length - ativas.size} de {pendentes.length} a pagar ou receber estão marcados
          {sim.foraDaSimulacao !== 0 && !ocultar && <> · fora da simulação no período: <ValorOculto centavos={sim.foraDaSimulacao} ocultar={false} className="text-xs font-normal!" /></>}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-borda bg-white shadow-cartao">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-borda bg-subcabecalho text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="w-10 px-3 py-2.5" aria-label="Vou pagar ou receber" />
                <th className="w-28 px-3 py-2.5 text-left font-semibold">Data</th>
                <th className="px-3 py-2.5 text-left font-semibold">Descrição</th>
                <th className="px-3 py-2.5 text-left font-semibold">Categoria</th>
                {mostrarConta && <th className="px-3 py-2.5 text-left font-semibold">Conta ou Cartão</th>}
                <th className="px-3 py-2.5 text-right font-semibold text-receita">Entrada</th>
                <th className="px-3 py-2.5 text-right font-semibold text-despesa">Saída</th>
                <th className="px-3 py-2.5 text-right font-semibold">Saldo</th>
              </tr>
            </thead>
            <tbody>
              <FaixaSaldo rotulo={vaiProFuturo ? `Saldo real de hoje (${formatarData(dataDoSaldo)})` : `Saldo real em ${formatarData(dataDoSaldo)}`} centavos={saldoReal} colunas={colunas} ocultar={ocultar} />
              {sim.antes.length > 0 && (
                <>
                  <tr className="border-b border-borda bg-subcabecalho">
                    <td colSpan={colunas + 1} className="px-3 py-2 text-xs font-semibold text-gray-700">
                      Antes do período: o que vence até {formatarData(somarDias(de, -1))} e ainda não foi pago (vencidos entram hoje, {formatarData(hoje)})
                    </td>
                  </tr>
                  {sim.antes.flatMap((d) => d.linhas).map((x) => (
                    <Linha key={x.chave} x={x} mostrarConta={mostrarConta} ocultar={ocultar} aoAlternar={alternar} mostrarOriginal />
                  ))}
                  <FaixaSaldo rotulo={`Saldo projetado em ${formatarData(somarDias(de, -1))}`} centavos={sim.saldoInicial} colunas={colunas} ocultar={ocultar} />
                </>
              )}
              {sim.dias.length === 0 && (
                <tr>
                  <td colSpan={colunas + 1} className="px-4 py-8 text-center text-gray-500">
                    Nada pago, a pagar ou a receber de {formatarData(de)} a {formatarData(ate)}.
                  </td>
                </tr>
              )}
              {sim.dias.map((d) => (
                <Dia key={d.data} dia={d} mostrarConta={mostrarConta} colunas={colunas} ocultar={ocultar} aoAlternar={alternar} />
              ))}
              <FaixaSaldo rotulo={`Saldo final simulado em ${formatarData(ate)}`} centavos={sim.saldoFinal} colunas={colunas} ocultar={ocultar} forte />
            </tbody>
          </table>
        </div>
      </div>

      {avisos.length > 0 && (
        <ul className="space-y-1 rounded-lg border border-amarelo-borda/60 bg-amarelo px-4 py-2.5 text-xs text-amarelo-texto">
          {avisos.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      )}
      <p className="text-xs text-gray-500">
        Só cálculo: nada é pago, lançado ou alterado no sistema. O que você desmarca fica guardado só neste navegador, para este período e estas contas. O saldo parte do saldo real das
        contas no dia anterior ao início (se o período começa no futuro, do saldo de hoje mais o que vence até lá). O que já foi pago ou recebido sempre conta. Contas vencidas e ainda não
        pagas entram hoje, marcadas. Na mesma data, as entradas vêm antes das saídas, e o aviso de saldo negativo usa o saldo no fim do dia. Transferências entre as contas escolhidas
        não mudam o saldo. A fatura do cartão aparece numa linha só. Até {LIMITE_SIMULADOR_DIAS} dias por vez; vencidos de mais de 6 meses atrás não entram.
      </p>
    </>
  );
}

function Cartao({ rotulo, centavos, ocultar, forte = false }: { rotulo: string; centavos: number; ocultar: boolean; forte?: boolean }) {
  return (
    <div className={cn("rounded-xl border bg-white px-4 py-3 shadow-cartao", forte ? "border-verde" : "border-borda")}>
      <p className="text-xs text-gray-500">{rotulo}</p>
      <p className="mt-1 text-lg">
        <ValorOculto centavos={centavos} ocultar={ocultar} className="text-lg" />
      </p>
    </div>
  );
}

function FaixaSaldo({ rotulo, centavos, colunas, ocultar, forte = false }: { rotulo: string; centavos: number; colunas: number; ocultar: boolean; forte?: boolean }) {
  return (
    <tr className="border-b border-amarelo-borda/60 bg-amarelo">
      <td className={cn("px-3 py-2.5 text-amarelo-texto", forte && "font-semibold")} colSpan={colunas}>
        {rotulo}
      </td>
      <td className="px-3 py-2.5 text-right">
        <ValorOculto centavos={centavos} ocultar={ocultar} className={forte ? "text-base" : undefined} />
      </td>
    </tr>
  );
}

function Dia({ dia, mostrarConta, colunas, ocultar, aoAlternar }: { dia: DiaSimulacao; mostrarConta: boolean; colunas: number; ocultar: boolean; aoAlternar: (chave: string) => void }) {
  const negativo = dia.fechamento < 0;
  return (
    <Fragment>
      {dia.linhas.map((x) => (
        <Linha key={x.chave} x={x} mostrarConta={mostrarConta} ocultar={ocultar} aoAlternar={aoAlternar} fundo={negativo ? "bg-red-50/60" : undefined} />
      ))}
      <tr id={`dia-${dia.data}`} className={cn("border-b border-borda text-xs", negativo ? "bg-red-50" : "bg-gray-50")}>
        <td />
        <td colSpan={colunas - 1} className="px-3 py-1.5 font-medium text-gray-600">
          Saldo do dia {formatarData(dia.data)}
        </td>
        <td className="px-3 py-1.5 text-right">
          <ValorOculto centavos={dia.fechamento} ocultar={ocultar} className="text-xs" />
        </td>
      </tr>
    </Fragment>
  );
}

function Linha({ x, mostrarConta, ocultar, aoAlternar, fundo, mostrarOriginal = false }: { x: LinhaCalculada; mostrarConta: boolean; ocultar: boolean; aoAlternar: (chave: string) => void; fundo?: string; mostrarOriginal?: boolean }) {
  const interna = x.tipo === "interna";
  const apagada = !x.marcada;
  return (
    <tr className={cn("border-b border-borda/70", fundo, interna && "text-gray-500", apagada && "opacity-50")}>
      <td className="px-3 py-2 text-center">
        {!interna && (
          <input
            type="checkbox"
            aria-label={x.tipo === "pago" ? `${x.descricao} (já aconteceu)` : `Vou pagar ou receber: ${x.descricao}`}
            checked={x.marcada}
            disabled={x.tipo === "pago"}
            onChange={() => aoAlternar(x.chave)}
            className="h-4 w-4 accent-verde"
          />
        )}
      </td>
      <td className="px-3 py-2 whitespace-nowrap tabular-nums">{formatarData(mostrarOriginal ? x.dataOriginal : x.data)}</td>
      <td className={cn("px-3 py-2", apagada && "line-through")}>
        {interna && <ArrowLeftRight className="mr-1.5 inline h-3.5 w-3.5 text-verde" aria-hidden />}
        {x.descricao}
        {x.tipo === "pago" && <span className="ml-2 rounded bg-green-50 px-1.5 py-0.5 text-[11px] text-green-700">pago</span>}
        {x.vencido && <span className="ml-2 rounded bg-red-50 px-1.5 py-0.5 text-[11px] text-negativo">vencido{x.dataOriginal !== x.data ? ` em ${formatarData(x.dataOriginal)}` : ""}</span>}
        {x.previsto && <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-gray-600">previsto</span>}
      </td>
      <td className="px-3 py-2 text-gray-600">{x.categoria}</td>
      {mostrarConta && <td className="px-3 py-2 text-gray-600">{x.conta}</td>}
      <td className="px-3 py-2 text-right">{x.valorCentavos > 0 && <ValorOculto centavos={x.valorCentavos} ocultar={ocultar} className="font-normal!" />}</td>
      <td className="px-3 py-2 text-right">{x.valorCentavos < 0 && <ValorOculto centavos={x.valorCentavos} ocultar={ocultar} className="font-normal!" />}</td>
      <td className="px-3 py-2 text-right">{x.saldo === null ? <span className="text-gray-400">—</span> : interna ? null : <ValorOculto centavos={x.saldo} ocultar={ocultar} />}</td>
    </tr>
  );
}
