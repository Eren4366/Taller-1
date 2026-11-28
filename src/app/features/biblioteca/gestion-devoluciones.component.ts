import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { AuthService } from '../auth/auth.service';
import {
  DevolucionService
} from '../../core/services/devolucion.service';
import {
  DetallePrestamo,
  PrestamoDetalle,
  PrestamoListado,
  PrestamoService
} from '../../core/services/prestamo.service';
import { IconComponent } from '../../shared/icon/icon.component';

/**
 * B-13 Gestion de Devoluciones.
 */
@Component({
  selector: 'app-gestion-devoluciones',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './gestion-devoluciones.component.html',
  styleUrls: ['../catalogos/catalogo.css'],
  styles: [`
    .fila-doble {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
    }

    .pendientes {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 12px;
    }

    .fila-pendiente {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border: 1px solid #e5e9ee;
      border-radius: 6px;
      background: #fbfcfd;
    }

    .fila-pendiente input {
      width: 18px;
      height: 18px;
    }

    .fila-pendiente .datos {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .fila-pendiente small {
      color: #687585;
    }

    @media (max-width: 620px) {
      .fila-doble {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class GestionDevolucionesComponent implements OnInit {

  prestamos: PrestamoListado[] = [];

  cargando = true;
  guardando = false;

  vista: 'Prestados' | 'Devueltos' = 'Prestados';
  finiFiltro = '';
  ffinFiltro = '';
  nombreFiltro = '';
  codinvFiltro: number | null = null;

  registrosPorPagina = 15;
  paginaActual = 1;

  detalle: PrestamoDetalle | null = null;
  seleccionados: number[] = [];
  loginDevolucion = '';

  mostrarConfirmacion = false;
  tituloConfirmacion = '';
  textoConfirmacion = '';
  private accionConfirmada: (() => void) | null = null;

  mostrarMensaje = false;
  tituloMensaje = '';
  textoMensaje = '';

  constructor(
    private prestamoService: PrestamoService,
    private devolucionService: DevolucionService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.cargarPrestamos();
  }

  cargarPrestamos(): void {
    this.cargando = true;

    this.prestamoService.listar({
      estado: 1,
      fini: this.finiFiltro || null,
      ffin: this.ffinFiltro || null,
      nombre: this.nombreFiltro || null
    }).subscribe({
      next: (datos) => {
        const filtrados = datos.filter(prestamo =>
          this.vista === 'Devueltos' ? prestamo.devuelto : !prestamo.devuelto
        );

        if (this.codinvFiltro == null) {
          this.prestamos = filtrados;
          this.cargando = false;
          return;
        }

        this.filtrarPorInventario(filtrados);
      },
      error: (error) => {
        this.cargando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudieron cargar los prestamos.')
        );
      }
    });
  }

  private filtrarPorInventario(prestamos: PrestamoListado[]): void {
    const codinv = this.codinvFiltro;

    if (codinv == null || prestamos.length === 0) {
      this.prestamos = [];
      this.cargando = false;
      return;
    }

    const peticiones = prestamos.map(prestamo =>
      this.prestamoService.detalle(prestamo.codp)
    );

    forkJoin(peticiones).subscribe({
      next: (detalles) => {
        const codigos = new Set(
          detalles
            .filter(detalle =>
              detalle.ejemplares.some(ejemplar => ejemplar.codinv === codinv)
            )
            .map(detalle => detalle.codp)
        );

        this.prestamos = prestamos.filter(
          prestamo => codigos.has(prestamo.codp)
        );
        this.cargando = false;
      },
      error: () => {
        this.prestamos = [];
        this.cargando = false;
      }
    });
  }

  get prestamosPaginados(): PrestamoListado[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;
    return this.prestamos.slice(inicio, inicio + this.registrosPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(this.prestamos.length / this.registrosPorPagina)
    );
  }

  get primerRegistro(): number {
    if (this.prestamos.length === 0) {
      return 0;
    }
    return (this.paginaActual - 1) * this.registrosPorPagina + 1;
  }

  get ultimoRegistro(): number {
    return Math.min(
      this.paginaActual * this.registrosPorPagina,
      this.prestamos.length
    );
  }

  get ejemplaresPendientes(): DetallePrestamo[] {
    if (this.detalle == null) {
      return [];
    }

    return this.detalle.ejemplares.filter(
      ejemplar => ejemplar.estado === 1
    );
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  cambiarVista(): void {
    this.paginaActual = 1;
    this.cargarPrestamos();
  }

  aplicarFiltros(): void {
    this.paginaActual = 1;
    this.cargarPrestamos();
  }

  limpiarFiltros(): void {
    this.vista = 'Prestados';
    this.finiFiltro = '';
    this.ffinFiltro = '';
    this.nombreFiltro = '';
    this.codinvFiltro = null;
    this.paginaActual = 1;
    this.cargarPrestamos();
  }

  abrirDetalle(prestamo: PrestamoListado): void {
    this.prestamoService.detalle(prestamo.codp).subscribe({
      next: (datos) => {
        this.detalle = datos;
        this.seleccionados = [];
        this.loginDevolucion =
          this.authService.obtenerUsuario()?.login ?? '';
      },
      error: (error) => this.mostrarMensajeModal(
        'Error',
        this.mensajeDeError(error, 'No se pudo cargar el detalle.')
      )
    });
  }

  cerrarDetalle(): void {
    if (!this.guardando) {
      this.detalle = null;
      this.seleccionados = [];
    }
  }

  estaSeleccionado(codinv: number): boolean {
    return this.seleccionados.includes(codinv);
  }

  alternarEjemplar(codinv: number): void {
    if (this.estaSeleccionado(codinv)) {
      this.seleccionados = this.seleccionados
        .filter(codigo => codigo !== codinv);
    } else {
      this.seleccionados = [...this.seleccionados, codinv];
    }
  }

  seleccionarTodos(): void {
    this.seleccionados = this.ejemplaresPendientes.map(e => e.codinv);
  }

  solicitarDevolucion(): void {
    if (this.detalle == null || this.guardando) {
      return;
    }

    if (this.loginDevolucion.trim() === '') {
      this.mostrarMensajeModal(
        'Datos incompletos',
        'Debe indicar el usuario que registra la devolucion.'
      );
      return;
    }

    if (this.seleccionados.length === 0) {
      this.mostrarMensajeModal(
        'Datos incompletos',
        'Seleccione al menos un ejemplar a devolver.'
      );
      return;
    }

    this.abrirConfirmacion(
      'Confirmar devolucion',
      `Desea registrar la devolucion de `
        + `${this.seleccionados.length} ejemplar(es)?`,
      () => this.ejecutarDevolucion()
    );
  }

  private ejecutarDevolucion(): void {
    if (this.detalle == null) {
      return;
    }

    this.guardando = true;

    this.devolucionService.registrar({
      codp: this.detalle.codp,
      login: this.loginDevolucion.trim(),
      ejemplares: this.seleccionados
    }).subscribe({
      next: () => {
        this.guardando = false;
        this.detalle = null;
        this.seleccionados = [];
        this.paginaActual = 1;
        this.cargarPrestamos();
        this.mostrarMensajeModal(
          'Operacion exitosa',
          'La devolucion se registro correctamente.'
        );
      },
      error: (error) => {
        this.guardando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo registrar la devolucion.')
        );
      }
    });
  }

  tipoPrestamo(tipo: number): string {
    return tipo === 2 ? 'Sala' : 'Domicilio';
  }

  estadoEjemplar(estado: number): string {
    return estado === 1 ? 'Pendiente' : 'Devuelto';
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
