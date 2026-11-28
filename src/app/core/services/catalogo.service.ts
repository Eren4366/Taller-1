import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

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

  private url = 'http://localhost:8043';

  constructor(private http: HttpClient) {}

  // B-6 Areas
  listarAreas(): Observable<Area[]> {
    return this.http.get<Area[]>(`${this.url}/areas`);
  }

  crearArea(datos: AreaDatos): Observable<Area> {
    return this.http.post<Area>(`${this.url}/areas`, datos);
  }

  actualizarArea(coda: number, datos: AreaDatos): Observable<Area> {
    return this.http.put<Area>(`${this.url}/areas/${coda}`, datos);
  }

  darDeBajaArea(coda: number): Observable<Area> {
    return this.http.put<Area>(`${this.url}/areas/${coda}/baja`, {});
  }

  habilitarArea(coda: number): Observable<Area> {
    return this.http.put<Area>(`${this.url}/areas/${coda}/alta`, {});
  }

  // B-7 Editoriales
  listarEditoriales(): Observable<Editorial[]> {
    return this.http.get<Editorial[]>(`${this.url}/editoriales`);
  }

  crearEditorial(datos: EditorialDatos): Observable<Editorial> {
    return this.http.post<Editorial>(`${this.url}/editoriales`, datos);
  }

  actualizarEditorial(code: number, datos: EditorialDatos): Observable<Editorial> {
    return this.http.put<Editorial>(
      `${this.url}/editoriales/${code}`,
      datos
    );
  }

  darDeBajaEditorial(code: number): Observable<Editorial> {
    return this.http.put<Editorial>(
      `${this.url}/editoriales/${code}/baja`,
      {}
    );
  }

  habilitarEditorial(code: number): Observable<Editorial> {
    return this.http.put<Editorial>(
      `${this.url}/editoriales/${code}/alta`,
      {}
    );
  }

  // B-8 Tipos
  listarTipos(): Observable<TipoTexto[]> {
    return this.http.get<TipoTexto[]>(`${this.url}/tipos`);
  }

  crearTipo(datos: TipoDatos): Observable<TipoTexto> {
    return this.http.post<TipoTexto>(`${this.url}/tipos`, datos);
  }

  actualizarTipo(codtipo: number, datos: TipoDatos): Observable<TipoTexto> {
    return this.http.put<TipoTexto>(
      `${this.url}/tipos/${codtipo}`,
      datos
    );
  }

  darDeBajaTipo(codtipo: number): Observable<TipoTexto> {
    return this.http.put<TipoTexto>(
      `${this.url}/tipos/${codtipo}/baja`,
      {}
    );
  }

  habilitarTipo(codtipo: number): Observable<TipoTexto> {
    return this.http.put<TipoTexto>(
      `${this.url}/tipos/${codtipo}/alta`,
      {}
    );
  }

  // B-9 Autores
  listarAutores(): Observable<Autor[]> {
    return this.http.get<Autor[]>(`${this.url}/autores`);
  }

  crearAutor(datos: AutorDatos): Observable<Autor> {
    return this.http.post<Autor>(`${this.url}/autores`, datos);
  }

  actualizarAutor(coda: number, datos: AutorDatos): Observable<Autor> {
    return this.http.put<Autor>(`${this.url}/autores/${coda}`, datos);
  }

  darDeBajaAutor(coda: number): Observable<Autor> {
    return this.http.put<Autor>(`${this.url}/autores/${coda}/baja`, {});
  }

  habilitarAutor(coda: number): Observable<Autor> {
    return this.http.put<Autor>(`${this.url}/autores/${coda}/alta`, {});
  }
}
