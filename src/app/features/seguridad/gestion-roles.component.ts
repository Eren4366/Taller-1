import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Rol, SeguridadService } from '../../core/services/seguridad.service';
import { IconComponent } from '../../shared/icon/icon.component';

/**
 * B-15 Gestion de Roles.
 */
@Component({
  selector: 'app-gestion-roles',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './gestion-roles.component.html',
  styleUrls: ['../catalogos/catalogo.css']
})
export class GestionRolesComponent implements OnInit {

  roles: Rol[] = [];
  rolesFiltrados: Rol[] = [];

  cargando = true;
  guardando = false;

  filtro = '';

  registrosPorPagina = 10;
  paginaActual = 1;

  mostrarFormulario = false;
  modoEdicion = false;
  rolEditando: number | null = null;
  nombreFormulario = '';

  mostrarConfirmacion = false;
  tituloConfirmacion = '';
  textoConfirmacion = '';
  private accionConfirmada: (() => void) | null = null;

  mostrarMensaje = false;
  tituloMensaje = '';
  textoMensaje = '';

  constructor(private seguridadService: SeguridadService) {}

  ngOnInit(): void {
    this.cargarRoles();
  }

  cargarRoles(): void {
    this.cargando = true;

    this.seguridadService.listarRoles().subscribe({
      next: (datos) => {
        this.roles = datos;
        this.aplicarFiltro();
        this.cargando = false;
      },
      error: (error) => {
        this.cargando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudieron cargar los roles.')
        );
      }
    });
  }

  aplicarFiltro(): void {
    const texto = this.filtro.trim().toLowerCase();

    this.rolesFiltrados = texto === ''
      ? this.roles
      : this.roles.filter(
        rol => rol.nombre.toLowerCase().includes(texto)
      );

    this.paginaActual = 1;
  }

  get rolesPaginados(): Rol[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;
    return this.rolesFiltrados.slice(inicio, inicio + this.registrosPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(this.rolesFiltrados.length / this.registrosPorPagina)
    );
  }

  get primerRegistro(): number {
    if (this.rolesFiltrados.length === 0) {
      return 0;
    }
    return (this.paginaActual - 1) * this.registrosPorPagina + 1;
  }

  get ultimoRegistro(): number {
    return Math.min(
      this.paginaActual * this.registrosPorPagina,
      this.rolesFiltrados.length
    );
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  abrirFormulario(): void {
    this.modoEdicion = false;
    this.rolEditando = null;
    this.nombreFormulario = '';
    this.mostrarFormulario = true;
  }

  editarRol(rol: Rol): void {
    this.modoEdicion = true;
    this.rolEditando = rol.codr;
    this.nombreFormulario = rol.nombre;
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    if (!this.guardando) {
      this.mostrarFormulario = false;
    }
  }

  solicitarGuardar(): void {
    if (this.guardando) {
      return;
    }

    if (this.nombreFormulario.trim() === '') {
      this.mostrarMensajeModal(
        'Datos incompletos',
        'El nombre del rol es obligatorio.'
      );
      return;
    }

    this.abrirConfirmacion(
      this.modoEdicion ? 'Confirmar modificacion' : 'Confirmar registro',
      this.modoEdicion
        ? 'Desea guardar los cambios del rol?'
        : 'Desea registrar el nuevo rol?',
      () => this.ejecutarGuardar()
    );
  }

  private ejecutarGuardar(): void {
    this.guardando = true;

    const nombre = this.nombreFormulario.trim();

    const peticion = this.modoEdicion && this.rolEditando !== null
      ? this.seguridadService.actualizarRol(
        this.rolEditando,
        nombre,
        this.estadoDeRol(this.rolEditando)
      )
      : this.seguridadService.crearRol(nombre);

    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarFormulario = false;
        this.cargarRoles();
        this.mostrarMensajeModal(
          'Operacion exitosa',
          this.modoEdicion
            ? 'El rol se modifico correctamente.'
            : 'El rol se registro correctamente.'
        );
      },
      error: (error) => {
        this.guardando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo guardar el rol.')
        );
      }
    });
  }

  private estadoDeRol(codr: number): number {
    return this.roles.find(rol => rol.codr === codr)?.estado ?? 1;
  }

  solicitarBaja(rol: Rol): void {
    this.abrirConfirmacion(
      'Eliminar rol',
      `Desea dar de baja el rol "${rol.nombre}"?`,
      () => this.seguridadService.darDeBajaRol(rol.codr).subscribe({
        next: () => {
          this.cargarRoles();
          this.mostrarMensajeModal(
            'Rol dado de baja',
            'El rol fue dado de baja correctamente.'
          );
        },
        error: (error) => this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo dar de baja el rol.')
        )
      })
    );
  }

  solicitarAlta(rol: Rol): void {
    this.abrirConfirmacion(
      'Habilitar rol',
      `Desea habilitar nuevamente el rol "${rol.nombre}"?`,
      () => this.seguridadService.habilitarRol(rol.codr).subscribe({
        next: () => {
          this.cargarRoles();
          this.mostrarMensajeModal(
            'Rol habilitado',
            'El rol fue habilitado correctamente.'
          );
        },
        error: (error) => this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo habilitar el rol.')
        )
      })
    );
  }

  estadoTexto(estado: number): string {
    return estado === 1 ? 'Activo' : 'Baja';
  }

  private abrirConfirmacion(
    titulo: string,
    texto: string,
    accion: () => void
  ): void {
    this.tituloConfirmacion = titulo;
    this.textoConfirmacion = texto;
    this.accionConfirmada = accion;
    this.mostrarConfirmacion = true;
  }

  confirmar(): void {
    const accion = this.accionConfirmada;
    this.mostrarConfirmacion = false;
    this.accionConfirmada = null;

    if (accion != null) {
      accion();
    }
  }

  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.accionConfirmada = null;
  }

  mostrarMensajeModal(titulo: string, mensaje: string): void {
    this.tituloMensaje = titulo;
    this.textoMensaje = mensaje;
    this.mostrarMensaje = true;
  }

  cerrarMensajeModal(): void {
    this.mostrarMensaje = false;
  }

  private mensajeDeError(error: any, porDefecto: string): string {
    if (typeof error?.error === 'string' && error.error.trim() !== '') {
      return error.error;
    }
    return porDefecto;
  }
}
