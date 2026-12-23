import { createServerFn } from "@tanstack/react-start";
import { exigirAcessoDashboard } from "@/lib/server/auth.server";

export const consultarInventarioWms = createServerFn({ method: "POST" }).handler(async () => {
  await exigirAcessoDashboard();
  const { consultarPainelInventario } = await import("@/lib/wms.functions");
  return consultarPainelInventario();
});
