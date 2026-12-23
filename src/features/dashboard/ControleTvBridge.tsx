import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import {
  criarCanalControleTv,
  lerEstadoCanalControleTv,
} from "@/features/dashboard/controle-tv.functions";
import {
  assinarEstadoSessaoTv,
  assinarTentativaCanalTv,
  lerEstadoSessaoTv,
  publicarComandoTv,
  salvarCanalTvSessao,
  salvarErroTvSessao,
  salvarModoTvSessao,
} from "@/lib/controle-tv-session";

export function ControleTvBridge() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const criarCanal = useServerFn(criarCanalControleTv);
  const lerEstado = useServerFn(lerEstadoCanalControleTv);
  const [sessao, setSessao] = useState(lerEstadoSessaoTv);
  const [tentativa, setTentativa] = useState(0);
  const inicializado = useRef(false);
  const ultimoComando = useRef<string | null>(null);

  useEffect(() => assinarEstadoSessaoTv(setSessao), []);

  useEffect(() => {
    if (inicializado.current) return;
    if (pathname !== "/" && pathname !== "/inventario") return;
    inicializado.current = true;
    salvarModoTvSessao(true);
  }, [pathname]);

  useEffect(() => assinarTentativaCanalTv(() => setTentativa((valor) => valor + 1)), []);

  useEffect(() => {
    if (!sessao.modoAtivo || sessao.canal || !["/", "/inventario"].includes(pathname)) {
      return;
    }

    let ativo = true;
    const pagina = pathname === "/inventario" ? "inventario" : "dashboard";
    void criarCanal({ data: { pagina, statusIds: [] } })
      .then((resultado) => {
        if (!ativo) return;
        ultimoComando.current = resultado.comandoId;
        salvarErroTvSessao("");
        salvarCanalTvSessao(resultado.canal);
      })
      .catch((erro: unknown) => {
        if (!ativo) return;
        console.error("Não foi possível criar o canal de controle da TV.");
        const erroConfiguracao =
          erro instanceof Error && erro.message.startsWith("Configure UPSTASH_REDIS_REST_URL");
        salvarErroTvSessao(
          erroConfiguracao
            ? "Configure o Redis REST para gerar o QR Code."
            : "Não foi possível conectar. Tente novamente.",
        );
      });

    return () => {
      ativo = false;
    };
  }, [criarCanal, pathname, sessao.canal, sessao.modoAtivo, tentativa]);

  useEffect(() => {
    const canal = sessao.canal;
    if (!sessao.modoAtivo || !canal || pathname === "/login" || pathname === "/controle-tv") {
      return;
    }

    let ativo = true;
    let consultaEmAndamento = false;
    const consultarComando = async () => {
      if (consultaEmAndamento) return;
      consultaEmAndamento = true;
      try {
        const estado = await lerEstado({ data: { canal } });
        if (!ativo) return;
        if (!estado) {
          salvarCanalTvSessao(null);
          return;
        }
        if (estado.comandoId === ultimoComando.current) return;

        ultimoComando.current = estado.comandoId;
        publicarComandoTv(estado);
        if (estado.pagina === "dashboard" && pathname !== "/") {
          void navigate({ to: "/" });
        } else if (estado.pagina === "inventario" && pathname !== "/inventario") {
          void navigate({ to: "/inventario" });
        }
      } catch {
        if (ativo) console.error("Falha ao receber comandos do controle da TV.");
      } finally {
        consultaEmAndamento = false;
      }
    };

    void consultarComando();
    const intervalo = window.setInterval(() => void consultarComando(), 5000);
    return () => {
      ativo = false;
      window.clearInterval(intervalo);
    };
  }, [lerEstado, navigate, pathname, sessao.canal, sessao.modoAtivo]);

  return null;
}
