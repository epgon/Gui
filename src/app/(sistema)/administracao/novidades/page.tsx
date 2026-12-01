import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { PainelAjuda } from "@/components/layout/painel-ajuda";
import { NOVIDADES } from "@/lib/novidades/registro";
import { CHAVE_VISTAS, lerVistasDe, ordenarNovidades } from "@/lib/novidades/tipos";
import { lerConfiguracoes } from "@/lib/parametros/servidor";
import { TelaNovidades } from "./tela";

export const metadata = { title: "Novidades do Sistema" };

export default async function PaginaNovidades() {
  const vistas = lerVistasDe((await lerConfiguracoes())[CHAVE_VISTAS]);
  return (
    <>
      <main className="min-w-0 flex-1">
        <CabecalhoPagina titulo="Novidades do Sistema" trilha="Administração" />
        <div className="space-y-4 p-6">
          <p className="text-sm text-gray-600">Acompanhe o que mudou no Gui: telas novas, melhorias e correções. Clique em um item para ler o que mudou.</p>
          <TelaNovidades lista={ordenarNovidades(NOVIDADES).map((n) => ({ ...n, vista: vistas.includes(n.id) }))} />
        </div>
      </main>
      <PainelAjuda />
    </>
  );
}
