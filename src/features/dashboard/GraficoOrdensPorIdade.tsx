import { Clock3 } from "lucide-react";
import { formatarInteiro } from "@/lib/wms-api";
import { TIPO_ORDEM, TIPOS_ORDEM_PADRAO_DASHBOARD } from "@/lib/wms-parameters";

export type FaixaOrdemPorIdade = {
  chave: string;
  nome: string;
  quantidade: number;
  percentual: number;
  quantidadesPorTipo: Record<string, number>;
};

const CORES_POR_TIPO: Record<string, string> = {
  "4": "#12b5ed",
  "6": "#a56bf5",
  "10": "#ffbd2e",
  "12": "#28c99a",
  "13": "#f45d83",
  "14": "#55aaf4",
  "20": "#e83acb",
};

const TIPOS_ORDEM = TIPO_ORDEM.filter(({ id }) =>
  TIPOS_ORDEM_PADRAO_DASHBOARD.some((tipoId) => tipoId === id),
).map((tipo) => ({
  ...tipo,
  cor: CORES_POR_TIPO[tipo.id] ?? "var(--chart-1)",
}));

const DESTAQUES_IDADE = [
  {
    nome: "Hoje",
    descricao: "das ordens foram criadas hoje.",
    chaves: ["hoje"],
    cor: "#28c99a",
  },
  {
    nome: "1–3 dias",
    descricao: "das ordens foram criadas há 1 a 3 dias.",
    chaves: ["umDia", "doisTresDias"],
    cor: "#12b5ed",
  },
  {
    nome: "3–7 dias",
    descricao: "das ordens têm entre 3 e 7 dias de criação.",
    chaves: ["quatroSeteDias"],
    cor: "#ffbd2e",
  },
  {
    nome: "7–15 dias",
    descricao: "das ordens têm entre 7 e 15 dias de criação.",
    chaves: ["oitoQuinzeDias"],
    cor: "#a56bf5",
  },
  {
    nome: "15–30 dias",
    descricao: "das ordens têm entre 15 e 30 dias de criação.",
    chaves: ["dezesseisTrintaDias"],
    cor: "#55aaf4",
  },
  {
    nome: "Mais de 30 dias",
    descricao: "das ordens têm mais de 30 dias de criação.",
    chaves: ["maisTrintaDias"],
    cor: "#f45d83",
  },
] as const;

function formatarPercentual(valor: number): string {
  return `${valor.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
}

export function GraficoOrdensPorIdade({
  faixas,
  totalOrdens,
  totalSemData,
}: {
  faixas: FaixaOrdemPorIdade[];
  totalOrdens: number;
  totalSemData: number;
}) {
  const destaques = DESTAQUES_IDADE.map((destaque) => {
    const quantidade = faixas
      .filter((faixa) => destaque.chaves.some((chave) => chave === faixa.chave))
      .reduce((total, faixa) => total + faixa.quantidade, 0);

    return {
      ...destaque,
      quantidade,
      percentual: totalOrdens > 0 ? (quantidade / totalOrdens) * 100 : 0,
    };
  }).filter((destaque) => destaque.quantidade > 0);

  const resumoTipos = TIPOS_ORDEM.map((tipo) => {
    const quantidade = faixas.reduce(
      (total, faixa) => total + (faixa.quantidadesPorTipo[tipo.id] ?? 0),
      0,
    );

    return {
      ...tipo,
      quantidade,
      percentual: totalOrdens > 0 ? (quantidade / totalOrdens) * 100 : 0,
    };
  }).sort((a, b) => b.quantidade - a.quantidade || a.descricao.localeCompare(b.descricao, "pt-BR"));

  return (
    <section
      aria-label="Ordens por tempo de criação e tipo"
      className="panel order-4 flex min-w-0 flex-col gap-2 overflow-hidden border-border bg-card p-2 text-card-foreground sm:p-3 xl:col-span-7 xl:col-start-14 xl:row-start-1 xl:h-[23vh] xl:gap-2 xl:p-2 2xl:h-[23vh]"
    >
      <header className="flex min-w-0 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-600 text-white">
            <Clock3 aria-hidden="true" className="size-[18px]" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold leading-tight text-foreground sm:text-lg">
              Ordens por tempo de criação
            </h2>
            <p className="truncate text-[11px] text-muted-foreground sm:text-xs">
              Por idade e tipo de ordem
            </p>
          </div>
        </div>
        <div className="shrink-0 rounded-lg border border-primary/30 bg-primary/5 px-2.5 py-1 text-right">
          <p className="text-[10px] leading-tight text-muted-foreground">Total de ordens</p>
          <p className="text-xl font-bold leading-tight tabular-nums text-foreground">
            {formatarInteiro(totalOrdens)}
          </p>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-4 gap-2">
        {destaques.slice(0, 4).map((destaque) => (
          <div
            key={destaque.nome}
            className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-background/70 px-2 py-1.5"
          >
            <span
              aria-hidden="true"
              className="h-8 w-1 shrink-0 rounded-full"
              style={{ backgroundColor: destaque.cor }}
            />
            <div className="min-w-0">
              <p className="text-base font-bold leading-tight tabular-nums text-foreground sm:text-lg">
                {formatarPercentual(destaque.percentual)}
              </p>
              <p className="truncate text-[10px] leading-tight text-muted-foreground sm:text-xs">
                {destaque.nome}
              </p>
            </div>
          </div>
        ))}
        {destaques.length === 0 ? (
          <p className="col-span-4 rounded-lg bg-background/70 px-2 py-2 text-xs text-muted-foreground">
            Sem ordens pendentes com data válida.
          </p>
        ) : null}
      </div>

      <ul
        aria-label="Resumo por tipo de ordem"
        className="grid shrink-0 grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border p-px sm:grid-cols-4 xl:grid-cols-7"
      >
        {resumoTipos.map((tipo) => (
          <li key={tipo.id} className="min-w-0 bg-card px-2 py-1.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: tipo.cor }}
              />
              <span
                className="truncate text-[10px] font-semibold text-foreground sm:text-xs"
                title={tipo.descricao}
              >
                {tipo.descricao}
              </span>
            </div>
            <p className="mt-1 flex items-baseline justify-between gap-1 text-sm font-bold leading-tight tabular-nums text-foreground sm:text-base">
              {formatarInteiro(tipo.quantidade)}
              <span className="text-[10px] font-normal text-muted-foreground">
                {formatarPercentual(tipo.percentual)}
              </span>
            </p>
          </li>
        ))}
      </ul>

      {totalSemData > 0 ? (
        <p className="shrink-0 text-[9px] text-slate-400">
          {formatarInteiro(totalSemData)} ordens sem data válida não foram incluídas.
        </p>
      ) : null}
    </section>
  );
}
