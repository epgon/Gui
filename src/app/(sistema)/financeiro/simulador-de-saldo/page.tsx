import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { PainelAjuda } from "@/components/layout/painel-ajuda";
import type { ParametrosBusca } from "@/lib/cadastros/filtros";
import { hojeIso } from "@/lib/datas";
import { carregarOpcoes } from "@/lib/lancamentos/consultas";
import { realizarAutomaticos } from "@/lib/recorrentes/servidor";
import { calcularSimulador } from "@/lib/simulador/servidor";
import { TelaSimulador } from "./tela";

export const metadata = { title: "Simulador de Saldo" };

export default async function PaginaSimuladorDeSaldo({ searchParams }: { searchParams: Promise<ParametrosBusca> }) {
  const hoje = hojeIso();
  // "Realizar automaticamente": dá baixa no que venceu até hoje, como em Lançamentos e no Extrato.
  await realizarAutomaticos(hoje);
  const sp = await searchParams;
  const [dados, opcoes] = await Promise.all([calcularSimulador(sp, hoje), carregarOpcoes()]);
  return (
    <>
      <main className="min-w-0 flex-1">
        <CabecalhoPagina titulo="Simulador de Saldo" trilha="Financeiro" />
        <div className="space-y-4 p-6">
          <TelaSimulador dados={dados} destinos={opcoes.destinos} />
        </div>
      </main>
      <PainelAjuda />
    </>
  );
}
