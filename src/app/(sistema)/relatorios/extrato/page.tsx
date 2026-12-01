import { Search } from "lucide-react";
import Form from "next/form";
import { BotaoImprimir } from "@/components/exportacao/botao-imprimir";
import { CabecalhoPagina } from "@/components/layout/cabecalho-pagina";
import { PainelAjuda } from "@/components/layout/painel-ajuda";
import { ValorRelatorio } from "@/components/relatorios/comuns";
import type { ParametrosBusca } from "@/lib/cadastros/filtros";
import { cn } from "@/lib/cn";
import { formatarData, hojeIso } from "@/lib/datas";
import { carregarOpcoes } from "@/lib/lancamentos/consultas";
import { somarDias } from "@/lib/lancamentos/regras";
import { realizarAutomaticos } from "@/lib/recorrentes/servidor";
import { calcularExtrato } from "@/lib/relatorios/extrato";
import { LIMITE_EXTRATO_DIAS, rotuloSaldoFinal, type LinhaComSaldo } from "@/lib/relatorios/extrato-regras";

export const metadata = { title: "Extrato" };
const CAMINHO = "/relatorios/extrato";
const campo = "h-9 rounded-md border border-borda bg-white px-2 text-sm outline-none focus:border-verde";

export default async function PaginaExtrato({ searchParams }: { searchParams: Promise<ParametrosBusca> }) {
  const hoje = hojeIso();
  await realizarAutomaticos(hoje);
  const sp = await searchParams;
  const [e, opcoes] = await Promise.all([calcularExtrato(sp, hoje), carregarOpcoes()]);
  const { destino, de, ate } = e.filtros;
  const contas = opcoes.destinos.filter((d) => d.grupo === "Contas" && (d.ativo || d.valor === destino));
  const comConta = !destino;
  const colunas = comConta ? 6 : 5;
  const parametros = { destino, de, ate };

  return (
    <>
      <main className="min-w-0 flex-1">
        <CabecalhoPagina titulo="Extrato" trilha="Relatórios" />
        <div className="space-y-4 p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Form action={CAMINHO} className="flex flex-wrap items-center gap-2" key={`${destino}|${de}|${ate}`}>
              <select name="destino" defaultValue={destino} aria-label="Conta" className={cn(campo, "font-semibold")}>
                <option value="">Todas as contas</option>
                {contas.map((c) => (
                  <option key={c.valor} value={c.valor}>
                    {c.rotulo}
                  </option>
                ))}
              </select>
              <span className="text-sm text-gray-600">de</span>
              <input name="de" type="date" defaultValue={de} aria-label="Início do período" required className={campo} />
              <span className="text-sm text-gray-600">a</span>
              <input name="ate" type="date" defaultValue={ate} aria-label="Fim do período" required className={campo} />
              <button type="submit" aria-label="Buscar" title="Buscar" className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-verde text-white hover:bg-verde-escuro">
                <Search className="h-4 w-4" />
              </button>
            </Form>
            <div className="ml-auto">
              <BotaoImprimir tela="extrato" parametros={parametros} />
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-borda bg-white shadow-cartao">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <Cabecalho comConta={comConta} />
                <tbody>
                  <LinhaSaldo rotulo="Saldo anterior" detalhe={`até ${formatarData(somarDias(de, -1))}`} centavos={e.saldoAnterior} colunas={colunas} />
                  {e.realizados.length === 0 ? (
                    <tr>
                      <td colSpan={colunas + 1} className="px-4 py-8 text-center text-gray-500">
                        Nada foi pago ou recebido nesse período.
                      </td>
                    </tr>
                  ) : (
                    e.realizados.map((x) => <Linha key={x.chave} x={x} comConta={comConta} />)
                  )}
                  <Totais rotulo="Total do período" entradas={e.entradas} saidas={e.saidas} comConta={comConta} />
                  <LinhaSaldo rotulo={rotuloSaldoFinal(e)} detalhe={e.ateHoje ? "só o que já foi pago ou recebido" : undefined} centavos={e.saldoFinal} colunas={colunas} forte />
                </tbody>
              </table>
            </div>
          </div>

          <section className="overflow-hidden rounded-xl border border-borda bg-white shadow-cartao">
            <h2 className="border-b border-borda bg-subcabecalho px-4 py-2.5 text-sm font-semibold text-gray-800">Lançamentos futuros / previstos</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <Cabecalho comConta={comConta} />
                <tbody>
                  {e.futuros.length === 0 ? (
                    <tr>
                      <td colSpan={colunas + 1} className="px-4 py-8 text-center text-gray-500">
                        Nada a pagar ou receber até {formatarData(ate)}.
                      </td>
                    </tr>
                  ) : (
                    e.futuros.map((x) => <Linha key={x.chave} x={x} comConta={comConta} futuro />)
                  )}
                  {e.futuros.length > 0 && <Totais rotulo="Total dos futuros" entradas={e.entradasFuturas} saidas={e.saidasFuturas} comConta={comConta} />}
                  <LinhaSaldo rotulo="Saldo projetado" detalhe={`em ${formatarData(ate)}, se tudo for pago`} centavos={e.saldoProjetado} colunas={colunas} forte />
                </tbody>
              </table>
            </div>
          </section>

          <p className="text-xs text-gray-500">
            Como no extrato do banco, os realizados entram pela data e pelo valor do pagamento. Os futuros (o que vence no período e ainda não foi pago, inclusive
            os vencidos, as parcelas e os recorrentes previstos) entram pela data de vencimento, e o saldo continua a partir do saldo de {e.ateHoje ? "hoje" : formatarData(ate)}. A fatura do
            cartão aparece numa linha só, como em Lançamentos. Com &quot;Todas as contas&quot;, entram as contas marcadas para considerar nos saldos. Até {LIMITE_EXTRATO_DIAS}{" "}
            dias por vez.
          </p>
        </div>
      </main>
      <PainelAjuda />
    </>
  );
}

function Cabecalho({ comConta }: { comConta: boolean }) {
  const th = "px-4 py-2.5 font-semibold";
  return (
    <thead className="border-b border-borda bg-subcabecalho text-xs uppercase tracking-wide text-gray-500">
      <tr>
        <th className={cn(th, "w-28 text-left")}>Data</th>
        <th className={cn(th, "text-left")}>Descrição</th>
        <th className={cn(th, "text-left")}>Categoria</th>
        {comConta && <th className={cn(th, "text-left")}>Conta ou Cartão</th>}
        <th className={cn(th, "text-right text-receita")}>Entrada</th>
        <th className={cn(th, "text-right text-despesa")}>Saída</th>
        <th className={cn(th, "text-right")}>Saldo</th>
      </tr>
    </thead>
  );
}

function Linha({ x, comConta, futuro = false }: { x: LinhaComSaldo; comConta: boolean; futuro?: boolean }) {
  return (
    <tr className="border-b border-borda/70 hover:bg-gray-50/60">
      <td className="px-4 py-2 whitespace-nowrap tabular-nums">{formatarData(x.data)}</td>
      <td className="px-4 py-2">
        {x.descricao}
        {futuro && x.situacao === "vencido" && <span className="ml-2 rounded bg-red-50 px-1.5 py-0.5 text-[11px] text-negativo">vencido</span>}
        {x.previsto && <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-gray-600">previsto</span>}
      </td>
      <td className="px-4 py-2 text-gray-600">{x.categoria}</td>
      {comConta && <td className="px-4 py-2 text-gray-600">{x.conta}</td>}
      <td className="px-4 py-2 text-right">{x.valorCentavos > 0 && <ValorRelatorio centavos={x.valorCentavos} />}</td>
      <td className="px-4 py-2 text-right">{x.valorCentavos < 0 && <ValorRelatorio centavos={x.valorCentavos} />}</td>
      <td className="px-4 py-2 text-right">
        <ValorRelatorio centavos={x.saldo} className="font-semibold" />
      </td>
    </tr>
  );
}

function Totais({ rotulo, entradas, saidas, comConta }: { rotulo: string; entradas: number; saidas: number; comConta: boolean }) {
  return (
    <tr className="border-b border-borda bg-subcabecalho font-semibold">
      <td />
      <td className="px-4 py-2.5 text-gray-700" colSpan={comConta ? 3 : 2}>
        {rotulo}
      </td>
      <td className="px-4 py-2.5 text-right">
        <ValorRelatorio centavos={entradas} />
      </td>
      <td className="px-4 py-2.5 text-right">
        <ValorRelatorio centavos={-saidas} />
      </td>
      <td />
    </tr>
  );
}

function LinhaSaldo({ rotulo, detalhe, centavos, colunas, forte = false }: { rotulo: string; detalhe?: string; centavos: number; colunas: number; forte?: boolean }) {
  return (
    <tr className="border-b border-amarelo-borda/60 bg-amarelo">
      <td className={cn("px-4 py-2.5 text-amarelo-texto", forte && "font-semibold")} colSpan={colunas}>
        {rotulo}
        {detalhe && <em className="ml-2 text-xs font-normal text-gray-500">{detalhe}</em>}
      </td>
      <td className="px-4 py-2.5 text-right">
        <ValorRelatorio centavos={centavos} className={forte ? "text-base font-semibold" : "font-semibold"} />
      </td>
    </tr>
  );
}
