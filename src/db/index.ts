import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * Conexão com o banco. O endereço vem da variável DATABASE_URL
 * (cadastrada na Vercel ou no arquivo .env do computador).
 * Uma única conexão é reaproveitada entre as requisições.
 */
const globalParaDb = globalThis as unknown as { poolGui?: Pool };

/** Erro de conexão que caiu antes de a consulta chegar ao banco (conexão parada que o Neon já tinha fechado). */
export function conexaoCaiu(e: unknown): boolean {
  const erro = e as { message?: string; code?: string; cause?: unknown } | undefined;
  if (erro?.cause && conexaoCaiu(erro.cause)) return true;
  return (
    ["ECONNRESET", "EPIPE", "57P01"].includes(erro?.code ?? "") ||
    /Connection terminated|Client has encountered a connection error|connection is closed/i.test(erro?.message ?? "")
  );
}

function criarPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "A variável DATABASE_URL não está configurada. Veja o README, seção \"Variáveis de ambiente\".",
    );
  }
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    // Na Vercel a função fica "congelada" entre requisições e o Neon fecha as conexões paradas.
    // Conexões ociosas são descartadas logo, e o keepAlive ajuda a perceber as que caíram.
    idleTimeoutMillis: 5_000,
    keepAlive: true,
  });
  // Sem este ouvinte, uma conexão ociosa que cai derruba o processo inteiro.
  pool.on("error", (e) => console.error("[Gui] Conexão ociosa com o banco caiu (descartada):", e.message));

  // Consultas fora de transação (as leituras das telas): se a conexão reaproveitada já estava morta,
  // a consulta nem chegou ao banco; tenta uma vez de novo com uma conexão nova.
  const consultar = pool.query.bind(pool) as (...args: unknown[]) => Promise<unknown>;
  (pool as unknown as { query: (...args: unknown[]) => Promise<unknown> }).query = async (...args: unknown[]) => {
    try {
      return await consultar(...args);
    } catch (e) {
      if (!conexaoCaiu(e)) throw e;
      console.warn("[Gui] Conexão com o banco tinha caído; repetindo a consulta com uma conexão nova.");
      return consultar(...args);
    }
  };
  return pool;
}

export function getDb() {
  globalParaDb.poolGui ??= criarPool();
  return drizzle(globalParaDb.poolGui, { schema });
}

export { schema };
