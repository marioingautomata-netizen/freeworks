
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Proyecto } from './models/proyecto.model';
import { ProyectosService } from './services/proyectos.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private readonly proyectosService = inject(ProyectosService);

  proyectos: Proyecto[] = [];
  cargando = true;
  error = '';

  busqueda = '';
  filtroCliente = '';
  filtroEstado = '';
  filtroPrioridad = '';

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
      },
      error: (err) => {
        console.error('Error al cargar proyectos:', err);
        this.error = 'No se pudieron cargar los proyectos.';
        this.cargando = false;
      }
    });
  }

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
    if (!this.proyectos.length) {
      return 0;
    }

    const total = this.proyectos.reduce(
      (suma, p) => suma + p.progreso, 0
    );

    return Math.round(total / this.proyectos.length);
  }

  get clientes(): string[] {
    return [...new Set(
      this.proyectos.map(p => p.cliente_nombre)
    )].sort();
  }

  get proyectosFiltrados(): Proyecto[] {
    const texto = this.busqueda.trim().toLowerCase();

    return this.proyectos.filter(p => {
      const coincideBusqueda =
        !texto ||
        p.nombre.toLowerCase().includes(texto) ||
        p.descripcion.toLowerCase().includes(texto);

      const coincideCliente =
        !this.filtroCliente ||
        p.cliente_nombre === this.filtroCliente;

      const coincideEstado =
        !this.filtroEstado ||
        p.estado_actual === this.filtroEstado;

      const coincidePrioridad =
        !this.filtroPrioridad ||
        p.prioridad === this.filtroPrioridad;

      return coincideBusqueda &&
        coincideCliente &&
        coincideEstado &&
        coincidePrioridad;
    });
  }

  limpiarFiltros(): void {
    this.busqueda = '';
    this.filtroCliente = '';
    this.filtroEstado = '';
    this.filtroPrioridad = '';
  }
}
