import {
  ARMAZEM_BRANCO01_ID,
  STATUS_ORDEM,
  STATUS_ORDEM_OPERACIONAIS,
  TIPOS_ORDEM_PADRAO_DASHBOARD,
  type OpcaoParametroEship,
} from "@/lib/wms-parameters";
import type { ConsultaEship } from "@/lib/wms-config";

export function obterStatusSelecionadosDashboard(consulta: ConsultaEship): OpcaoParametroEship[] {
  const parametroStatus = consulta.parametros["statusOrdem"]?.trim();
  const statusSelecionados = parametroStatus
    ? new Set(parametroStatus.match(/\d+/g) ?? [])
    : new Set(STATUS_ORDEM_OPERACIONAIS.map(({ id }) => id));

  return STATUS_ORDEM.filter(({ id }) => statusSelecionados.has(id));
}

export function criarConsultaBaseDashboard(
  consulta: ConsultaEship,
  status: OpcaoParametroEship[],
): ConsultaEship {
  return {
    ...consulta,
    parametros: {
      ...consulta.parametros,
      armazem: ARMAZEM_BRANCO01_ID,
      statusOrdem: `[${status.map(({ id }) => id).join(",")}]`,
      tipoOrdem: consulta.parametros["tipoOrdem"] ?? `[${TIPOS_ORDEM_PADRAO_DASHBOARD.join(",")}]`,
    },
  };
}

export function criarConsultaDetalhadaDashboard(consulta: ConsultaEship): ConsultaEship {
  const incrementarConfigurado = consulta.parametros["incrementar"]?.match(/\d+/g) ?? [];

  return {
    ...consulta,
    parametros: {
      ...consulta.parametros,
      incrementar: `[${[...new Set([...incrementarConfigurado, "75", "76", "80", "91"])].join(",")}]`,
    },
  };
}

export function criarConsultaCanceladasDashboard(
  consulta: ConsultaEship,
  intervalo: { inicio: string; fim: string },
): ConsultaEship {
  return {
    ...consulta,
    parametros: {
      ...consulta.parametros,
      statusOrdem: "[10]",
      dataHoraInicialAtualizacao: intervalo.inicio,
      dataHoraFinalAtualizacao: intervalo.fim,
    },
  };
}

export function criarConsultaOcupacaoDashboard(): ConsultaEship {
  return {
    funcao: "webServiceGetOcupacaoProduto",
    parametros: {
      armazem: ARMAZEM_BRANCO01_ID,
      statusOcupacao: "[3]",
    },
  };
}

export function obterParametrosEvolucaoDashboard(): Record<string, string> {
  return {
    incluirInfo: "true",
    armazem: ARMAZEM_BRANCO01_ID,
    statusOrdem: "[1,2,3,4,5,6,7,8]",
    tipoOrdem: `[${TIPOS_ORDEM_PADRAO_DASHBOARD.join(",")}]`,
    periodoLancamento: "7",
  };
}

export function criarConsultaIntegracaoDiaDashboard(consulta: ConsultaEship): ConsultaEship {
  return {
    funcao: consulta.funcao,
    parametros: {
      incluirInfo: "true",
      armazem: ARMAZEM_BRANCO01_ID,
      statusOrdem: "[6,5,8,4,7,3,2,1,10]",
      tipoOrdem: "[12,10,20,14,4,13,6,2]",
      periodoLancamento: "10004",
    },
  };
}
