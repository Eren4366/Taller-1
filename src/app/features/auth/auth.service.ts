import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface AuthResponse{
    login: string;
    nombreCompleto: string;
    foto: string | null;
    codper:number;
    token: string;
    roles?: string[];
}
@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private url = 'http://localhost:8043/auth';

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
  ){
    const datos = new FormData();
    datos.append('foto',archivo);

    return this.http.post(
        'http://localhost:8043/personas/'
        +codper
        +'/foto',
        datos,
        {
            responseType: 'text'
        }
    );
  }

}