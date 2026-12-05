import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Subject,Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

import { API_URL } from '../config/api.config';
import { RespuestaApi } from '../models/respuesta-api';

export interface PrestamoListado {
  codp: number;
  fecha: string;
  fini: string;
  ffin: string;
  tipopres: number;
  estado: number;
  ci: number;
  login: string;
  persona: string;
  registradoPor: string;
  cantidad: number;
  devuelto: boolean;
}

export interface DetallePrestamo {
  codinv: number;
  titulo: string;
  autores: string;
  estado: number;
  disponible: string;
}

export interface PrestamoDetalle {
  codp: number;
  fecha: string;
  fini: string;
  ffin: string;
  tipopres: number;
  estado: number;
  ci: number;
  login: string;
  persona: string;
  registradoPor: string;
  ejemplares: DetallePrestamo[];
}

export interface PrestamoDatos {
  fecha: string;
  fini: string;
  ffin: string;
  tipopres: number;
  ci: number;
  login: string;
  ejemplares: number[];
}

export interface FiltrosPrestamo {
  estado?: number | null;
  fini?: string | null;
  ffin?: string | null;
  nombre?: string | null;
  login?: string | null;
}

/**
 * B-12 Gestion de Prestamos.
 */

@Injectable({ providedIn: 'root' })
export class PrestamoService {

  private url = `${API_URL}/prestamos`;

  constructor(private http: HttpClient) {}

  listar(filtros: FiltrosPrestamo = {}): Observable<PrestamoListado[]> {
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
    if (filtros.login) {
      params = params.set('login', filtros.login);
    }

    return this.http.get<PrestamoListado[]>(this.url, { params });
  }

  detalle(codp: number): Observable<PrestamoDetalle> {
    return this.http.get<PrestamoDetalle>(`${this.url}/${codp}`);
  }

  crear(datos: PrestamoDatos): Observable<RespuestaApi<PrestamoDetalle>> {
  return this.http.post<RespuestaApi<PrestamoDetalle>>(this.url, datos).pipe(

    tap(() => {
      this.prestamoActualizado.next();
    })

  );
}

  darDeBaja(codp: number): Observable<RespuestaApi<PrestamoDetalle>> {
    return this.http.put<RespuestaApi<PrestamoDetalle>>(
      `${this.url}/${codp}/baja`,
      {}
    );
  }

  habilitar(codp: number): Observable<RespuestaApi<PrestamoDetalle>> {
    return this.http.put<RespuestaApi<PrestamoDetalle>>(
      `${this.url}/${codp}/alta`,
      {}
    );
  }

  prestamosDeUsuario(login: string): Observable<PrestamoDetalle[]> {
  return this.http.get<PrestamoDetalle[]>(
    `${this.url}/usuario/${login}`
  );
}

  private prestamoActualizado = new Subject<void>();

  prestamoActualizado$ = this.prestamoActualizado.asObservable();
}
