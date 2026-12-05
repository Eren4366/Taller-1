import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_URL } from '../config/api.config';
import { RespuestaApi } from '../models/respuesta-api';

export interface Rol {
  codr: number;
  nombre: string;
  estado: number;
}

export interface Menu {
  codm: number;
  nombre: string;
  estado: number;
}

export interface Proceso {
  codp: number;
  nombre: string;
  enlace: string;
  estado: number;
}

export interface RolMe {
  codr: number;
  codm: number;
}

export interface MePro {
  codm: number;
  codp: number;
}

export interface RolUsu {
  login: string;
  codr: number;
}

export interface Usuario {
  login: string;
  estado: number;
  codper: number;
}

/**
 * B-15 Roles, B-16 Menus y B-17 / B-18 / B-19 Asignaciones.
 */
@Injectable({ providedIn: 'root' })
export class SeguridadService {

  private url = `${API_URL}`;

  constructor(private http: HttpClient) {}

  // B-15 Roles
  listarRoles(): Observable<Rol[]> {
    return this.http.get<Rol[]>(`${this.url}/roles`);
  }

  crearRol(nombre: string): Observable<RespuestaApi<Rol>> {
    return this.http.post<RespuestaApi<Rol>>(`${this.url}/roles`, { nombre, estado: 1 });
  }

  actualizarRol(codr: number, nombre: string, estado: number): Observable<RespuestaApi<Rol>> {
    return this.http.put<RespuestaApi<Rol>>(
      `${this.url}/roles/${codr}`,
      { nombre, estado }
    );
  }

  darDeBajaRol(codr: number): Observable<RespuestaApi<Rol>> {
    return this.http.put<RespuestaApi<Rol>>(`${this.url}/roles/${codr}/baja`, {});
  }

  habilitarRol(codr: number): Observable<RespuestaApi<Rol>> {
    return this.http.put<RespuestaApi<Rol>>(`${this.url}/roles/${codr}/alta`, {});
  }

  // B-16 Menus
  listarMenus(): Observable<Menu[]> {
    return this.http.get<Menu[]>(`${this.url}/menus`);
  }

  crearMenu(nombre: string): Observable<RespuestaApi<Menu>> {
    return this.http.post<RespuestaApi<Menu>>(`${this.url}/menus`, { nombre, estado: 1 });
  }

  actualizarMenu(codm: number, nombre: string, estado: number): Observable<RespuestaApi<Menu>> {
    return this.http.put<RespuestaApi<Menu>>(
      `${this.url}/menus/${codm}`,
      { nombre, estado }
    );
  }

  darDeBajaMenu(codm: number): Observable<RespuestaApi<Menu>> {
    return this.http.put<RespuestaApi<Menu>>(`${this.url}/menus/${codm}/baja`, {});
  }

  habilitarMenu(codm: number): Observable<RespuestaApi<Menu>> {
    return this.http.put<RespuestaApi<Menu>>(`${this.url}/menus/${codm}/alta`, {});
  }

  // Procesos (solo lectura para las asignaciones)
  listarProcesos(): Observable<Proceso[]> {
    return this.http.get<Proceso[]>(`${this.url}/procesos`);
  }

  // B-17 Asignar procesos a un menu
  listarMePro(): Observable<MePro[]> {
    return this.http.get<MePro[]>(`${this.url}/mepro`);
  }

  asignarProceso(codm: number, codp: number): Observable<RespuestaApi<MePro>> {
    return this.http.post<RespuestaApi<MePro>>(`${this.url}/mepro`, { codm, codp });
  }

  quitarProceso(codm: number, codp: number): Observable<RespuestaApi<void>> {
    return this.http.delete<RespuestaApi<void>>(
      `${this.url}/mepro/menu/${codm}/proceso/${codp}`
    );
  }

  // B-18 Asignar menus a un rol
  listarRolMe(): Observable<RolMe[]> {
    return this.http.get<RolMe[]>(`${this.url}/rolme`);
  }

  asignarMenu(codr: number, codm: number): Observable<RespuestaApi<RolMe>> {
    return this.http.post<RespuestaApi<RolMe>>(`${this.url}/rolme`, { codr, codm });
  }

  quitarMenu(codr: number, codm: number): Observable<RespuestaApi<void>> {
    return this.http.delete<RespuestaApi<void>>(
      `${this.url}/rolme/rol/${codr}/menu/${codm}`
    );
  }

  // B-19 Asignar roles a un usuario
  listarRolUsu(): Observable<RolUsu[]> {
    return this.http.get<RolUsu[]>(`${this.url}/rolusu`);
  }

  asignarRol(login: string, codr: number): Observable<RespuestaApi<RolUsu>> {
    return this.http.post<RespuestaApi<RolUsu>>(`${this.url}/rolusu`, { login, codr });
  }

  quitarRol(login: string, codr: number): Observable<RespuestaApi<void>> {
    return this.http.delete<RespuestaApi<void>>(`${this.url}/rolusu/${login}/${codr}`);
  }

  listarUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.url}/usuarios`);
  }
}
