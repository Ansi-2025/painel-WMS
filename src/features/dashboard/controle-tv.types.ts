export type PaginaControleTv = "dashboard" | "inventario";
export type IdStatusControleTv = "1" | "2" | "3" | "4" | "5" | "6" | "7";

export type EstadoCanalControleTv = {
  comandoId: string;
  pagina: PaginaControleTv;
  statusIds: IdStatusControleTv[];
};
