"use client";

import { CheckCheck, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Botao } from "@/components/ui/botao";
import { TextoComDestaque } from "@/components/ui/campo";
import { Cartao } from "@/components/ui/cartao";
import { EstadoVazio } from "@/components/ui/estado-vazio";
import { cn } from "@/lib/cn";
import { dataLegivel, ROTULO_TIPO, TIPOS_NOVIDADE, type Novidade, type TipoNovidade } from "@/lib/novidades/tipos";
import { marcarNovidadesVistas } from "./acoes";

type Item = Novidade & { vista: boolean };

const COR_TIPO: Record<TipoNovidade, string> = {
  novo: "bg-verde-claro text-verde",
  melhoria: "bg-blue-50 text-receita",
  correcao: "bg-amarelo text-amarelo-texto",
};

function SeloTipo({ tipo }: { tipo: TipoNovidade }) {
  return <span className={cn("inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-semibold", COR_TIPO[tipo])}>{ROTULO_TIPO[tipo]}</span>;
}

export function TelaNovidades({ lista }: { lista: Item[] }) {
  const [aberto, setAberto] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<TipoNovidade | "">("");
  const [ocupado, iniciar] = useTransition();
  // Some na hora ao abrir, sem esperar o servidor.
  const [vistasAgora, setVistasAgora] = useState<string[]>([]);
  const vista = (n: Item) => n.vista || vistasAgora.includes(n.id);
  const naoVistas = lista.filter((n) => !vista(n));

  const marcar = (ids: string[]) => {
    if (!ids.length) return;
    setVistasAgora((v) => [...v, ...ids]);
    iniciar(async () => void (await marcarNovidadesVistas(ids)));
  };

  const abrir = (n: Item) => {
    setAberto(aberto === n.id ? null : n.id);
    if (!vista(n)) marcar([n.id]);
  };

  if (!lista.length) {
    return (
      <Cartao>
        <EstadoVazio titulo="Nenhuma Novidade" texto="Quando o Gui mudar, as novidades aparecem aqui." />
      </Cartao>
    );
  }

  const filtrada = filtro ? lista.filter((n) => n.tipo === filtro) : lista;
  const dias = [...new Set(filtrada.map((n) => n.data))];

  return (
    <Cartao
      titulo={naoVistas.length ? `${naoVistas.length} não vista${naoVistas.length > 1 ? "s" : ""}` : "Você já viu todas as novidades"}
      acoes={
        naoVistas.length > 0 && (
          <Botao variante="secundario" icone={<CheckCheck className="h-4 w-4" />} carregando={ocupado} onClick={() => marcar(naoVistas.map((n) => n.id))}>
            Marcar todas como vistas
          </Botao>
        )
      }
    >
      <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por tipo">
        {[{ valor: "" as const, rotulo: "Todas" }, ...TIPOS_NOVIDADE].map((t) => (
          <button
            key={t.valor}
            type="button"
            onClick={() => setFiltro(t.valor)}
            aria-pressed={filtro === t.valor}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-semibold transition",
              filtro === t.valor ? "border-verde bg-verde text-white" : "border-borda bg-white text-gray-600 hover:bg-verde-claro hover:text-verde",
            )}
          >
            {t.rotulo}
          </button>
        ))}
      </div>

      {dias.map((dia) => (
        <section key={dia} className="mb-2 last:mb-0">
          <h3 className="border-b border-borda py-1.5 text-xs font-semibold uppercase tracking-wide text-gray-400">{dataLegivel(dia)}</h3>
          <ul className="divide-y divide-borda">
            {filtrada
              .filter((n) => n.data === dia)
              .map((n) => {
                const estaAberto = aberto === n.id;
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => abrir(n)}
                      aria-expanded={estaAberto}
                      aria-controls={`novidade-${n.id}`}
                      className="flex w-full items-start gap-3 rounded-md px-1 py-3 text-left hover:bg-gray-50"
                    >
                      <SeloTipo tipo={n.tipo} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-gray-800">
                          {n.titulo}
                          {!vista(n) && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-despesa align-middle" aria-label="Ainda não vista" title="Ainda não vista" />}
                        </span>
                        <span className="block text-sm text-gray-500">{n.resumo}</span>
                      </span>
                      <ChevronDown className={cn("mt-0.5 h-4 w-4 shrink-0 text-gray-400 transition-transform", estaAberto && "rotate-180")} />
                    </button>
                    {estaAberto && (
                      <div id={`novidade-${n.id}`} className="mb-3 ml-1 space-y-2 rounded-lg bg-verde-claro/50 px-4 py-3 text-sm text-gray-700">
                        {n.texto.map((p, i) => (
                          <p key={i}>
                            <TextoComDestaque texto={p} />
                          </p>
                        ))}
                        {n.onde && (
                          <Link href={n.onde.href} className="inline-block font-semibold text-verde hover:underline">
                            Ir para {n.onde.rotulo}
                          </Link>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
      {!filtrada.length && <p className="py-6 text-center text-sm text-gray-500">Nenhuma novidade deste tipo.</p>}
    </Cartao>
  );
}
