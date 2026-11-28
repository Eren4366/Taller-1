import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  DevolucionDetalle,
  DevolucionListado,
  DevolucionService
} from '../../core/services/devolucion.service';
import { IconComponent } from '../../shared/icon/icon.component';

/**
 * B-14 Anulacion de Devoluciones.
 */
@Component({
  selector: 'app-anulacion-devoluciones',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './anulacion-devoluciones.component.html',
  styleUrls: ['../catalogos/catalogo.css']
})
export class AnulacionDevolucionesComponent implements OnInit {

  devoluciones: DevolucionListado[] = [];

  cargando = true;
  guardando = false;

  estadoFiltro: number | null = null;
  finiFiltro = '';
  ffinFiltro = '';
  nombreFiltro = '';

  registrosPorPagina = 10;
  paginaActual = 1;

  detalle: DevolucionDetalle | null = null;

  mostrarConfirmacion = false;
  tituloConfirmacion = '';
  textoConfirmacion = '';
  private accionConfirmada: (() => void) | null = null;

  mostrarMensaje = false;
  tituloMensaje = '';
  textoMensaje = '';

  constructor(private devolucionService: DevolucionService) {}

  ngOnInit(): void {
    this.cargarDevoluciones();
  }

  cargarDevoluciones(): void {
    this.cargando = true;

    this.devolucionService.listar({
      estado: this.estadoFiltro,
      fini: this.finiFiltro || null,
      ffin: this.ffinFiltro || null,
      nombre: this.nombreFiltro || null
    }).subscribe({
      next: (datos) => {
        this.devoluciones = datos;
        this.cargando = false;
      },
      error: (error) => {
        this.cargando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(
            error,
            'No se pudieron cargar las devoluciones.'
          )
        );
      }
    });
  }

  get devolucionesPaginadas(): DevolucionListado[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;
    return this.devoluciones.slice(inicio, inicio + this.registrosPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(this.devoluciones.length / this.registrosPorPagina)
    );
  }

  get primerRegistro(): number {
    if (this.devoluciones.length === 0) {
      return 0;
    }
    return (this.paginaActual - 1) * this.registrosPorPagina + 1;
  }

  get ultimoRegistro(): number {
    return Math.min(
      this.paginaActual * this.registrosPorPagina,
      this.devoluciones.length
    );
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  aplicarFiltros(): void {
    this.paginaActual = 1;
    this.cargarDevoluciones();
  }

  limpiarFiltros(): void {
    this.estadoFiltro = null;
    this.finiFiltro = '';
    this.ffinFiltro = '';
    this.nombreFiltro = '';
    this.paginaActual = 1;
    this.cargarDevoluciones();
  }

  verDetalle(devolucion: DevolucionListado): void {
    this.devolucionService.detalle(devolucion.codd).subscribe({
      next: (datos) => this.detalle = datos,
      error: (error) => this.mostrarMensajeModal(
        'Error',
        this.mensajeDeError(error, 'No se pudo cargar el detalle.')
      )
    });
  }

  cerrarDetalle(): void {
    this.detalle = null;
  }

  solicitarAnular(devolucion: DevolucionListado): void {
    this.abrirConfirmacion(
      'Anular devolucion',
      `Desea anular la devolucion ${devolucion.codd}? `
        + 'Los ejemplares volveran a quedar pendientes por devolver.',
      () => this.ejecutarAnular(devolucion.codd)
    );
  }

  anularDesdeDetalle(): void {
    if (this.detalle == null) {
      return;
    }

    this.solicitarAnular({
      codd: this.detalle.codd,
      fecha: this.detalle.fecha,
      estado: this.detalle.estado,
      login: this.detalle.login,
      codp: this.detalle.codp,
      persona: this.detalle.persona,
      cantidad: this.detalle.ejemplares.length
    });
  }

  private ejecutarAnular(codd: number): void {
    this.guardando = true;

    this.devolucionService.anular(codd).subscribe({
      next: () => {
        this.guardando = false;
        this.detalle = null;
        this.cargarDevoluciones();
        this.mostrarMensajeModal(
          'Devolucion anulada',
          'La devolucion fue anulada correctamente.'
        );
      },
      error: (error) => {
        this.guardando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo anular la devolucion.')
        );
      }
    });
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
