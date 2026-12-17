export interface Entregable {
  id: number;
  proyecto: number;
  nombre: string;
  descripcion: string;
  fecha_entrega: string;
  archivo_simulado: string;
  completado: boolean;
  fecha_completado: string | null;
  atrasado: boolean;
}
