import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  assinarEstadoSessaoTv,
  lerEstadoSessaoTv,
  solicitarNovaTentativaCanalTv,
} from "@/lib/controle-tv-session";

export function ControleTvQr() {
  const [estado, setEstado] = useState(lerEstadoSessaoTv);
  const [origem, setOrigem] = useState("");

  useEffect(() => {
    setOrigem(window.location.origin);
    return assinarEstadoSessaoTv(setEstado);
  }, []);

  if (!estado.modoAtivo) return null;

  const urlControle = estado.canal
    ? `${origem}/controle-tv?canal=${encodeURIComponent(estado.canal)}`
    : "";

  return (
    <div className="flex shrink-0 items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 p-2">
      {urlControle ? (
        <QRCodeSVG
          aria-label="QR Code para controlar a TV pelo celular"
          bgColor="#ffffff"
          fgColor="#0f172a"
          includeMargin
          size={72}
          value={urlControle}
        />
      ) : (
        <div className="grid size-[72px] place-items-center rounded bg-muted px-1 text-center text-[9px] text-muted-foreground">
          {estado.erro || "Preparando QR..."}
        </div>
      )}
      <div className="max-w-32 text-left">
        <p className="text-[10px] font-bold uppercase leading-tight tracking-wide text-primary">
          Controle pelo celular
        </p>
        <p className="mt-1 text-[9px] leading-tight text-muted-foreground">Escaneie o QR Code</p>
        {estado.erro && (
          <button
            className="mt-1 text-[9px] font-semibold text-destructive underline"
            onClick={solicitarNovaTentativaCanalTv}
            type="button"
          >
            Tentar novamente
          </button>
        )}
      </div>
    </div>
  );
}
