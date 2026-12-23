import { Redis } from "@upstash/redis";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { exigirAcessoDashboard } from "@/lib/server/auth.server";
import type { EstadoCanalControleTv } from "./controle-tv.types";

const DURACAO_CANAL_SEGUNDOS = 12 * 60 * 60;
const STATUS_VALIDOS = ["1", "2", "3", "4", "5", "6", "7"] as const;
const PAGINAS_VALIDAS = ["dashboard", "inventario"] as const;
const CanalSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const StatusIdsSchema = z.array(z.enum(STATUS_VALIDOS)).max(STATUS_VALIDOS.length);
const EstadoCanalSchema = z.object({
  comandoId: z.string().uuid(),
  pagina: z.enum(PAGINAS_VALIDAS).default("dashboard"),
  statusIds: StatusIdsSchema,
});

type EstadoCanal = EstadoCanalControleTv;

function obterRedis(): Redis {
  const url =
    process.env["UPSTASH_REDIS_REST_URL"]?.trim() || process.env["KV_REST_API_URL"]?.trim();
  const token =
    process.env["UPSTASH_REDIS_REST_TOKEN"]?.trim() || process.env["KV_REST_API_TOKEN"]?.trim();

  if (!url || !token) {
    throw new Error(
      "Configure UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN (ou KV_REST_API_URL e KV_REST_API_TOKEN) na Vercel para habilitar o controle pelo celular.",
    );
  }

  return new Redis({ url, token });
}

function criarTokenCanal(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binario = "";
  for (const byte of bytes) binario += String.fromCharCode(byte);
  return btoa(binario).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function obterChaveCanal(canal: string): string {
  return `wms-painel:controle-tv:${canal}`;
}

export const criarCanalControleTv = createServerFn({ method: "POST" })
  .validator((data) =>
    z
      .object({
        pagina: z.enum(PAGINAS_VALIDAS),
        statusIds: StatusIdsSchema,
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    await exigirAcessoDashboard();
    const canal = criarTokenCanal();
    const estado: EstadoCanal = {
      comandoId: crypto.randomUUID(),
      pagina: data.pagina,
      statusIds: data.statusIds,
    };

    await obterRedis().set(obterChaveCanal(canal), estado, { ex: DURACAO_CANAL_SEGUNDOS });
    return { canal, comandoId: estado.comandoId };
  });

export const lerEstadoCanalControleTv = createServerFn({ method: "GET" })
  .validator((data) =>
    z
      .object({
        canal: CanalSchema,
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    await exigirAcessoDashboard();
    const estado = await obterRedis().get<unknown>(obterChaveCanal(data.canal));
    if (estado === null) return null;

    const validacao = EstadoCanalSchema.safeParse(estado);
    if (!validacao.success) {
      throw new Error("O canal de controle da TV contém um estado inválido.");
    }
    return validacao.data;
  });

export const enviarFiltroControleTv = createServerFn({ method: "POST" })
  .validator((data) =>
    z
      .object({
        canal: CanalSchema,
        pagina: z.enum(PAGINAS_VALIDAS),
        statusIds: StatusIdsSchema,
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    await exigirAcessoDashboard();
    const redis = obterRedis();
    const chave = obterChaveCanal(data.canal);
    if ((await redis.get(chave)) === null) {
      throw new Error("Este pareamento expirou. Gere um novo QR Code na TV.");
    }

    const estado: EstadoCanal = {
      comandoId: crypto.randomUUID(),
      pagina: data.pagina,
      statusIds: data.statusIds,
    };
    await redis.set(chave, estado, { ex: DURACAO_CANAL_SEGUNDOS });
    return estado;
  });

export const encerrarCanalControleTv = createServerFn({ method: "POST" })
  .validator((data) =>
    z
      .object({
        canal: CanalSchema,
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    await exigirAcessoDashboard();
    await obterRedis().del(obterChaveCanal(data.canal));
    return { sucesso: true };
  });
