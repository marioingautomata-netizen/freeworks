import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Comentario } from '../models/comentario.model';

@Injectable({
  providedIn: 'root'
})
export class ComentariosService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://127.0.0.1:8000/api/comentarios/';

  obtenerPorProyecto(proyectoId: number): Observable<Comentario[]> {
    const params = new HttpParams()
      .set('proyecto', proyectoId.toString());

    return this.http.get<Comentario[]>(
      this.apiUrl,
      { params }
    );
  }

  agregarComentario(
    datos: Pick<Comentario, 'proyecto' | 'autor' | 'mensaje'>
  ): Observable<Comentario> {
    return this.http.post<Comentario>(
      this.apiUrl,
      datos
    );
  }
}
