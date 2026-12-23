import { createFileRoute, redirect } from "@tanstack/react-router";
import { InventarioModulo } from "@/features/inventario";
import { obterPapelAutenticado } from "@/lib/auth.functions";

export const Route = createFileRoute("/inventario")({
  beforeLoad: async () => {
    const papel = await obterPapelAutenticado();
    if (papel !== "admin" && papel !== "monitor") throw redirect({ to: "/" });
  },
  head: () => ({
    meta: [
      { title: "Inventário — Painel WMS" },
      {
        name: "description",
        content: "Acompanhamento do plano de inventário do armazém BRANCO01.",
      },
    ],
  }),
  component: InventarioModulo,
});
