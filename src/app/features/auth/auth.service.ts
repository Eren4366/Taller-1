import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_URL } from '../../core/config/api.config';
import { RespuestaApi } from '../../core/models/respuesta-api';

export interface AuthResponse{
    login: string;
    nombreCompleto: string;
    foto: string | null;
    codper:number;
    token: string;
    roles?: string[];
    titulo?: string;
    mensaje?: string;
}
@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private url = `${API_URL}/auth`;

  constructor(private http: HttpClient) {
  }

  login(login: string, password: string) {

    const datos = {
      login: login,
      password: password
    };
    return this.http.post<AuthResponse>(
      this.url + '/login',
      datos
    );
    
  }
  guardarUsuario(usuario: AuthResponse){
    sessionStorage.setItem(
        'usuario',
        JSON.stringify(usuario)
    );
  }
  obtenerUsuario():AuthResponse | null{
    const usuario = sessionStorage.getItem('usuario');

    if(usuario !=null){
        return JSON.parse(usuario);
    }
    return null;
  }

  estaConectado(): boolean{
    return this.obtenerUsuario() !=null;
  }

  cerrarSesion(){
    sessionStorage.removeItem('usuario');
  }

  cambiarFoto(
    codper: number,
    archivo: File
  ): Observable<RespuestaApi<string>> {
    const datos = new FormData();
    datos.append('foto',archivo);

    return this.http.post<RespuestaApi<string>>(
        `${API_URL}/personas/`
        +codper
        +'/foto',
        datos
    );
  }

}