import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Check, ClipboardList, LayoutDashboard, Monitor, RotateCcw } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import type { PaginaControleTv } from "@/features/dashboard/controle-tv.types";
import {
  enviarFiltroControleTv,
  lerEstadoCanalControleTv,
} from "@/features/dashboard/controle-tv.functions";

const STATUS_CONTROLE = [
  { id: "1", nome: "Lançados" },
  { id: "2", nome: "Emitido" },
  { id: "3", nome: "Em operação" },
  { id: "4", nome: "Conferida" },
  { id: "5", nome: "Ag. Documentação" },
  { id: "6", nome: "Ag. Expedição" },
  { id: "7", nome: "Embarcado" },
] as const;
type IdStatusControle = (typeof STATUS_CONTROLE)[number]["id"];

export const Route = createFileRoute("/controle-tv")({
  validateSearch: z.object({ canal: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Controle da TV — Painel WMS" },
      { name: "description", content: "Controle do dashboard WMS pelo celular." },
    ],
  }),
  component: ControleTv,
});

function ControleTv() {
  const { canal } = Route.useSearch();
  const lerEstado = useServerFn(lerEstadoCanalControleTv);
  const enviarFiltro = useServerFn(enviarFiltroControleTv);
  const [statusIds, setStatusIds] = useState<IdStatusControle[]>([]);
  const [pagina, setPagina] = useState<PaginaControleTv>("dashboard");
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [confirmacao, setConfirmacao] = useState("");

  useEffect(() => {
    if (!canal) {
      setErro("Este link de controle está incompleto. Escaneie novamente o QR Code da TV.");
      setCarregando(false);
      return;
    }

    let ativo = true;
    setCarregando(true);
    lerEstado({ data: { canal } })
      .then((estado) => {
        if (!ativo) return;
        if (!estado) {
          setErro("Este pareamento expirou. Gere um novo QR Code na TV.");
          return;
        }
        setPagina(estado.pagina);
        setStatusIds(estado.statusIds);
        setErro("");
      })
      .catch(() => {
        if (!ativo) return;
        console.error("Não foi possível conectar ao canal de controle da TV.");
        setErro(
          "Não foi possível conectar. Verifique sua conexão e tente escanear o QR novamente.",
        );
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [canal, lerEstado]);

  async function aplicarComando(novaPagina: PaginaControleTv, novosStatusIds: IdStatusControle[]) {
    if (!canal) return;
    setErro("");
    setConfirmacao("");
    setEnviando(true);
    try {
      const estado = await enviarFiltro({
        data: { canal, pagina: novaPagina, statusIds: novosStatusIds },
      });
      setPagina(estado.pagina);
      setStatusIds(estado.statusIds);
      setConfirmacao(
        novaPagina === "inventario"
          ? "O Inventário foi aberto na TV."
          : "O Dashboard foi aberto na TV.",
      );
    } catch (erroEnvio: unknown) {
      console.error("Não foi possível enviar o filtro para a TV.");
      const pareamentoExpirado =
        erroEnvio instanceof Error &&
        erroEnvio.message === "Este pareamento expirou. Gere um novo QR Code na TV.";
      setErro(
        pareamentoExpirado
          ? "Este pareamento expirou. Gere um novo QR Code na TV."
          : "Não foi possível enviar o comando para a TV. Verifique a conexão e tente novamente.",
      );
    } finally {
      setEnviando(false);
    }
  }

  const indisponivel = carregando || enviando || !canal || Boolean(erro);

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6">
      <section className="mx-auto w-full max-w-xl space-y-5">
        <header className="panel p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-xl bg-primary/15 text-primary">
              <Monitor aria-hidden="true" className="size-6" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Painel WMS
              </p>
              <h1 className="mt-1 text-2xl font-bold">Controle da TV</h1>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Escolha qual módulo exibir na TV. O controle não altera os dados do WMS.
          </p>
        </header>

        <section className="panel space-y-3 p-5 sm:p-7" aria-label="Módulos da TV">
          <Button
            className="h-16 w-full justify-start text-base"
            disabled={indisponivel}
            onClick={() => void aplicarComando("dashboard", [])}
            type="button"
            variant={pagina === "dashboard" ? "default" : "outline"}
          >
            <LayoutDashboard aria-hidden="true" />
            Dashboard
            {pagina === "dashboard" && <Check aria-hidden="true" className="ml-auto" />}
          </Button>
          <Button
            className="h-16 w-full justify-start text-base"
            disabled={indisponivel}
            onClick={() => void aplicarComando("inventario", [])}
            type="button"
            variant={pagina === "inventario" ? "default" : "outline"}
          >
            <ClipboardList aria-hidden="true" />
            Inventário
            {pagina === "inventario" && <Check aria-hidden="true" className="ml-auto" />}
          </Button>
          {carregando && (
            <p aria-live="polite" className="text-sm text-muted-foreground">
              Conectando à TV...
            </p>
          )}
          {erro && (
            <p
              aria-live="assertive"
              className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {erro}
            </p>
          )}
          {confirmacao && (
            <p aria-live="polite" className="text-sm font-medium text-status-ok">
              {confirmacao}
            </p>
          )}
        </section>

        {pagina === "dashboard" && (
          <section className="panel space-y-3 p-5 sm:p-7" aria-label="Filtros do dashboard">
            <Button
              className="h-16 w-full justify-start text-base"
              disabled={indisponivel}
              onClick={() => void aplicarComando("dashboard", [])}
              type="button"
              variant={statusIds.length === 0 ? "default" : "outline"}
            >
              <RotateCcw aria-hidden="true" />
              Visão geral — todos os status
              {statusIds.length === 0 && <Check aria-hidden="true" className="ml-auto" />}
            </Button>
            {STATUS_CONTROLE.map((status) => {
              const selecionado = statusIds.includes(status.id);
              return (
                <Button
                  key={status.id}
                  className="h-16 w-full justify-start text-base"
                  disabled={indisponivel}
                  onClick={() => void aplicarComando("dashboard", [status.id])}
                  type="button"
                  variant={selecionado ? "default" : "outline"}
                >
                  {status.nome}
                  {selecionado && <Check aria-hidden="true" className="ml-auto" />}
                </Button>
              );
            })}
          </section>
        )}
      </section>
    </main>
  );
}
