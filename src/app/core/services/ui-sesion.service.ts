import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

/**
 * Permite abrir la ventana de autenticación (B-3.1) desde
 * cualquier pantalla, por ejemplo la página de inicio.
 */
@Injectable({ providedIn: 'root' })
export class UiSesionService {

  readonly solicitarLogin = new Subject<void>();

  abrirLogin(): void {
    this.solicitarLogin.next();
  }
}
