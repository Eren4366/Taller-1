import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_URL } from '../config/api.config';
import { RespuestaApi } from '../models/respuesta-api';

export interface UsuarioAcceso {
  login: string;
  estado: number;
  codper: number;
}

/**
 * B-4.5 Asignar datos de acceso y B-4.6 Modificar datos de acceso.
 */
@Injectable({ providedIn: 'root' })
export class UsuarioService {

  private url = `${API_URL}/usuarios`;

  constructor(private http: HttpClient) {}

  obtenerPorPersona(codper: number): Observable<UsuarioAcceso> {
    return this.http.get<UsuarioAcceso>(`${this.url}/persona/${codper}`);
  }

  crear(datos: {
    login: string;
    password: string;
    codper: number;
  }): Observable<RespuestaApi<UsuarioAcceso>> {
    return this.http.post<RespuestaApi<UsuarioAcceso>>(this.url, datos);
  }

  modificarPassword(
    login: string,
    password: string
  ): Observable<RespuestaApi<UsuarioAcceso>> {
    return this.http.put<RespuestaApi<UsuarioAcceso>>(
      `${this.url}/${encodeURIComponent(login)}/password`,
      { password }
    );
  }
}
