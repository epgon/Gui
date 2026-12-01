"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Botao } from "@/components/ui/botao";
import { CampoTexto, CampoValor, TextoComDestaque } from "@/components/ui/campo";
import { FaixaErro } from "@/components/ui/faixa-erro";
import { SeletorCategoria } from "@/components/ui/seletor-categoria";
import { formatarCentavos, lerValorEmCentavos } from "@/lib/dinheiro";
import { MAX_ITENS, problemaDosItens, restante } from "@/lib/importacao/divisao";
import type { ItemDivisao, LinhaRevisao } from "@/lib/importacao/tipos";
import type { Opcoes } from "@/lib/lancamentos/tipos";
import { detalharLinha, removerDetalhamento } from "../acoes";
import { useAcao } from "./assistente";

type ItemEditor = { chave: number; valor: string; categoriaId: string; descricao: string };

/** Valor digitado em centavos (0 se estiver vazio ou inválido). */
const centavos = (v: string) => lerValorEmCentavos(v) ?? 0;

/**
 * Editor "Detalhar em categorias", aberto logo abaixo da linha da revisão. Começa com 2 itens
 * (o 1º com a categoria atual e o valor total) e só deixa salvar quando a soma bate com a linha, em centavos.
 */
export function DetalheLinha({ imp, l, opcoes, aoFechar }: { imp: number; l: LinhaRevisao; opcoes: Opcoes; aoFechar: () => void }) {
  const { erro, setErro, ocupado, rodar } = useAcao();
  const existentes = l.campos.itens ?? [];
  const [proxima, setProxima] = useState(10);
  const [itens, setItens] = useState<ItemEditor[]>(() =>
    existentes.length
      ? existentes.map((i, n) => ({ chave: n, valor: formatarCentavos(i.valorCentavos), categoriaId: i.categoriaId ? String(i.categoriaId) : "", descricao: i.descricao }))
      : [
          { chave: 0, valor: formatarCentavos(l.valorCentavos), categoriaId: l.campos.categoriaId ? String(l.campos.categoriaId) : "", descricao: "" },
          { chave: 1, valor: "", categoriaId: "", descricao: "" },
        ],
  );

  const lidos: ItemDivisao[] = itens.map((i) => ({ valorCentavos: centavos(i.valor), categoriaId: i.categoriaId ? Number(i.categoriaId) : null, descricao: i.descricao.trim() }));
  const falta = restante(l.valorCentavos, lidos);
  const problema = problemaDosItens(lidos, l.valorCentavos);
  const categorias = opcoes.categorias.filter((c) => c.natureza === l.tipo && c.ativo);
  const descricaoLinha = l.campos.descricao?.trim() || l.descricaoOriginal;
  const parcelada = !!l.parcela;

  const mudar = (chave: number, campo: keyof Omit<ItemEditor, "chave">, v: string) => setItens((xs) => xs.map((x) => (x.chave === chave ? { ...x, [campo]: v } : x)));
  const usarRestante = (chave: number) => setItens((xs) => xs.map((x) => (x.chave === chave ? { ...x, valor: formatarCentavos(Math.max(0, centavos(x.valor) + falta)) } : x)));

  return (
    <div className="space-y-3 rounded-lg border border-borda bg-white p-4 shadow-cartao">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-gray-900">Detalhar em categorias</p>
        <p className="text-xs text-gray-500">
          Valor da linha: <strong className="tabular-nums text-gray-800">R$ {formatarCentavos(l.valorCentavos)}</strong>
        </p>
      </div>
      {parcelada && l.parcela && (
        <p className="rounded-md bg-blue-50 px-3 py-2 text-xs text-receita">
          Valores desta parcela ({l.parcela.numero}/{l.parcela.total}; a compra toda dá cerca de R$ {formatarCentavos(l.valorCentavos * l.parcela.total)}). As parcelas futuras seguirão a mesma proporção.
        </p>
      )}
      <FaixaErro>{erro && <TextoComDestaque texto={erro} />}</FaixaErro>
      <ul className="space-y-2">
        {itens.map((i, n) => (
          <li key={i.chave} className="grid items-end gap-2 sm:grid-cols-[9rem_minmax(12rem,1fr)_minmax(10rem,1fr)_auto]">
            <CampoValor rotulo={n === 0 ? "Valor" : ""} desabilitado={ocupado} valor={i.valor} aoMudar={(v) => mudar(i.chave, "valor", v)} aoSair={() => mudar(i.chave, "valor", i.valor ? formatarCentavos(centavos(i.valor)) : "")} />
            <div>
              {n === 0 && <span className="mb-1 block text-sm font-medium text-gray-700">Categoria</span>}
              <SeletorCategoria
                rotulo={`Categoria do item ${n + 1}`}
                vazio="Escolha a categoria"
                valor={i.categoriaId}
                desabilitado={ocupado}
                aoMudar={(v) => mudar(i.chave, "categoriaId", v)}
                categorias={categorias}
                alerta={!i.categoriaId}
              />
            </div>
            <CampoTexto rotulo={n === 0 ? "Descrição (opcional)" : ""} desabilitado={ocupado} maxLength={120} placeholder={descricaoLinha} valor={i.descricao} aoMudar={(v) => mudar(i.chave, "descricao", v)} />
            <div className="flex items-center gap-1">
              {falta > 0 && (
                <button type="button" onClick={() => usarRestante(i.chave)} className="h-10 whitespace-nowrap rounded-md px-2 text-xs font-semibold text-verde hover:bg-verde-claro" title={`Soma os R$ ${formatarCentavos(falta)} que faltam a este item`}>
                  Usar restante
                </button>
              )}
              <button
                type="button"
                aria-label={`Remover o item ${n + 1}`}
                disabled={ocupado || itens.length <= 2}
                onClick={() => setItens((xs) => xs.filter((x) => x.chave !== i.chave))}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                title={itens.length <= 2 ? "O detalhamento precisa de pelo menos 2 itens" : "Remover este item"}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={ocupado || itens.length >= MAX_ITENS}
          onClick={() => {
            setItens((xs) => [...xs, { chave: proxima, valor: "", categoriaId: "", descricao: "" }]);
            setProxima(proxima + 1);
          }}
          className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-sm font-semibold text-verde hover:bg-verde-claro disabled:opacity-40"
        >
          <Plus className="h-4 w-4" /> Item
        </button>
        <p className={falta === 0 ? "text-sm font-semibold text-pago-texto" : "text-sm font-semibold text-despesa"} aria-live="polite">
          {falta === 0 ? "Fechou: restante R$ 0,00" : falta > 0 ? `Restante: R$ ${formatarCentavos(falta)}` : `Passou R$ ${formatarCentavos(-falta)} do valor da linha`}
        </p>
        <span className="ml-auto flex flex-wrap gap-2">
          {existentes.length > 0 && (
            <Botao variante="secundario" disabled={ocupado} onClick={() => rodar(() => removerDetalhamento(imp, l.id), aoFechar)}>
              Remover detalhamento
            </Botao>
          )}
          <Botao variante="fantasma" disabled={ocupado} onClick={aoFechar}>
            Cancelar
          </Botao>
          <Botao
            carregando={ocupado}
            disabled={!!problema}
            title={problema ?? "Guarda o detalhamento da linha"}
            onClick={() => {
              setErro("");
              rodar(() => detalharLinha(imp, l.id, lidos), aoFechar);
            }}
          >
            Salvar
          </Botao>
        </span>
      </div>
    </div>
  );
}
