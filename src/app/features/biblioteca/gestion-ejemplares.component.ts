import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../auth/auth.service';
import { Ejemplar, EjemplarService } from '../../core/services/ejemplar.service';
import { TextoListado, TextoService } from '../../core/services/texto.service';
import { IconComponent } from '../../shared/icon/icon.component';

/**
 * B-11 Gestion de Ejemplares (B-11.1 adicionar, B-11.2 modificar
 * numero de inventario, B-11.3 eliminar y B-11.4 habilitar).
 */
@Component({
  selector: 'app-gestion-ejemplares',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './gestion-ejemplares.component.html',
  styleUrls: ['../catalogos/catalogo.css'],
  styles: [`
    .barra-superior {
      display: flex;
      flex-wrap: wrap;
      align-items: end;
      gap: 16px;
      margin-bottom: 18px;
    }

    .barra-superior .campo-filtro {
      flex: 0 1 320px;
    }

    .resumen-texto {
      display: flex;
      flex-wrap: wrap;
      gap: 18px;
      margin-bottom: 16px;
      padding: 12px 16px;
      background: #f8fafc;
      border: 1px solid #e5e9ee;
      border-radius: 8px;
      color: #475467;
      font-size: 14px;
    }

    .resumen-texto strong {
      color: #243447;
    }

    .nota {
      margin: 0 0 16px;
      color: #687585;
      font-size: 14px;
    }
  `]
})
export class GestionEjemplaresComponent implements OnInit {

  textos: TextoListado[] = [];
  ejemplares: Ejemplar[] = [];

  textoSeleccionado: number | null = null;
  estadoFiltro: number | null = null;

  cargando = false;
  guardando = false;

  registrosPorPagina = 10;
  paginaActual = 1;

  mostrarFormulario = false;
  nuevoPerResp = '';

  ejemplarRenumerar: Ejemplar | null = null;
  nuevoCodinv: number | null = null;

  mostrarConfirmacion = false;
  tituloConfirmacion = '';
  textoConfirmacion = '';
  private accionConfirmada: (() => void) | null = null;

  mostrarMensaje = false;
  tituloMensaje = '';
  textoMensaje = '';

  constructor(
    private ejemplarService: EjemplarService,
    private textoService: TextoService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.cargarTextos();
  }

  cargarTextos(): void {
    this.textoService.listar({}).subscribe({
      next: (datos) => {
        this.textos = datos;

        if (this.textoSeleccionado == null && datos.length > 0) {
          this.textoSeleccionado = datos[0].codt;
        }

        this.cargarEjemplares();
      },
      error: (error) => this.mostrarMensajeModal(
        'Error',
        this.mensajeDeError(error, 'No se pudieron cargar los textos.')
      )
    });
  }

  cambiarTexto(): void {
    this.paginaActual = 1;
    this.cargarEjemplares();
  }

  cargarEjemplares(): void {
    if (this.textoSeleccionado == null) {
      this.ejemplares = [];
      return;
    }

    this.cargando = true;

    this.ejemplarService.listar(
      this.textoSeleccionado,
      this.estadoFiltro === null ? undefined : this.estadoFiltro
    ).subscribe({
      next: (datos) => {
        this.ejemplares = datos;
        this.cargando = false;
      },
      error: (error) => {
        this.cargando = false;
        this.ejemplares = [];
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudieron cargar los ejemplares.')
        );
      }
    });
  }

  get textoActual(): TextoListado | null {
    return this.textos.find(
      texto => texto.codt === this.textoSeleccionado
    ) ?? null;
  }

  get ejemplaresPaginados(): Ejemplar[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;
    return this.ejemplares.slice(inicio, inicio + this.registrosPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(this.ejemplares.length / this.registrosPorPagina)
    );
  }

  get primerRegistro(): number {
    if (this.ejemplares.length === 0) {
      return 0;
    }
    return (this.paginaActual - 1) * this.registrosPorPagina + 1;
  }

  get ultimoRegistro(): number {
    return Math.min(
      this.paginaActual * this.registrosPorPagina,
      this.ejemplares.length
    );
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  abrirFormulario(): void {
    if (this.textoSeleccionado == null) {
      this.mostrarMensajeModal(
        'Texto requerido',
        'Seleccione un texto antes de agregar ejemplares.'
      );
      return;
    }

    this.nuevoPerResp = this.authService.obtenerUsuario()?.login ?? '';
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    if (!this.guardando) {
      this.mostrarFormulario = false;
    }
  }

  solicitarGuardar(): void {
    if (this.textoSeleccionado == null || this.guardando) {
      return;
    }

    this.abrirConfirmacion(
      'Confirmar registro',
      'Desea registrar el nuevo ejemplar?',
      () => this.ejecutarGuardar()
    );
  }

  private ejecutarGuardar(): void {
    if (this.textoSeleccionado == null) {
      return;
    }

    this.guardando = true;

    const perResp = this.nuevoPerResp.trim();

    this.ejemplarService.crear(
      this.textoSeleccionado,
      perResp === '' ? undefined : perResp
    ).subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarFormulario = false;
        this.paginaActual = 1;
        this.cargarEjemplares();
        this.mostrarMensajeModal(
          'Operacion exitosa',
          'El ejemplar se registro correctamente.'
        );
      },
      error: (error) => {
        this.guardando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo registrar el ejemplar.')
        );
      }
    });
  }

  abrirRenumerar(ejemplar: Ejemplar): void {
    this.ejemplarRenumerar = ejemplar;
    this.nuevoCodinv = ejemplar.codinv;
  }

  cerrarRenumerar(): void {
    if (!this.guardando) {
      this.ejemplarRenumerar = null;
      this.nuevoCodinv = null;
    }
  }

  solicitarRenumerar(): void {
    if (this.ejemplarRenumerar == null || this.guardando) {
      return;
    }

    if (this.nuevoCodinv == null || this.nuevoCodinv <= 0) {
      this.mostrarMensajeModal(
        'Dato invalido',
        'El nuevo numero de inventario debe ser mayor que cero.'
      );
      return;
    }

    this.abrirConfirmacion(
      'Confirmar modificacion',
      `Desea cambiar el inventario ${this.ejemplarRenumerar.codinv} `
        + `por ${this.nuevoCodinv}?`,
      () => this.ejecutarRenumerar()
    );
  }

  private ejecutarRenumerar(): void {
    if (this.ejemplarRenumerar == null || this.nuevoCodinv == null) {
      return;
    }

    this.guardando = true;

    this.ejemplarService.renumerar(
      this.ejemplarRenumerar.codinv,
      this.nuevoCodinv
    ).subscribe({
      next: () => {
        this.guardando = false;
        this.ejemplarRenumerar = null;
        this.nuevoCodinv = null;
        this.cargarEjemplares();
        this.mostrarMensajeModal(
          'Operacion exitosa',
          'El numero de inventario se modifico correctamente.'
        );
      },
      error: (error) => {
        this.guardando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(
            error,
            'No se pudo modificar el numero de inventario.'
          )
        );
      }
    });
  }

  solicitarBaja(ejemplar: Ejemplar): void {
    this.abrirConfirmacion(
      'Eliminar ejemplar',
      `Desea dar de baja el ejemplar ${ejemplar.codinv}?`,
      () => this.ejemplarService.darDeBaja(ejemplar.codinv).subscribe({
        next: () => {
          this.cargarEjemplares();
          this.mostrarMensajeModal(
            'Ejemplar dado de baja',
            'El ejemplar fue dado de baja correctamente.'
          );
        },
        error: (error) => this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo dar de baja el ejemplar.')
        )
      })
    );
  }

  solicitarAlta(ejemplar: Ejemplar): void {
    this.abrirConfirmacion(
      'Habilitar ejemplar',
      `Desea habilitar nuevamente el ejemplar ${ejemplar.codinv}?`,
      () => this.ejemplarService.habilitar(ejemplar.codinv).subscribe({
        next: () => {
          this.cargarEjemplares();
          this.mostrarMensajeModal(
            'Ejemplar habilitado',
            'El ejemplar fue habilitado correctamente.'
          );
        },
        error: (error) => this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo habilitar el ejemplar.')
        )
      })
    );
  }

  estadoTexto(estado: number): string {
    return estado === 1 ? 'Activo' : 'Baja';
  }

  disponibilidad(valor: string): string {
    if (valor === 'L') {
      return 'Libre';
    }
    if (valor === 'O') {
      return 'Ocupado';
    }
    return valor;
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
