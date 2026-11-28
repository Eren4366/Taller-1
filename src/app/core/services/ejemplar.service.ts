import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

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

  private url = 'http://localhost:8043/ejemplares';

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

  crear(codt: number, perResp?: string): Observable<Ejemplar> {
    return this.http.post<Ejemplar>(this.url, { codt, perResp });
  }

  renumerar(codinv: number, nuevo: number): Observable<Ejemplar> {
    return this.http.put<Ejemplar>(
      `${this.url}/${codinv}`,
      { codinv: nuevo }
    );
  }

  darDeBaja(codinv: number): Observable<Ejemplar> {
    return this.http.put<Ejemplar>(
      `${this.url}/${codinv}/baja`,
      {}
    );
  }

  habilitar(codinv: number): Observable<Ejemplar> {
    return this.http.put<Ejemplar>(
      `${this.url}/${codinv}/alta`,
      {}
    );
  }
}
