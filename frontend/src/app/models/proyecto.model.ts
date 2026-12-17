export interface Proyecto {
  id: number;
  cliente: number;
  cliente_nombre: string;
  nombre: string;
  descripcion: string;
  fecha_inicio: string;
  fecha_limite: string;
  estado: string;
  estado_actual: string;
  prioridad: string;
  progreso_manual: number | null;
  progreso_automatico: number;
  progreso: number;
  fecha_creacion: string;
}
