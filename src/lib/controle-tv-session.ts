import type { EstadoCanalControleTv } from "@/features/dashboard/controle-tv.types";

const CHAVE_MODO_TV = "wms-painel:modo-tv";
const CHAVE_CANAL_TV = "wms-painel:canal-tv";
const CHAVE_ERRO_TV = "wms-painel:erro-tv";
const EVENTO_ESTADO_TV = "wms-painel:estado-tv";
const EVENTO_COMANDO_TV = "wms-painel:comando-tv";

export type EstadoSessaoTv = {
  modoAtivo: boolean;
  canal: string | null;
  erro: string;
};

function notificarEstadoTv(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(EVENTO_ESTADO_TV));
  }
}

export function lerEstadoSessaoTv(): EstadoSessaoTv {
  if (typeof window === "undefined") {
    return { modoAtivo: false, canal: null, erro: "" };
  }
  return {
    modoAtivo: window.sessionStorage.getItem(CHAVE_MODO_TV) === "true",
    canal: window.sessionStorage.getItem(CHAVE_CANAL_TV),
    erro: window.sessionStorage.getItem(CHAVE_ERRO_TV) ?? "",
  };
}

export function salvarModoTvSessao(ativo: boolean): void {
  if (typeof window === "undefined") return;
  if (ativo) {
    window.sessionStorage.setItem(CHAVE_MODO_TV, "true");
  } else {
    window.sessionStorage.removeItem(CHAVE_MODO_TV);
  }
  notificarEstadoTv();
}

export function salvarCanalTvSessao(canal: string | null): void {
  if (typeof window === "undefined") return;
  if (canal) {
    window.sessionStorage.setItem(CHAVE_CANAL_TV, canal);
  } else {
    window.sessionStorage.removeItem(CHAVE_CANAL_TV);
  }
  notificarEstadoTv();
}

export function salvarErroTvSessao(erro: string): void {
  if (typeof window === "undefined") return;
  if (erro) {
    window.sessionStorage.setItem(CHAVE_ERRO_TV, erro);
  } else {
    window.sessionStorage.removeItem(CHAVE_ERRO_TV);
  }
  notificarEstadoTv();
}

export function assinarEstadoSessaoTv(callback: (estado: EstadoSessaoTv) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const atualizar = () => callback(lerEstadoSessaoTv());
  window.addEventListener(EVENTO_ESTADO_TV, atualizar);
  atualizar();
  return () => window.removeEventListener(EVENTO_ESTADO_TV, atualizar);
}

export function publicarComandoTv(estado: EstadoCanalControleTv): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<EstadoCanalControleTv>(EVENTO_COMANDO_TV, { detail: estado }),
  );
}

export function assinarComandosTv(callback: (estado: EstadoCanalControleTv) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const receber = (evento: Event) => {
    if (evento instanceof CustomEvent) callback(evento.detail as EstadoCanalControleTv);
  };
  window.addEventListener(EVENTO_COMANDO_TV, receber);
  return () => window.removeEventListener(EVENTO_COMANDO_TV, receber);
}

export function solicitarNovaTentativaCanalTv(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("wms-painel:tentar-criar-canal-tv"));
  }
}

export function assinarTentativaCanalTv(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("wms-painel:tentar-criar-canal-tv", callback);
  return () => window.removeEventListener("wms-painel:tentar-criar-canal-tv", callback);
}
