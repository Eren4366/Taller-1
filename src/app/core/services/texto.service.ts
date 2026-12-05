import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_URL } from '../config/api.config';
import { RespuestaApi } from '../models/respuesta-api';

export interface AutorSimple {
  coda: number;
  nombre: string;
  ap: string | null;
  am: string | null;
  nombreCompleto: string;
}

export interface TipoDocumento {
  codtipo: number;
  nombre: string;
  sw: number;
  docum: string | null;
}

export interface TextoListado {
  codt: number;
  titulo: string;
  isbn: string | null;
  edicion: number | null;
  fechapub: string | null;
  area: string;
  editorial: string;
  estado: number;
  autores: string;
  tipos: string;
  digital: boolean;
}

export interface TextoDetalle {
  codt: number;
  titulo: string;
  resumen: string | null;
  isbn: string | null;
  edicion: number | null;
  fechapub: string | null;
  coda: number;
  area: string;
  code: number;
  editorial: string;
  estado: number;
  autores: AutorSimple[];
  tipos: TipoDocumento[];
}

export interface TextoDatos {
  titulo: string;
  resumen: string | null;
  isbn: string | null;
  edicion: number | null;
  fechapub: string | null;
  coda: number;
  code: number;
  estado?: number;
  autores: number[];
  tipos: number[];
}

export interface BusquedaDigital {
  codt: number;
  titulo: string;
  resumen: string | null;
  autores: string;
  area: string;
  editorial: string;
  tipos: string;
  documentos: TipoDocumento[];
}

export interface FiltrosTexto {
  titulo?: string;
  coda?: number | null;
  code?: number | null;
  codtipo?: number | null;
  estado?: number | null;
}

/**
 * B-10 Gestion de Textos y B-20 Busqueda digital.
 */
@Injectable({ providedIn: 'root' })
export class TextoService {

  private url = `${API_URL}`;

  constructor(private http: HttpClient) {}

  listar(filtros: FiltrosTexto = {}): Observable<TextoListado[]> {
    let params = new HttpParams();

    if (filtros.titulo) {
      params = params.set('titulo', filtros.titulo);
    }
    if (filtros.coda) {
      params = params.set('coda', filtros.coda);
    }
    if (filtros.code) {
      params = params.set('code', filtros.code);
    }
    if (filtros.codtipo) {
      params = params.set('codtipo', filtros.codtipo);
    }
    if (filtros.estado !== null && filtros.estado !== undefined) {
      params = params.set('estado', filtros.estado);
    }

    return this.http.get<TextoListado[]>(`${this.url}/textos`, { params });
  }

  detalle(codt: number): Observable<TextoDetalle> {
    return this.http.get<TextoDetalle>(`${this.url}/textos/${codt}`);
  }

  crear(datos: TextoDatos): Observable<RespuestaApi<TextoDetalle>> {
    return this.http.post<RespuestaApi<TextoDetalle>>(`${this.url}/textos`, datos);
  }

  actualizar(codt: number, datos: TextoDatos): Observable<RespuestaApi<TextoDetalle>> {
    return this.http.put<RespuestaApi<TextoDetalle>>(
      `${this.url}/textos/${codt}`,
      datos
    );
  }

  darDeBaja(codt: number): Observable<RespuestaApi<TextoDetalle>> {
    return this.http.put<RespuestaApi<TextoDetalle>>(
      `${this.url}/textos/${codt}/baja`,
      {}
    );
  }

  habilitar(codt: number): Observable<RespuestaApi<TextoDetalle>> {
    return this.http.put<RespuestaApi<TextoDetalle>>(
      `${this.url}/textos/${codt}/alta`,
      {}
    );
  }

  subirDocumento(
    codt: number,
    codtipo: number,
    archivo: File
  ): Observable<RespuestaApi<string>> {
    const datos = new FormData();
    datos.append('codtipo', String(codtipo));
    datos.append('archivo', archivo);

    return this.http.post<RespuestaApi<string>>(
      `${this.url}/textos/${codt}/documento`,
      datos
    );
  }

  buscarDigital(filtros: FiltrosTexto = {}): Observable<BusquedaDigital[]> {
    let params = new HttpParams();

    if (filtros.titulo) {
      params = params.set('titulo', filtros.titulo);
    }
    if (filtros.coda) {
      params = params.set('coda', filtros.coda);
    }
    if (filtros.code) {
      params = params.set('code', filtros.code);
    }
    if (filtros.codtipo) {
      params = params.set('codtipo', filtros.codtipo);
    }

    return this.http.get<BusquedaDigital[]>(
      `${this.url}/busqueda`,
      { params }
    );
  }

  detalleDigital(codt: number): Observable<BusquedaDigital> {
    return this.http.get<BusquedaDigital>(`${this.url}/busqueda/${codt}`);
  }

  /**
   * Descarga el documento digital con HttpClient para que el interceptor
   * agregue el encabezado que evita la pagina de advertencia de ngrok.
   */
  descargarDocumento(nombre: string): Observable<Blob> {
    return this.http.get(
      `${this.url}/documentos/${encodeURIComponent(nombre)}`,
      { responseType: 'blob' }
    );
  }
}
