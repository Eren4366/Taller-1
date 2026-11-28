import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  TipoTexto,
  CatalogoService
} from '../../core/services/catalogo.service';
import { IconComponent } from '../../shared/icon/icon.component';

interface TipoFormulario {
  nombre: string;
  sw: boolean;
}

/**
 * B-8 Gestion de Tipos de texto. Incluye las pantallas
 * B-8-1 (adicionar) y B-8-2 (modificar).
 */
@Component({
  selector: 'app-gestion-tipos',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './gestion-tipos.component.html',
  styleUrl: './catalogo.css'
})
export class GestionTiposComponent implements OnInit {

  tipos: TipoTexto[] = [];
  cargando = true;
  guardando = false;

  // B-8 [1] y [2] filtros
  busqueda = '';
  busquedaAplicada = '';
  estadoSeleccionado = 'Todos';

  // B-8 [3] paginador de 10 elementos
  registrosPorPagina = 10;
  paginaActual = 1;

  // B-8-1 / B-8-2 formulario
  mostrarFormulario = false;
  modoEdicion = false;
  tipoEditando: number | null = null;
  formulario: TipoFormulario = { nombre: '', sw: false };

  // B-5 confirmacion
  mostrarConfirmacion = false;
  tituloConfirmacion = '';
  textoConfirmacion = '';
  private accionConfirmada: (() => void) | null = null;

  // Mensajes
  mostrarMensaje = false;
  tituloMensaje = '';
  textoMensaje = '';

  constructor(private catalogoService: CatalogoService) {}

  ngOnInit(): void {
    this.cargarTipos();
  }

  cargarTipos(): void {
    this.cargando = true;

    this.catalogoService.listarTipos().subscribe({
      next: (respuesta) => {
        this.tipos = respuesta;
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al cargar tipos:', error);
        this.cargando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(
            error,
            'No se pudo obtener la lista de tipos.'
          )
        );
      }
    });
  }

  // B-8 [8] Adicionar nuevo tipo
  abrirFormulario(): void {
    this.modoEdicion = false;
    this.tipoEditando = null;
    this.formulario = { nombre: '', sw: false };
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    if (this.guardando) {
      return;
    }

    this.mostrarFormulario = false;
  }

  // B-8-2 Modificar tipo
  editarTipo(tipo: TipoTexto): void {
    this.modoEdicion = true;
    this.tipoEditando = tipo.codtipo;
    this.formulario = {
      nombre: tipo.nombre,
      sw: tipo.sw === 1
    };
    this.mostrarFormulario = true;
  }

  solicitarGuardar(): void {
    if (this.guardando) {
      return;
    }

    const nombre = this.formulario.nombre.trim();

    if (nombre === '') {
      this.mostrarMensajeModal(
        'Datos incompletos',
        'El nombre del tipo es obligatorio.'
      );
      return;
    }

    if (nombre.length > 40) {
      this.mostrarMensajeModal(
        'Nombre demasiado largo',
        'El nombre del tipo debe tener como maximo 40 caracteres.'
      );
      return;
    }

    this.abrirConfirmacion(
      this.modoEdicion ? 'Confirmar modificacion' : 'Confirmar registro',
      this.modoEdicion
        ? 'Desea guardar los cambios realizados en el tipo?'
        : 'Desea registrar el nuevo tipo en el sistema?',
      () => this.ejecutarGuardar(nombre)
    );
  }

  private ejecutarGuardar(nombre: string): void {
    if (this.guardando) {
      return;
    }

    const sw = this.formulario.sw ? 1 : 0;
    const editando = this.modoEdicion && this.tipoEditando !== null;

    const peticion = editando
      ? this.catalogoService.actualizarTipo(
          this.tipoEditando!,
          { nombre, sw }
        )
      : this.catalogoService.crearTipo({ nombre, sw });

    this.guardando = true;

    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarFormulario = false;

        this.mostrarMensajeModal(
          'Operacion exitosa',
          editando
            ? 'El tipo se modifico correctamente.'
            : 'El tipo se registro correctamente.'
        );

        this.reiniciarPaginacion();
        this.cargarTipos();
      },
      error: (error) => {
        this.guardando = false;
        console.error('Error al guardar el tipo:', error);

        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo guardar el tipo.')
        );
      }
    });
  }

  // B-8 Eliminar (baja logica)
  solicitarBaja(tipo: TipoTexto): void {
    this.abrirConfirmacion(
      'Eliminar tipo',
      `Esta seguro de dar de baja el tipo "${tipo.nombre}"? `
        + 'El tipo podra habilitarse nuevamente.',
      () => this.ejecutarBaja(tipo)
    );
  }

  private ejecutarBaja(tipo: TipoTexto): void {
    this.catalogoService.darDeBajaTipo(tipo.codtipo).subscribe({
      next: () => {
        this.mostrarMensajeModal(
          'Tipo dado de baja',
          `El tipo "${tipo.nombre}" fue dado de baja correctamente.`
        );
        this.cargarTipos();
      },
      error: (error) => {
        console.error('Error al dar de baja el tipo:', error);
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo dar de baja el tipo.')
        );
      }
    });
  }

  // B-8 Habilitar tipo
  solicitarAlta(tipo: TipoTexto): void {
    this.abrirConfirmacion(
      'Habilitar tipo',
      `Desea habilitar nuevamente el tipo "${tipo.nombre}"?`,
      () => this.ejecutarAlta(tipo)
    );
  }

  private ejecutarAlta(tipo: TipoTexto): void {
    this.catalogoService.habilitarTipo(tipo.codtipo).subscribe({
      next: () => {
        this.mostrarMensajeModal(
          'Tipo habilitado',
          `El tipo "${tipo.nombre}" fue habilitado correctamente.`
        );
        this.cargarTipos();
      },
      error: (error) => {
        console.error('Error al habilitar el tipo:', error);
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo habilitar el tipo.')
        );
      }
    });
  }

  // Listado filtrado
  get tiposFiltrados(): TipoTexto[] {
    const texto = this.busquedaAplicada.trim().toLowerCase();

    return this.tipos.filter(tipo => {
      const coincideNombre =
        texto === '' || tipo.nombre.toLowerCase().includes(texto);

      const coincideEstado =
        this.estadoSeleccionado === 'Todos' ||
        (this.estadoSeleccionado === 'Activos' && tipo.estado === 1) ||
        (this.estadoSeleccionado === 'Bajas' && tipo.estado !== 1);

      return coincideNombre && coincideEstado;
    });
  }

  get tiposPaginados(): TipoTexto[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;

    return this.tiposFiltrados.slice(
      inicio,
      inicio + this.registrosPorPagina
    );
  }

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(this.tiposFiltrados.length / this.registrosPorPagina)
    );
  }

  get primerRegistro(): number {
    if (this.tiposFiltrados.length === 0) {
      return 0;
    }

    return (this.paginaActual - 1) * this.registrosPorPagina + 1;
  }

  get ultimoRegistro(): number {
    return Math.min(
      this.paginaActual * this.registrosPorPagina,
      this.tiposFiltrados.length
    );
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  reiniciarPaginacion(): void {
    this.paginaActual = 1;
  }

  // B-8 [1] el filtro se ejecuta con Enter
  aplicarBusqueda(): void {
    this.busquedaAplicada = this.busqueda;
    this.reiniciarPaginacion();
  }

  limpiarBusqueda(): void {
    this.busqueda = '';
    this.busquedaAplicada = '';
    this.reiniciarPaginacion();
  }

  limpiarFiltros(): void {
    this.busqueda = '';
    this.busquedaAplicada = '';
    this.estadoSeleccionado = 'Todos';
    this.reiniciarPaginacion();
  }

  obtenerEstado(estado: number): string {
    return estado === 1 ? 'Activo' : 'Baja';
  }

  // B-8 SW de la tabla TIPOS
  tieneDocumento(tipo: TipoTexto): string {
    return tipo.sw === 1 ? 'Sí' : 'No';
  }

  // B-5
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
