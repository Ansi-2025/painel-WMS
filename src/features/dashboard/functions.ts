import { createServerFn } from "@tanstack/react-start";
import { exigirAcessoDashboard } from "@/lib/server/auth.server";
import { ConsultaEshipSchema } from "@/lib/wms-config";

export const consultarDashboardWms = createServerFn({ method: "POST" })
  .validator((data) => ConsultaEshipSchema.parse(data))
  .handler(async ({ data }) => {
    await exigirAcessoDashboard();
    const { consultarDashboard } = await import("@/lib/wms.functions");
    return consultarDashboard(data);
  });

export const consultarEvolucaoOrdensWms = createServerFn({ method: "POST" })
  .validator((data) => ConsultaEshipSchema.parse(data))
  .handler(async () => {
    await exigirAcessoDashboard();
    const { consultarDadosEvolucaoOrdens } = await import("@/lib/wms.functions");
    return consultarDadosEvolucaoOrdens();
  });

export const consultarIntegracaoDiaWms = createServerFn({ method: "POST" })
  .validator((data) => ConsultaEshipSchema.parse(data))
  .handler(async ({ data }) => {
    await exigirAcessoDashboard();
    const { consultarIntegracaoDoDia } = await import("@/lib/wms.functions");
    return consultarIntegracaoDoDia(data);
  });
