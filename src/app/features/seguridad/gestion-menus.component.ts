import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Menu, SeguridadService } from '../../core/services/seguridad.service';
import { IconComponent } from '../../shared/icon/icon.component';

/**
 * B-16 Gestion de Menus.
 */
@Component({
  selector: 'app-gestion-menus',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './gestion-menus.component.html',
  styleUrls: ['../catalogos/catalogo.css']
})
export class GestionMenusComponent implements OnInit {

  menus: Menu[] = [];
  menusFiltrados: Menu[] = [];

  cargando = true;
  guardando = false;

  filtro = '';

  registrosPorPagina = 10;
  paginaActual = 1;

  mostrarFormulario = false;
  modoEdicion = false;
  menuEditando: number | null = null;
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
    this.cargarMenus();
  }

  cargarMenus(): void {
    this.cargando = true;

    this.seguridadService.listarMenus().subscribe({
      next: (datos) => {
        this.menus = datos;
        this.aplicarFiltro();
        this.cargando = false;
      },
      error: (error) => {
        this.cargando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudieron cargar los menus.')
        );
      }
    });
  }

  aplicarFiltro(): void {
    const texto = this.filtro.trim().toLowerCase();

    this.menusFiltrados = texto === ''
      ? this.menus
      : this.menus.filter(
        menu => menu.nombre.toLowerCase().includes(texto)
      );

    this.paginaActual = 1;
  }

  get menusPaginados(): Menu[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;
    return this.menusFiltrados.slice(inicio, inicio + this.registrosPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(this.menusFiltrados.length / this.registrosPorPagina)
    );
  }

  get primerRegistro(): number {
    if (this.menusFiltrados.length === 0) {
      return 0;
    }
    return (this.paginaActual - 1) * this.registrosPorPagina + 1;
  }

  get ultimoRegistro(): number {
    return Math.min(
      this.paginaActual * this.registrosPorPagina,
      this.menusFiltrados.length
    );
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  abrirFormulario(): void {
    this.modoEdicion = false;
    this.menuEditando = null;
    this.nombreFormulario = '';
    this.mostrarFormulario = true;
  }

  editarMenu(menu: Menu): void {
    this.modoEdicion = true;
    this.menuEditando = menu.codm;
    this.nombreFormulario = menu.nombre;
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
        'El nombre del menu es obligatorio.'
      );
      return;
    }

    this.abrirConfirmacion(
      this.modoEdicion ? 'Confirmar modificacion' : 'Confirmar registro',
      this.modoEdicion
        ? 'Desea guardar los cambios del menu?'
        : 'Desea registrar el nuevo menu?',
      () => this.ejecutarGuardar()
    );
  }

  private ejecutarGuardar(): void {
    this.guardando = true;

    const nombre = this.nombreFormulario.trim();

    const peticion = this.modoEdicion && this.menuEditando !== null
      ? this.seguridadService.actualizarMenu(
        this.menuEditando,
        nombre,
        this.estadoDeMenu(this.menuEditando)
      )
      : this.seguridadService.crearMenu(nombre);

    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarFormulario = false;
        this.cargarMenus();
        this.mostrarMensajeModal(
          'Operacion exitosa',
          this.modoEdicion
            ? 'El menu se modifico correctamente.'
            : 'El menu se registro correctamente.'
        );
      },
      error: (error) => {
        this.guardando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo guardar el menu.')
        );
      }
    });
  }

  private estadoDeMenu(codm: number): number {
    return this.menus.find(menu => menu.codm === codm)?.estado ?? 1;
  }

  solicitarBaja(menu: Menu): void {
    this.abrirConfirmacion(
      'Eliminar menu',
      `Desea dar de baja el menu "${menu.nombre}"?`,
      () => this.seguridadService.darDeBajaMenu(menu.codm).subscribe({
        next: () => {
          this.cargarMenus();
          this.mostrarMensajeModal(
            'Menu dado de baja',
            'El menu fue dado de baja correctamente.'
          );
        },
        error: (error) => this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo dar de baja el menu.')
        )
      })
    );
  }

  solicitarAlta(menu: Menu): void {
    this.abrirConfirmacion(
      'Habilitar menu',
      `Desea habilitar nuevamente el menu "${menu.nombre}"?`,
      () => this.seguridadService.habilitarMenu(menu.codm).subscribe({
        next: () => {
          this.cargarMenus();
          this.mostrarMensajeModal(
            'Menu habilitado',
            'El menu fue habilitado correctamente.'
          );
        },
        error: (error) => this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo habilitar el menu.')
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
