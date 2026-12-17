import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Entregable } from '../models/entregable.model';

@Injectable({
  providedIn: 'root'
})
export class EntregablesService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://127.0.0.1:8000/api/entregables/';

  obtenerPorProyecto(proyectoId: number): Observable<Entregable[]> {
    const params = new HttpParams()
      .set('proyecto', proyectoId.toString());

    return this.http.get<Entregable[]>(
      this.apiUrl,
      { params }
    );
  }

  actualizarEntregable(
    id: number,
    cambios: Partial<Entregable>
  ): Observable<Entregable> {
    return this.http.patch<Entregable>(
      `${this.apiUrl}${id}/`,
      cambios
    );
  }

agregarEntregable(
  datos: Pick<
    Entregable,
    'proyecto' | 'nombre' | 'descripcion' |
    'fecha_entrega' | 'archivo_simulado'
  >
): Observable<Entregable> {
  return this.http.post<Entregable>(
    this.apiUrl,
    datos
  );
}

obtenerTodos(): Observable<Entregable[]> {
  return this.http.get<Entregable[]>(this.apiUrl);
}


}
