import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_URL } from '../config/api.config';
import { RespuestaApi } from '../models/respuesta-api';

export interface Ejemplar {
  codinv: number;
  disponible: string;
  estado: number;
  codt: number;
  perResp: string | null;
  perAnula: string | null;
}

/**
 * B-11 Gestion de Ejemplares.
 */
@Injectable({ providedIn: 'root' })
export class EjemplarService {

  private url = `${API_URL}/ejemplares`;

  constructor(private http: HttpClient) {}

  listar(codt: number, estado?: number): Observable<Ejemplar[]> {
    const query = estado === undefined
      ? `?codt=${codt}`
      : `?codt=${codt}&estado=${estado}`;

    return this.http.get<Ejemplar[]>(`${this.url}${query}`);
  }

  disponibles(codt: number): Observable<Ejemplar[]> {
    return this.http.get<Ejemplar[]>(
      `${this.url}/disponibles?codt=${codt}`
    );
  }

  crear(codt: number, perResp?: string): Observable<RespuestaApi<Ejemplar>> {
    return this.http.post<RespuestaApi<Ejemplar>>(this.url, { codt, perResp });
  }

  renumerar(codinv: number, nuevo: number): Observable<RespuestaApi<Ejemplar>> {
    return this.http.put<RespuestaApi<Ejemplar>>(
      `${this.url}/${codinv}`,
      { codinv: nuevo }
    );
  }

  darDeBaja(codinv: number): Observable<RespuestaApi<Ejemplar>> {
    return this.http.put<RespuestaApi<Ejemplar>>(
      `${this.url}/${codinv}/baja`,
      {}
    );
  }

  habilitar(codinv: number): Observable<RespuestaApi<Ejemplar>> {
    return this.http.put<RespuestaApi<Ejemplar>>(
      `${this.url}/${codinv}/alta`,
      {}
    );
  }
}
