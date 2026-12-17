import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Proyecto } from '../models/proyecto.model';

@Injectable({
  providedIn: 'root'
})
export class ProyectosService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://127.0.0.1:8000/api/proyectos/';

  obtenerProyectos(): Observable<Proyecto[]> {
    return this.http.get<Proyecto[]>(this.apiUrl);
  }

  obtenerProyecto(id: number): Observable<Proyecto> {
    return this.http.get<Proyecto>(
      `${this.apiUrl}${id}/`
    );
  }

actualizarProgreso(
  proyectoId: number,
  progresoManual: number | null
): Observable<Proyecto> {
  return this.http.patch<Proyecto>(
    `${this.apiUrl}${proyectoId}/`,
    { progreso_manual: progresoManual }
  );
}

}
