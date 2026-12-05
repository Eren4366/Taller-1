import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { tap } from 'rxjs/operators';

import { API_URL } from '../config/api.config';
import { RespuestaApi } from '../models/respuesta-api';

export interface DevolucionListado {
  codd: number;
  fecha: string;
  estado: number;
  login: string;
  codp: number;
  persona: string;
  cantidad: number;
}

export interface DetalleDevolucion {
  codinv: number;
  titulo: string;
  autores: string;
}

export interface DevolucionDetalle {
  codd: number;
  fecha: string;
  estado: number;
  login: string;
  codp: number;
  persona: string;
  ejemplares: DetalleDevolucion[];
}

export interface DevolucionDatos {
  codp: number;
  login: string;
  ejemplares: number[];
}

export interface FiltrosDevolucion {
  estado?: number | null;
  fini?: string | null;
  ffin?: string | null;
  nombre?: string | null;
}

/**
 * B-13 Devoluciones y B-14 Anulacion de devoluciones.
 */
@Injectable({ providedIn: 'root' })
export class DevolucionService {

  private url = `${API_URL}/devoluciones`;

  private devolucionActualizada = new Subject<void>();

  devolucionActualizada$ = this.devolucionActualizada.asObservable();

  constructor(private http: HttpClient) {}

  listar(
    filtros: FiltrosDevolucion = {}
  ): Observable<DevolucionListado[]> {
    let params = new HttpParams();

    if (filtros.estado !== null && filtros.estado !== undefined) {
      params = params.set('estado', filtros.estado);
    }
    if (filtros.fini) {
      params = params.set('fini', filtros.fini);
    }
    if (filtros.ffin) {
      params = params.set('ffin', filtros.ffin);
    }
    if (filtros.nombre) {
      params = params.set('nombre', filtros.nombre);
    }

    return this.http.get<DevolucionListado[]>(this.url, { params });
  }

  detalle(codd: number): Observable<DevolucionDetalle> {
    return this.http.get<DevolucionDetalle>(`${this.url}/${codd}`);
  }

  registrar(datos: DevolucionDatos): Observable<RespuestaApi<DevolucionDetalle>> {
  return this.http.post<RespuestaApi<DevolucionDetalle>>(
    this.url,
    datos
  ).pipe(
    tap(() => {
      this.devolucionActualizada.next();
    })
  );
}

  anular(codd: number): Observable<RespuestaApi<DevolucionDetalle>> {
  return this.http.delete<RespuestaApi<DevolucionDetalle>>(
    `${this.url}/${codd}`
  ).pipe(
    tap(() => {
      this.devolucionActualizada.next();
    })
  );
}
}
