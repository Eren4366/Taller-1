import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { IconComponent } from '../../shared/icon/icon.component';
import { UiSesionService } from '../../core/services/ui-sesion.service';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [IconComponent],
  template: `
    <section class="bienvenida">
      <div class="tarjeta-bienvenida">
        <div class="icono-bienvenida">
          <app-icon name="books" [size]="46" [grosor]="1.5" />
        </div>

        <h1>Sistema de Control e Inventario Bibliotecario</h1>

        <p>
          Bienvenido al sistema de gestión de la biblioteca. Utilice el
          menú principal para acceder a las opciones habilitadas para su
          rol.
        </p>

        <p class="nota">
          @if (conectado) {
            Sesión iniciada. Puede continuar con la gestión de personas.
          } @else {
            Para visualizar los módulos de gestión debe conectarse con su
            nombre de usuario y contraseña.
          }
        </p>

        @if (conectado) {
          <button type="button" class="btn-conectarse" (click)="irPersonas()">
            <app-icon name="user" [size]="18" />
            Ir a Gestión de Personas
          </button>
        } @else {
          <button type="button" class="btn-conectarse" (click)="conectarse()">
            <app-icon name="login" [size]="18" />
            Conectarse
          </button>
        }
      </div>
    </section>
  `,
  styles: [`
    .bienvenida {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 55vh;
      padding: 20px;
    }

    .tarjeta-bienvenida {
      width: 100%;
      max-width: 560px;
      padding: 40px 32px;
      text-align: center;
      background: #ffffff;
      border: 1px solid #dce2e8;
      border-radius: 12px;
      box-shadow: 0 8px 24px rgba(22, 45, 70, 0.08);
    }

    .icono-bienvenida {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 84px;
      height: 84px;
      margin-bottom: 18px;
      border-radius: 50%;
      background: #e7f0fb;
      color: #2457a7;
    }

    h1 {
      margin: 0 0 14px;
      color: #243447;
      font-size: 24px;
      line-height: 1.3;
    }

    p {
      margin: 0 0 12px;
      color: #5b6776;
      line-height: 1.6;
      font-size: 15px;
    }

    .nota {
      font-size: 14px;
      color: #687585;
    }

    .btn-conectarse {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-top: 12px;
      padding: 11px 22px;
      border: none;
      border-radius: 6px;
      background: #2457a7;
      color: white;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
    }

    .btn-conectarse:hover {
      background: #194581;
    }
  `]
})
export class InicioComponent {

  conectado: boolean;

  constructor(
    private uiSesion: UiSesionService,
    private authService: AuthService,
    private router: Router
  ) {
    this.conectado = this.authService.estaConectado();
  }

  conectarse(): void {
    this.uiSesion.abrirLogin();
  }

  irPersonas(): void {
    this.router.navigate(['/personas']);
  }
}
