"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { contasDoDestino, destinoDasContas, rotuloDoDestino, SOMENTE_CONTAS, type OpcaoDestino } from "@/lib/lancamentos/tipos";

/**
 * Filtro "Conta ou Cartão" da tela de Lançamentos, com cara de texto (como os outros da barra).
 * As contas financeiras podem ser marcadas juntas (ex.: Bradesco e Banco do Brasil) e valem ao clicar em Aplicar;
 * "Todas", "Somente contas" e um cartão valem na hora, sozinhos.
 * Com `somenteContas` (Simulador de Saldo), só aparecem "Todas" e as contas: "Somente contas" e os cartões saem.
 */
export function FiltroDestino({ valor, destinos, aoMudar, somenteContas = false, rotuloTodas = "Todas as contas e cartões" }: { valor: string; destinos: OpcaoDestino[]; aoMudar: (v: string) => void; somenteContas?: boolean; rotuloTodas?: string }) {
  const id = useId();
  const [aberto, setAberto] = useState(false);
  const [marcadas, setMarcadas] = useState<number[]>([]);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const caixa = useRef<HTMLDivElement>(null);

  const escolhidas = contasDoDestino(valor);
  const contas = destinos.filter((d) => d.grupo === "Contas" && (d.ativo || escolhidas.includes(Number(d.valor.slice(6)))));
  const cartoes = somenteContas ? [] : destinos.filter((d) => d.grupo === "Cartões" && (d.ativo || d.valor === valor));
  const texto = rotuloDoDestino(valor, destinos) ?? (somenteContas ? rotuloTodas : "Conta ou Cartão");

  function posicionar() {
    const r = botao.current?.getBoundingClientRect();
    if (r) setPos({ top: r.bottom + 4, left: r.left });
  }

  function abrir() {
    posicionar();
    setMarcadas(escolhidas);
    setAberto(true);
  }

  function escolher(v: string) {
    setAberto(false);
    botao.current?.focus();
    if (v !== valor) aoMudar(v);
  }

  const alternar = (conta: number) => setMarcadas((m) => (m.includes(conta) ? m.filter((x) => x !== conta) : [...m, conta]));
  // Na ordem do cadastro de contas, não na ordem em que foram marcadas.
  const aplicar = () => escolher(destinoDasContas(contas.map((c) => Number(c.valor.slice(6))).filter((c) => marcadas.includes(c))));

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      const alvo = e.target as Node;
      if (!caixa.current?.contains(alvo) && !botao.current?.contains(alvo)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAberto(false);
        botao.current?.focus();
      }
    };
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", tecla);
    window.addEventListener("resize", posicionar);
    window.addEventListener("scroll", posicionar, true);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", tecla);
      window.removeEventListener("resize", posicionar);
      window.removeEventListener("scroll", posicionar, true);
    };
  }, [aberto]);

  const opcao = "flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-gray-50";
  const titulo = "px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-gray-500 uppercase";
  const ponto = (ligado: boolean) => <Check className={cn("h-4 w-4 shrink-0 text-verde", !ligado && "invisible")} aria-hidden />;

  return (
    <>
      <button
        ref={botao}
        type="button"
        aria-label="Conta ou Cartão"
        aria-haspopup="dialog"
        aria-expanded={aberto}
        aria-controls={aberto ? id : undefined}
        title={escolhidas.length > 1 ? texto : undefined}
        onClick={() => (aberto ? setAberto(false) : abrir())}
        className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-gray-700 hover:text-verde"
      >
        <span className="max-w-48 truncate">{texto}</span>
        <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
      </button>
      {aberto &&
        pos &&
        createPortal(
          <div
            ref={caixa}
            id={id}
            role="dialog"
            aria-label="Escolher contas ou cartão"
            style={{ position: "fixed", top: pos.top, left: pos.left, zIndex: 60 }}
            className="w-72 rounded-md border border-borda bg-white text-gray-700 shadow-lg"
          >
            <div className="max-h-80 overflow-y-auto py-1">
              <button type="button" className={opcao} onClick={() => escolher("")}>
                {ponto(!valor)}
                {rotuloTodas}
              </button>
              {!somenteContas && (
                <button type="button" className={opcao} onClick={() => escolher(SOMENTE_CONTAS)}>
                  {ponto(valor === SOMENTE_CONTAS)}
                  Somente contas financeiras
                </button>
              )}
              {contas.length > 0 && (
                <fieldset>
                  <legend className={titulo}>Contas Financeiras</legend>
                  {contas.map((c) => {
                    const conta = Number(c.valor.slice(6));
                    return (
                      <label key={c.valor} className={cn(opcao, "cursor-pointer")}>
                        <input type="checkbox" checked={marcadas.includes(conta)} onChange={() => alternar(conta)} className="h-4 w-4 shrink-0 accent-verde" />
                        <span className="truncate">{c.rotulo}</span>
                      </label>
                    );
                  })}
                </fieldset>
              )}
              {cartoes.length > 0 && (
                <>
                  <p className={titulo}>Cartões de Crédito</p>
                  {cartoes.map((c) => (
                    <button key={c.valor} type="button" className={opcao} onClick={() => escolher(c.valor)}>
                      {ponto(valor === c.valor)}
                      <span className="truncate">{c.rotulo}</span>
                    </button>
                  ))}
                </>
              )}
            </div>
            {contas.length > 0 && (
              <div className="flex items-center justify-between gap-2 border-t border-borda px-3 py-2">
                <span className="text-xs text-gray-500">{marcadas.length === 0 ? "Marque uma ou mais contas" : marcadas.length === 1 ? "1 conta marcada" : `${marcadas.length} contas marcadas`}</span>
                <button
                  type="button"
                  onClick={aplicar}
                  disabled={marcadas.length === 0}
                  className="rounded bg-verde px-3 py-1 text-xs font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Aplicar
                </button>
              </div>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}
