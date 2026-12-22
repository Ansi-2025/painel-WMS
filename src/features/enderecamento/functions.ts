import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { exigirSessao } from "@/lib/server/auth.server";

const CONSULTA_REQUEST_SCHEMA = z.object({
  requestId: z.string().uuid(),
});

const CONSULTA_ITENS_SCHEMA = z.object({
  posicaoId: z.string().trim().min(1).max(255),
  codigoPosicao: z.string().trim().min(1).max(255).optional(),
});

export const consultarEnderecamentoPosicoesWms = createServerFn({ method: "POST" })
  .validator((data) => CONSULTA_REQUEST_SCHEMA.parse(data))
  .handler(async ({ data }) => {
    await exigirSessao();
    const { prepararProgressoEnderecamento, consultarEnderecamentoPosicoes } =
      await import("@/lib/wms.functions");
    prepararProgressoEnderecamento(data.requestId);
    return consultarEnderecamentoPosicoes(data.requestId);
  });

export const consultarOcupacoesDepositoWms = createServerFn({ method: "POST" })
  .validator((data) => CONSULTA_REQUEST_SCHEMA.parse(data))
  .handler(async ({ data }) => {
    await exigirSessao();
    const { prepararProgressoEnderecamento, consultarOcupacoesDeposito } =
      await import("@/lib/wms.functions");
    prepararProgressoEnderecamento(data.requestId);
    return consultarOcupacoesDeposito(data.requestId);
  });

export const consultarItensEnderecoWms = createServerFn({ method: "POST" })
  .validator((data) => CONSULTA_ITENS_SCHEMA.parse(data))
  .handler(async ({ data }) => {
    await exigirSessao();
    const { consultarItensEndereco } = await import("@/lib/wms.functions");
    return consultarItensEndereco(data.posicaoId, data.codigoPosicao);
  });

export const obterProgressoEnderecamentoWms = createServerFn({ method: "POST" })
  .validator((data) => CONSULTA_REQUEST_SCHEMA.parse(data))
  .handler(async ({ data }) => {
    await exigirSessao();
    const { obterProgressoEnderecamento } = await import("@/lib/wms.functions");
    return obterProgressoEnderecamento(data.requestId);
  });
