import { Component, OnDestroy } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

import { AuthService } from '../../features/auth/auth.service';
import { SistemaService } from '../../core/services/sistema.service';
import { MenuService, MenuGrupo, MenuOpcion, Rol } from '../../core/services/menu.service';
import { UiSesionService } from '../../core/services/ui-sesion.service';
import { IconComponent } from '../../shared/icon/icon.component';
import { PrestamoService,PrestamoDetalle } from '../../core/services/prestamo.service'; 
import { DevolucionService } from '../../core/services/devolucion.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, FormsModule, IconComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css'
})
export class MainLayoutComponent implements OnDestroy {

  private baseFotos = 'http://localhost:8043/fotos/';

  usuarioConectado: string = 'Invitado';
  conectado: boolean = false;
  mostrarUsuario: boolean = false;

  fotoUsuario: string = 'fotos/usuario-default.png';

  mostrarLogin: boolean = false;
  usuarioLogin: string = '';
  passwordLogin: string = '';

  // B-3.2 Modificar la foto del usuario
  mostrarModalFoto: boolean = false;
  fotoSeleccionada: File | null = null;
  fotoPrevia: string = 'fotos/usuario-default.png';

  menuAbierto: boolean = false;

  mostrarMensaje = false;
  tituloMensaje = '';
  textoMensaje = '';

  librosPrestados: number = 0;

  fechaActual: string = '';

  // B-1: roles activos del usuario conectado
  roles: Rol[] = [];
  rolSeleccionado: number | null = null;

  // B-2: cajas de menú del rol seleccionado
  gruposMenu: MenuGrupo[] = [];

  private suscripcionLogin: Subscription;
  private suscripcionPrestamos: Subscription;
  private suscripcionDevoluciones: Subscription;


  constructor(
    private authService: AuthService,
    private sistemaService: SistemaService,
    private menuService: MenuService,
    private uiSesion: UiSesionService,
    private prestamoService: PrestamoService,
    private devolucionService: DevolucionService,
    private router: Router
    
  )
   {
    this.cargarFecha();
    this.cargarUsuario();
    this.cargarRolesYMenus();

    this.suscripcionLogin = this.uiSesion.solicitarLogin.subscribe(() => {
      this.abrirLogin();
    });
    this.suscripcionPrestamos =
    this.prestamoService.prestamoActualizado$.subscribe(() => {
      this.cargarLibrosPrestados();
    });
    this.suscripcionDevoluciones =
    this.devolucionService.devolucionActualizada$.subscribe(() => {
      this.cargarLibrosPrestados();
    });
  }

  ngOnDestroy(): void {
  this.suscripcionLogin.unsubscribe();
  this.suscripcionPrestamos.unsubscribe();
  this.suscripcionDevoluciones.unsubscribe();
}

  toggleMenu(): void {
    this.menuAbierto = !this.menuAbierto;
  }

  mostrarMensajeModal(titulo: string, mensaje: string): void {
    this.tituloMensaje = titulo;
    this.textoMensaje = mensaje;
    this.mostrarMensaje = true;
  }

  cerrarMensajeModal(): void {
    this.mostrarMensaje = false;
  }

  // Fecha literal que entrega el servidor
  cargarFecha(): void {
    this.sistemaService.obtenerFecha().subscribe({
      next: (respuesta) => {
        this.fechaActual = respuesta.fecha;
      },
      error: (error) => {
        console.error('Error al obtener la fecha: ', error);
        this.fechaActual = '';
      }
    });
  }

  cargarUsuario(): void {
    const usuario = this.authService.obtenerUsuario();

    if (usuario != null) {
      this.usuarioConectado = usuario.nombreCompleto;
      this.conectado = true;
      this.fotoUsuario = this.urlFoto(usuario.foto);
    } else {
      this.usuarioConectado = 'Invitado';
      this.conectado = false;
      this.fotoUsuario = 'fotos/usuario-default.png';
    }
    this.cargarLibrosPrestados();
  }

  private urlFoto(foto: string | null): string {
    if (foto != null && foto !== '') {
      return this.baseFotos + foto;
    }

    return 'fotos/usuario-default.png';
  }

  usarFotoPorDefecto(event: Event): void {
    const imagen = event.target as HTMLImageElement;
    imagen.onerror = null;
    imagen.src = 'fotos/usuario-default.png';
  }

  // Carga los roles y menús que le corresponden al usuario (B-1 y B-2)
  cargarRolesYMenus(): void {
    const usuario = this.authService.obtenerUsuario();

    this.gruposMenu = [];
    this.roles = [];
    this.rolSeleccionado = null;

    if (usuario == null) {
      return;
    }

    this.menuService.rolesDeUsuario(usuario.login).subscribe({
      next: (roles) => {
        this.roles = roles.length > 0 ? roles : this.rolesRespaldo();
        this.rolSeleccionado = this.roles[0].codr;
        this.cargarMenus();
      },
      error: (error) => {
        console.error('Error al obtener los roles: ', error);
        this.roles = this.rolesRespaldo();
        this.rolSeleccionado = this.roles[0].codr;
        this.cargarMenus();
      }
    });
  }

  cargarMenus(): void {
    const usuario = this.authService.obtenerUsuario();

    if (usuario == null) {
      this.gruposMenu = [];
      return;
    }

    this.menuService.menusDeUsuario(usuario.login).subscribe({
      next: (menus) => {
        this.gruposMenu = menus.length > 0 ? menus : this.menusRespaldo();
      },
      error: (error) => {
        console.error('Error al obtener los menús: ', error);
        this.gruposMenu = this.menusRespaldo();
      }
    });
  }

  // Cajas de menú del rol seleccionado
  obtenerMenus(): MenuGrupo[] {
    return this.gruposMenu.filter(
      grupo => grupo.codr === this.rolSeleccionado
    );
  }

  seleccionarOpcion(opcion: MenuOpcion): void {
    this.menuAbierto = false;

    if (opcion.enlace != null && opcion.enlace.startsWith('/')) {
      this.router.navigateByUrl(opcion.enlace);
      return;
    }

    this.mostrarMensajeModal(
      'Módulo pendiente',
      `La opción "${opcion.nombre}" todavía no está implementada.`
    );
  }

  abrirUsuario(): void {
    this.mostrarUsuario = !this.mostrarUsuario;
  }

  cerrarModalUsuario(): void {
    this.mostrarUsuario = false;
  }

  abrirLogin(): void {
    if (this.conectado) {
      this.cargarUsuario();
      return;
    }

    this.mostrarUsuario = false;
    this.mostrarLogin = true;
  }

  accionConexion(): void {
    if (this.conectado) {
      this.authService.cerrarSesion();

      this.usuarioConectado = 'Invitado';
      this.conectado = false;
      this.fotoUsuario = 'fotos/usuario-default.png';
      this.mostrarUsuario = false;

      this.roles = [];
      this.rolSeleccionado = null;

      this.librosPrestados = 0;

      this.gruposMenu = [];

      this.router.navigate(['/']);
    } else {
      this.abrirLogin();
    }
  }

  seleccionarFoto(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files == null || input.files.length === 0) {
      return;
    }

    const archivo = input.files[0];

    if (!archivo.type.startsWith('image/')) {
      this.mostrarMensajeModal(
        'Archivo inválido',
        'Debe seleccionar una imagen.'
      );
      return;
    }

    this.fotoSeleccionada = archivo;

    const lector = new FileReader();
    lector.onload = () => {
      this.fotoPrevia = String(lector.result);
    };
    lector.readAsDataURL(archivo);
  }

  // B-3.2 Abrir la ventana para modificar la foto
  abrirModalFoto(): void {
    if (!this.conectado) {
      this.mostrarMensajeModal(
        'Acceso requerido',
        'Debe iniciar sesión para cambiar la foto.'
      );
      return;
    }

    this.fotoSeleccionada = null;
    this.fotoPrevia = this.fotoUsuario;
    this.mostrarModalFoto = true;
  }

  cerrarModalFoto(): void {
    this.mostrarModalFoto = false;
    this.fotoSeleccionada = null;
  }

  modificarFoto(): void {
    const usuario = this.authService.obtenerUsuario();

    if (usuario == null || this.fotoSeleccionada == null) {
      this.mostrarMensajeModal(
        'Imagen requerida',
        'Debe seleccionar la imagen que desea guardar.'
      );
      return;
    }

    this.authService
      .cambiarFoto(usuario.codper, this.fotoSeleccionada)
      .subscribe({
        next: (nombreFoto) => {
          usuario.foto = nombreFoto;
          this.authService.guardarUsuario(usuario);
          this.fotoUsuario = this.baseFotos + nombreFoto;

          this.mostrarModalFoto = false;
          this.fotoSeleccionada = null;

          this.mostrarMensajeModal(
            'Foto actualizada',
            'La foto se actualizó correctamente.'
          );
        },
        error: (error) => {
          console.error(error);
          this.mostrarMensajeModal(
            'Error',
            'No se pudo cambiar la foto.'
          );
        }
      });
  }

  iniciarSesion(): void {
    if (this.usuarioLogin.trim() === '' || this.passwordLogin === '') {
      this.mostrarMensajeModal(
        'Datos incompletos',
        'Por favor complete todos los campos.'
      );
      return;
    }

    this.authService
      .login(this.usuarioLogin.trim(), this.passwordLogin)
      .subscribe({
        next: (respuesta) => {
          this.authService.guardarUsuario(respuesta);
          this.cargarLibrosPrestados();

          this.usuarioConectado = respuesta.nombreCompleto;
          this.conectado = true;
          this.fotoUsuario = this.urlFoto(respuesta.foto);

          this.mostrarLogin = false;
          this.usuarioLogin = '';
          this.passwordLogin = '';

          this.cargarRolesYMenus();
          // Todo usuario autenticado puede acceder al buscador
          // digital, por eso es la pantalla de inicio tras el login.
          this.router.navigate(['/busqueda']);

          this.mostrarMensajeModal(
            'Bienvenido',
            respuesta.nombreCompleto
          );
        },
        error: (error) => {
          console.error(error);

          const mensaje =
            typeof error?.error === 'string'
              ? error.error
              : 'Usuario o contraseña incorrectos.';

          this.mostrarMensajeModal('Error de conexión', mensaje);
        }
      });
  }

  cerrarLogin(): void {
    this.mostrarLogin = false;
    this.usuarioLogin = '';
    this.passwordLogin = '';
  }

  // Respaldo para que el sistema siga siendo utilizable si la
  // base de datos no tiene roles/menús configurados.
  private rolesRespaldo(): Rol[] {
    return [{ codr: 0, nombre: 'Sin rol asignado', estado: 1 }];
  }

  private menusRespaldo(): MenuGrupo[] {
    return [
      {
        codr: this.rolSeleccionado ?? 0,
        codm: 0,
        nombre: 'Administración',
        opciones: [
          { codp: 0, nombre: 'Personas', enlace: '/personas' }
        ]
      },
      {
        codr: this.rolSeleccionado ?? 0,
        codm: 0,
        nombre: 'Catálogos',
        opciones: [
          { codp: 0, nombre: 'Áreas', enlace: '/areas' },
          { codp: 0, nombre: 'Editoriales', enlace: '/editoriales' },
          { codp: 0, nombre: 'Tipos', enlace: '/tipos' },
          { codp: 0, nombre: 'Autores', enlace: '/autores' }
        ]
      }
    ];
  }
  cargarLibrosPrestados(): void {

  const usuario = this.authService.obtenerUsuario();

  if (usuario == null) {
    this.librosPrestados = 0;
    return;
  }

  this.prestamoService.prestamosDeUsuario(usuario.login).subscribe({

    next: (prestamos: PrestamoDetalle[]) => {

      this.librosPrestados = prestamos.reduce(
        (total, prestamo) => {

          const pendientes = prestamo.ejemplares.filter(
            ejemplar => ejemplar.estado === 1
          ).length;

          return total + pendientes;
        },
        0
      );

    },

    error: (error) => {
      console.error('Error al consultar libros prestados:', error);
      this.librosPrestados = 0;
    }

  });
}

}
