
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Persona {
  codper: number;
  nombre: string;
  ap: string;
  am: string;
  genero: string;
  estado: number;
  tipoper: string;
  foto: string | null;
  ci: number | null;
  tieneUsuario: boolean;
  login: string | null;
}

export interface PersonaRegistro {
  nombre: string;
  ap: string;
  am: string;
  genero: string;
  estado: number;
  tipoper: string;
  ci: number;
  telefonos: string[];
}

export interface PersonaDetalle extends Persona {
  ci: number | null;
  telefonos: string[];
}

@Injectable({
  providedIn: 'root'
})
export class PersonaService {

  private url = 'http://localhost:8043/personas';

  constructor(private http: HttpClient) {}

  listarPersonas(): Observable<Persona[]> {
    return this.http.get<Persona[]>(this.url);
  }

  crearPersona(datos: PersonaRegistro): Observable<Persona> {
    return this.http.post<Persona>(this.url, datos);
  }

  obtenerPersonaCompleta(codper: number): Observable<PersonaDetalle> {
    return this.http.get<PersonaDetalle>(
      `${this.url}/${codper}/completa`
    );
  }

  actualizarPersona(
    codper: number,
    datos: PersonaRegistro
  ): Observable<Persona> {
    return this.http.put<Persona>(
      `${this.url}/${codper}`,
      datos
    );
  }

  // B-4.3 Eliminación lógica
  darDeBaja(codper: number): Observable<Persona> {
    return this.http.put<Persona>(
      `${this.url}/${codper}/baja`,
      {}
    );
  }

  // B-4.4 Habilitar persona dada de baja
  habilitar(codper: number): Observable<Persona> {
    return this.http.put<Persona>(
      `${this.url}/${codper}/alta`,
      {}
    );
  }

  // Foto de la persona (B-4.1 y B-3.2)
  subirFoto(codper: number, archivo: File): Observable<string> {
    const datos = new FormData();
    datos.append('foto', archivo);

    return this.http.post(
      `${this.url}/${codper}/foto`,
      datos,
      { responseType: 'text' }
    );
  }
}
