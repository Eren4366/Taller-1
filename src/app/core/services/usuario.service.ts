import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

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

  private url = 'http://localhost:8043/usuarios';

  constructor(private http: HttpClient) {}

  obtenerPorPersona(codper: number): Observable<UsuarioAcceso> {
    return this.http.get<UsuarioAcceso>(`${this.url}/persona/${codper}`);
  }

  crear(datos: {
    login: string;
    password: string;
    codper: number;
  }): Observable<UsuarioAcceso> {
    return this.http.post<UsuarioAcceso>(this.url, datos);
  }

  modificarPassword(
    login: string,
    password: string
  ): Observable<UsuarioAcceso> {
    return this.http.put<UsuarioAcceso>(
      `${this.url}/${encodeURIComponent(login)}/password`,
      { password }
    );
  }
}
