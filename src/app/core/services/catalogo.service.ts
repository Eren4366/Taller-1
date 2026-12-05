import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_URL } from '../config/api.config';
import { RespuestaApi } from '../models/respuesta-api';

export interface Area {
  coda: number;
  nombre: string;
  estado: number;
}

export interface Editorial {
  code: number;
  nombre: string;
  estado: number;
}

export interface TipoTexto {
  codtipo: number;
  nombre: string;
  estado: number;
  sw: number;
}

export interface Autor {
  coda: number;
  nombre: string;
  ap: string;
  am: string;
  genero: string;
  estado: number;
}

export interface AreaDatos {
  nombre: string;
  estado?: number;
}

export interface EditorialDatos {
  nombre: string;
  estado?: number;
}

export interface TipoDatos {
  nombre: string;
  estado?: number;
  sw: number;
}

export interface AutorDatos {
  nombre: string;
  ap: string;
  am: string;
  genero: string;
  estado?: number;
}

/**
 * Catalogos del sistema: B-6 Areas, B-7 Editoriales,
 * B-8 Tipos y B-9 Autores.
 */
@Injectable({ providedIn: 'root' })
export class CatalogoService {

  private url = `${API_URL}`;

  constructor(private http: HttpClient) {}

  // B-6 Areas
  listarAreas(): Observable<Area[]> {
    return this.http.get<Area[]>(`${this.url}/areas`);
  }

  crearArea(datos: AreaDatos): Observable<RespuestaApi<Area>> {
    return this.http.post<RespuestaApi<Area>>(`${this.url}/areas`, datos);
  }

  actualizarArea(coda: number, datos: AreaDatos): Observable<RespuestaApi<Area>> {
    return this.http.put<RespuestaApi<Area>>(`${this.url}/areas/${coda}`, datos);
  }

  darDeBajaArea(coda: number): Observable<RespuestaApi<Area>> {
    return this.http.put<RespuestaApi<Area>>(`${this.url}/areas/${coda}/baja`, {});
  }

  habilitarArea(coda: number): Observable<RespuestaApi<Area>> {
    return this.http.put<RespuestaApi<Area>>(`${this.url}/areas/${coda}/alta`, {});
  }

  // B-7 Editoriales
  listarEditoriales(): Observable<Editorial[]> {
    return this.http.get<Editorial[]>(`${this.url}/editoriales`);
  }

  crearEditorial(datos: EditorialDatos): Observable<RespuestaApi<Editorial>> {
    return this.http.post<RespuestaApi<Editorial>>(`${this.url}/editoriales`, datos);
  }

  actualizarEditorial(code: number, datos: EditorialDatos): Observable<RespuestaApi<Editorial>> {
    return this.http.put<RespuestaApi<Editorial>>(
      `${this.url}/editoriales/${code}`,
      datos
    );
  }

  darDeBajaEditorial(code: number): Observable<RespuestaApi<Editorial>> {
    return this.http.put<RespuestaApi<Editorial>>(
      `${this.url}/editoriales/${code}/baja`,
      {}
    );
  }

  habilitarEditorial(code: number): Observable<RespuestaApi<Editorial>> {
    return this.http.put<RespuestaApi<Editorial>>(
      `${this.url}/editoriales/${code}/alta`,
      {}
    );
  }

  // B-8 Tipos
  listarTipos(): Observable<TipoTexto[]> {
    return this.http.get<TipoTexto[]>(`${this.url}/tipos`);
  }

  crearTipo(datos: TipoDatos): Observable<RespuestaApi<TipoTexto>> {
    return this.http.post<RespuestaApi<TipoTexto>>(`${this.url}/tipos`, datos);
  }

  actualizarTipo(codtipo: number, datos: TipoDatos): Observable<RespuestaApi<TipoTexto>> {
    return this.http.put<RespuestaApi<TipoTexto>>(
      `${this.url}/tipos/${codtipo}`,
      datos
    );
  }

  darDeBajaTipo(codtipo: number): Observable<RespuestaApi<TipoTexto>> {
    return this.http.put<RespuestaApi<TipoTexto>>(
      `${this.url}/tipos/${codtipo}/baja`,
      {}
    );
  }

  habilitarTipo(codtipo: number): Observable<RespuestaApi<TipoTexto>> {
    return this.http.put<RespuestaApi<TipoTexto>>(
      `${this.url}/tipos/${codtipo}/alta`,
      {}
    );
  }

  // B-9 Autores
  listarAutores(): Observable<Autor[]> {
    return this.http.get<Autor[]>(`${this.url}/autores`);
  }

  crearAutor(datos: AutorDatos): Observable<RespuestaApi<Autor>> {
    return this.http.post<RespuestaApi<Autor>>(`${this.url}/autores`, datos);
  }

  actualizarAutor(coda: number, datos: AutorDatos): Observable<RespuestaApi<Autor>> {
    return this.http.put<RespuestaApi<Autor>>(`${this.url}/autores/${coda}`, datos);
  }

  darDeBajaAutor(coda: number): Observable<RespuestaApi<Autor>> {
    return this.http.put<RespuestaApi<Autor>>(`${this.url}/autores/${coda}/baja`, {});
  }

  habilitarAutor(coda: number): Observable<RespuestaApi<Autor>> {
    return this.http.put<RespuestaApi<Autor>>(`${this.url}/autores/${coda}/alta`, {});
  }
}
