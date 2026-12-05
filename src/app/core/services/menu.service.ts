import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_URL } from '../config/api.config';

export interface Rol {
  codr: number;
  nombre: string;
  estado: number;
}

export interface MenuOpcion {
  codp: number;
  nombre: string;
  enlace: string;
}

export interface MenuGrupo {
  codr: number;
  codm: number;
  nombre: string;
  opciones: MenuOpcion[];
}

/**
 * Roles (B-1) y cajas de menú (B-2) del usuario conectado.
 */
@Injectable({ providedIn: 'root' })
export class MenuService {

  private url = `${API_URL}`;

  constructor(private http: HttpClient) {}

  rolesDeUsuario(login: string): Observable<Rol[]> {
    return this.http.get<Rol[]>(
      `${this.url}/roles/usuario/${encodeURIComponent(login)}`
    );
  }

  menusDeUsuario(login: string): Observable<MenuGrupo[]> {
    return this.http.get<MenuGrupo[]>(
      `${this.url}/menus/usuario/${encodeURIComponent(login)}`
    );
  }
}
