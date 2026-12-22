import { createFileRoute } from "@tanstack/react-router";
import { Moon, Pause, Play, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { BarraModulos } from "@/components/BarraModulos";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  assinarTemaPainel,
  assinarApiAtiva,
  assinarCicloStatus,
  lerTemaPainel,
  lerApiAtiva,
  lerCicloStatusAtivo,
  salvarTemaPainel,
  salvarApiAtiva,
  salvarCicloStatusAtivo,
  type TemaPainel,
} from "@/lib/wms-config";

export const Route = createFileRoute("/configuracao")({
  head: () => ({
    meta: [
      { title: "Configuração — Painel WMS" },
      {
        name: "description",
        content: "Configuração da integração com a API WMS.",
      },
    ],
  }),
  component: Configuracao,
});

function Configuracao() {
  const [apiAtiva, setApiAtiva] = useState(true);
  const [cicloStatusAtivo, setCicloStatusAtivo] = useState(true);
  const [tema, setTema] = useState<TemaPainel>("escuro");

  useEffect(() => {
    setApiAtiva(lerApiAtiva());
    return assinarApiAtiva(() => setApiAtiva(lerApiAtiva()));
  }, []);

  useEffect(() => {
    setCicloStatusAtivo(lerCicloStatusAtivo());
    return assinarCicloStatus(() => setCicloStatusAtivo(lerCicloStatusAtivo()));
  }, []);

  useEffect(() => {
    setTema(lerTemaPainel());
    return assinarTemaPainel(() => setTema(lerTemaPainel()));
  }, []);

  function atualizarEstadoApi(ativa: boolean) {
    salvarApiAtiva(ativa);
    setApiAtiva(ativa);
  }

  function atualizarCicloStatus(ativo: boolean) {
    salvarCicloStatusAtivo(ativo);
    setCicloStatusAtivo(ativo);
  }

  function atualizarTema(claro: boolean) {
    const novoTema = claro ? "claro" : "escuro";
    salvarTemaPainel(novoTema);
    setTema(novoTema);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <BarraModulos />
      <main className="mx-auto flex min-h-screen max-w-[1800px] flex-col gap-4 p-3 pb-20 sm:p-4 sm:pb-20 md:pl-20 lg:gap-6 lg:p-6 lg:pb-6 lg:pl-22">
        <header className="panel px-5 py-4">
          <h1 className="text-2xl font-bold tracking-[0.12em] text-foreground lg:text-4xl">
            CONFIGURAÇÃO
          </h1>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted-foreground lg:text-sm">
            Preferências e integração com a API WMS
          </p>
        </header>

        <section className="panel overflow-hidden">
          <h2 className="border-b border-border px-5 py-3 text-sm font-semibold tracking-[0.2em] text-muted-foreground">
            APARÊNCIA
          </h2>
          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <Label htmlFor="tema-claro" className="flex items-center gap-2 text-sm font-semibold">
                {tema === "claro" ? (
                  <Sun aria-hidden="true" className="size-4 text-amber-500" />
                ) : (
                  <Moon aria-hidden="true" className="size-4 text-primary" />
                )}
                Tema claro
              </Label>
              <p className="mt-1 text-sm text-muted-foreground">
                {tema === "claro"
                  ? "O tema claro está ativo neste navegador."
                  : "Ative para usar cores mais claras no painel."}
              </p>
            </div>
            <Switch
              id="tema-claro"
              checked={tema === "claro"}
              onCheckedChange={atualizarTema}
              aria-label={tema === "claro" ? "Desativar tema claro" : "Ativar tema claro"}
            />
          </div>
        </section>

        <section className="panel overflow-hidden">
          <h2 className="border-b border-border px-5 py-3 text-sm font-semibold tracking-[0.2em] text-muted-foreground">
            CONEXÃO
          </h2>
          <dl className="grid gap-px bg-border sm:grid-cols-2">
            <ConfigItem label="Método HTTP" valor="GET" />
            <ConfigItem label="Endpoint" valor="https://branco.eship.com.br/v3/" />
          </dl>
          <div className="flex items-center justify-between gap-4 border-t border-border px-5 py-4">
            <div>
              <Label htmlFor="api-ativa" className="text-sm font-semibold">
                Consultas automáticas da API
              </Label>
              <p className="mt-1 text-sm text-muted-foreground">
                {apiAtiva
                  ? "Ativas neste navegador. Os módulos atualizam a cada 2 minutos."
                  : "Pausadas neste navegador em todos os módulos."}
              </p>
            </div>
            <Switch
              id="api-ativa"
              checked={apiAtiva}
              onCheckedChange={atualizarEstadoApi}
              aria-label={apiAtiva ? "Pausar consultas da API" : "Ativar consultas da API"}
            />
          </div>
        </section>

        <section className="panel overflow-hidden">
          <h2 className="border-b border-border px-5 py-3 text-sm font-semibold tracking-[0.2em] text-muted-foreground">
            CICLO DE STATUS
          </h2>
          <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Mudança automática de status no dashboard
              </p>
              <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
                {cicloStatusAtivo
                  ? "O ciclo está ativo e alterna os status automaticamente."
                  : "O ciclo está parado. O status atual permanecerá selecionado."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => atualizarCicloStatus(false)}
                disabled={!cicloStatusAtivo}
              >
                <Pause aria-hidden="true" />
                Parar Ciclo
              </Button>
              <Button
                type="button"
                onClick={() => atualizarCicloStatus(true)}
                disabled={cicloStatusAtivo}
              >
                <Play aria-hidden="true" />
                Iniciar Ciclo
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function ConfigItem({ label, valor }: { label: string; valor: string }) {
  return (
    <div className="min-w-0 bg-card px-5 py-4">
      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-2 break-words text-sm font-medium text-foreground">{valor}</dd>
    </div>
  );
}
