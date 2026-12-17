import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Proyecto } from './models/proyecto.model';
import { ProyectosService } from './services/proyectos.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  private readonly proyectosService = inject(ProyectosService);

  proyectos: Proyecto[] = [];
  cargando = true;
  error = '';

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
        this.error = 'No se pudieron cargar los proyectos desde Django.';
        this.cargando = false;
      }
    });
  }
}
