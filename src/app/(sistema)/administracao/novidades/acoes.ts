"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { falha, type Resultado } from "@/lib/cadastros/resultado";
import { NOVIDADES } from "@/lib/novidades/registro";
import { CHAVE_VISTAS, juntarVistas } from "@/lib/novidades/tipos";
import { exigirLogin } from "@/lib/sessao";

/** Marca novidades como vistas (o selo "Novo" some e o número do menu diminui). */
export async function marcarNovidadesVistas(ids: string[]): Promise<Resultado> {
  await exigirLogin();
  if (!z.array(z.string().min(1).max(120)).max(1000).safeParse(ids).success) return falha("Não foi possível marcar como vista.");
  const conhecidos = new Set(NOVIDADES.map((n) => n.id));
  const validos = ids.filter((id) => conhecidos.has(id));
  if (!validos.length) return { ok: true };
  await getDb().transaction(async (tx) => {
    const [linha] = await tx.select({ valor: schema.configuracao.valor }).from(schema.configuracao).where(eq(schema.configuracao.chave, CHAVE_VISTAS)).for("update");
    const valor = juntarVistas(linha?.valor, validos);
    // Marcar como vista não vai para a auditoria (não é uma mudança nos dados).
    await tx
      .insert(schema.configuracao)
      .values({ chave: CHAVE_VISTAS, valor })
      .onConflictDoUpdate({ target: schema.configuracao.chave, set: { valor, atualizadoEm: new Date() } });
  });
  refresh();
  return { ok: true };
}
