import { createServerFn } from "@tanstack/react-start";
import { exigirSessao } from "@/lib/server/auth.server";

export const consultarInventarioWms = createServerFn({ method: "POST" }).handler(async () => {
  await exigirSessao();
  const { consultarPainelInventario } = await import("@/lib/wms.functions");
  return consultarPainelInventario();
});
