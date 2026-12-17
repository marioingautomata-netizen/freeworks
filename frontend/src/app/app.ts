
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { Proyecto } from './models/proyecto.model';
import { Entregable } from './models/entregable.model';
import { Comentario } from './models/comentario.model';

import { ProyectosService } from './services/proyectos.service';
import { EntregablesService } from './services/entregables.service';
import { ComentariosService } from './services/comentarios.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  private readonly proyectosService = inject(ProyectosService);
  private readonly entregablesService = inject(EntregablesService);
  private readonly comentariosService = inject(ComentariosService);
  private readonly cdr = inject(ChangeDetectorRef);

  // Dashboard
  proyectos: Proyecto[] = [];
  cargando = true;
  error = '';

  // Filtros
  busqueda = '';
  filtroCliente = '';
  filtroEstado = '';
  filtroPrioridad = '';

  // Detalle del proyecto
  proyectoSeleccionado: Proyecto | null = null;
  entregables: Entregable[] = [];
  nuevoEntregableNombre = '';
  nuevoEntregableDescripcion = '';
  nuevoEntregableFecha = '';
  nuevoEntregableArchivo = '';

  guardandoEntregable = false;
  errorEntregable = '';
  comentarios: Comentario[] = [];
  nuevoAutor = '';
  nuevoMensaje = '';
  guardandoComentario = false;
  errorComentario = '';
  actualizandoEntregableId: number | null = null;

  cargandoDetalle = false;
  errorDetalle = '';

  ngOnInit(): void {
    this.cargarProyectos();
  }


cargarProyectos(): void {
  this.cargando = true;
  this.error = '';

  this.proyectosService.obtenerProyectos().subscribe({
    next: (datos) => {
      this.proyectos = datos;
      this.cargando = false;

      // Notificar a Angular que debe actualizar la interfaz.
      this.cdr.markForCheck();
    },

    error: (err) => {
      console.error('Error al cargar proyectos:', err);

      this.error =
        'No se pudieron cargar los proyectos desde Django.';

      this.cargando = false;

      // Actualizar la vista también cuando ocurre un error.
      this.cdr.markForCheck();
    }
  });
}


  // Indicadores generales

  get totalProyectos(): number {
    return this.proyectos.length;
  }

  get proyectosEnProgreso(): number {
    return this.proyectos.filter(
      p => p.estado_actual === 'EN_PROGRESO'
    ).length;
  }

  get proyectosAtrasados(): number {
    return this.proyectos.filter(
      p => p.estado_actual === 'ATRASADO'
    ).length;
  }

  get progresoPromedio(): number {
    if (this.proyectos.length === 0) {
      return 0;
    }

    const total = this.proyectos.reduce(
      (suma, proyecto) => suma + proyecto.progreso,
      0
    );

    return Math.round(total / this.proyectos.length);
  }

  // Filtros del dashboard

  get clientes(): string[] {
    return [
      ...new Set(
        this.proyectos.map(
          proyecto => proyecto.cliente_nombre
        )
      )
    ].sort();
  }

  get proyectosFiltrados(): Proyecto[] {
    const texto = this.busqueda.trim().toLowerCase();

    return this.proyectos.filter(proyecto => {

      const coincideBusqueda =
        !texto ||
        proyecto.nombre.toLowerCase().includes(texto) ||
        proyecto.descripcion.toLowerCase().includes(texto);

      const coincideCliente =
        !this.filtroCliente ||
        proyecto.cliente_nombre === this.filtroCliente;

      const coincideEstado =
        !this.filtroEstado ||
        proyecto.estado_actual === this.filtroEstado;

      const coincidePrioridad =
        !this.filtroPrioridad ||
        proyecto.prioridad === this.filtroPrioridad;

      return (
        coincideBusqueda &&
        coincideCliente &&
        coincideEstado &&
        coincidePrioridad
      );
    });
  }

  limpiarFiltros(): void {
    this.busqueda = '';
    this.filtroCliente = '';
    this.filtroEstado = '';
    this.filtroPrioridad = '';
  }

  // Consulta de entregables y comentarios

  
verDetalle(proyecto: Proyecto): void {
  this.proyectoSeleccionado = proyecto;

  this.entregables = [];
  this.comentarios = [];
  this.nuevoEntregableNombre = '';
  this.nuevoEntregableDescripcion = '';
  this.nuevoEntregableFecha = '';
  this.nuevoEntregableArchivo = '';
  this.errorEntregable = '';

  this.cargandoDetalle = true;
  this.errorDetalle = '';
  this.nuevoAutor = '';
  this.nuevoMensaje = '';
  this.errorComentario = '';

  forkJoin({
    entregables: this.entregablesService.obtenerPorProyecto(
      proyecto.id
    ),
    comentarios: this.comentariosService.obtenerPorProyecto(
      proyecto.id
    )
  }).subscribe({
    next: (datos) => {
      if (this.proyectoSeleccionado?.id !== proyecto.id) {
        return;
      }

      this.entregables = datos.entregables;
      this.comentarios = datos.comentarios;
      this.cargandoDetalle = false;

      // Notificar a Angular que los datos cambiaron.
      this.cdr.markForCheck();
    },

    error: (err) => {
      if (this.proyectoSeleccionado?.id !== proyecto.id) {
        return;
      }

      console.error(
        'Error al consultar detalle:',
        err
      );

      this.errorDetalle =
        'No se pudo cargar el detalle del proyecto.';

      this.cargandoDetalle = false;

      // Actualizar la vista incluso si hubo un error.
      this.cdr.markForCheck();
    }
  });
}


  cerrarDetalle(): void {
    this.proyectoSeleccionado = null;
    this.entregables = [];
    this.comentarios = [];
    this.errorDetalle = '';
    this.cargandoDetalle = false;
  }

cambiarCumplimiento(entregable: Entregable): void {

  if (this.actualizandoEntregableId !== null) {
    return;
  }

  this.actualizandoEntregableId = entregable.id;
  this.errorDetalle = '';

  const nuevoEstado = !entregable.completado;

  const hoy = new Date();

  const fechaActual = [
    hoy.getFullYear(),
    String(hoy.getMonth() + 1).padStart(2, '0'),
    String(hoy.getDate()).padStart(2, '0')
  ].join('-');

  const cambios = {
    completado: nuevoEstado,
    fecha_completado: nuevoEstado ? fechaActual : null
  };

  this.entregablesService.actualizarEntregable(
    entregable.id,
    cambios
  ).subscribe({

    next: (actualizado) => {

      this.entregables = this.entregables.map(item =>
        item.id === actualizado.id ? actualizado : item
      );

      this.actualizandoEntregableId = null;

      // Actualiza porcentajes e indicadores del dashboard.
      this.cargarProyectos();

      this.cdr.markForCheck();
    },

    error: (err) => {

      console.error(
        'Error al actualizar entregable:',
        err
      );

      this.errorDetalle =
        'No se pudo actualizar el entregable.';

      this.actualizandoEntregableId = null;

      this.cdr.markForCheck();
    }

  });
}

agregarComentario(): void {
  if (!this.proyectoSeleccionado || this.guardandoComentario) {
    return;
  }

  const autor = this.nuevoAutor.trim();
  const mensaje = this.nuevoMensaje.trim();
  const proyectoId = this.proyectoSeleccionado.id;

  if (!autor || !mensaje) {
    this.errorComentario = 'Debes ingresar el autor y el mensaje.';
    return;
  }

  this.guardandoComentario = true;
  this.errorComentario = '';

  this.comentariosService.agregarComentario({
    proyecto: proyectoId,
    autor,
    mensaje
  }).subscribe({
    next: (comentario) => {
      if (this.proyectoSeleccionado?.id === proyectoId) {
        this.comentarios = [comentario, ...this.comentarios];
        this.nuevoAutor = '';
        this.nuevoMensaje = '';
      }

      this.guardandoComentario = false;
      this.cdr.markForCheck();
    },

    error: (err) => {
      console.error('Error al registrar comentario:', err);

      this.errorComentario =
        'No se pudo guardar el comentario.';

      this.guardandoComentario = false;
      this.cdr.markForCheck();
    }
  });
}

agregarEntregable(): void {
  if (!this.proyectoSeleccionado || this.guardandoEntregable) {
    return;
  }

  const proyectoId = this.proyectoSeleccionado.id;
  const nombre = this.nuevoEntregableNombre.trim();
  const descripcion = this.nuevoEntregableDescripcion.trim();
  const fecha = this.nuevoEntregableFecha;

  if (!nombre || !descripcion || !fecha) {
    this.errorEntregable =
      'Completa nombre, descripción y fecha de entrega.';
    return;
  }

  this.guardandoEntregable = true;
  this.errorEntregable = '';

  this.entregablesService.agregarEntregable({
    proyecto: proyectoId,
    nombre,
    descripcion,
    fecha_entrega: fecha,
    archivo_simulado: this.nuevoEntregableArchivo.trim()
  }).subscribe({
    next: (entregable) => {

      if (this.proyectoSeleccionado?.id === proyectoId) {
        this.entregables = [...this.entregables, entregable];

        this.nuevoEntregableNombre = '';
        this.nuevoEntregableDescripcion = '';
        this.nuevoEntregableFecha = '';
        this.nuevoEntregableArchivo = '';

        // El progreso puede cambiar al aumentar
        // el número total de entregables.
        this.cargarProyectos();
      }

      this.guardandoEntregable = false;
      this.cdr.markForCheck();
    },

    error: (err) => {
      console.error('Error al crear entregable:', err);

      this.errorEntregable =
        'No se pudo registrar el entregable.';

      this.guardandoEntregable = false;
      this.cdr.markForCheck();
    }
  });
}
}
