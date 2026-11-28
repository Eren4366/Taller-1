import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Area, CatalogoService } from '../../core/services/catalogo.service';
import { IconComponent } from '../../shared/icon/icon.component';

interface AreaFormulario {
  nombre: string;
}

/**
 * B-6 Gestion de Areas. Incluye las pantallas
 * B-6-1 (adicionar) y B-6-2 (modificar).
 */
@Component({
  selector: 'app-gestion-areas',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './gestion-areas.component.html',
  styleUrl: './catalogo.css'
})
export class GestionAreasComponent implements OnInit {

  areas: Area[] = [];
  cargando = true;
  guardando = false;

  // B-6 [1] y [2] filtros
  busqueda = '';
  busquedaAplicada = '';
  estadoSeleccionado = 'Todos';

  // B-6 [3] paginador de 10 elementos
  registrosPorPagina = 10;
  paginaActual = 1;

  // B-6-1 / B-6-2 formulario
  mostrarFormulario = false;
  modoEdicion = false;
  areaEditando: number | null = null;
  formulario: AreaFormulario = { nombre: '' };

  // B-5 ventana de confirmacion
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
    this.cargarAreas();
  }

  cargarAreas(): void {
    this.cargando = true;

    this.catalogoService.listarAreas().subscribe({
      next: (respuesta) => {
        this.areas = respuesta;
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al cargar areas:', error);
        this.cargando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(
            error,
            'No se pudo obtener la lista de areas.'
          )
        );
      }
    });
  }

  // B-6 [8] Adicionar nueva area
  abrirFormulario(): void {
    this.modoEdicion = false;
    this.areaEditando = null;
    this.formulario = { nombre: '' };
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    if (this.guardando) {
      return;
    }

    this.mostrarFormulario = false;
  }

  // B-6-2 Modificar area
  editarArea(area: Area): void {
    this.modoEdicion = true;
    this.areaEditando = area.coda;
    this.formulario = { nombre: area.nombre };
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
        'El nombre del area es obligatorio.'
      );
      return;
    }

    if (nombre.length > 40) {
      this.mostrarMensajeModal(
        'Nombre demasiado largo',
        'El nombre del area debe tener como maximo 40 caracteres.'
      );
      return;
    }

    this.abrirConfirmacion(
      this.modoEdicion ? 'Confirmar modificacion' : 'Confirmar registro',
      this.modoEdicion
        ? 'Desea guardar los cambios realizados en el area?'
        : 'Desea registrar la nueva area en el sistema?',
      () => this.ejecutarGuardar(nombre)
    );
  }

  private ejecutarGuardar(nombre: string): void {
    if (this.guardando) {
      return;
    }

    const editando = this.modoEdicion && this.areaEditando !== null;

    const peticion = editando
      ? this.catalogoService.actualizarArea(this.areaEditando!, { nombre })
      : this.catalogoService.crearArea({ nombre });

    this.guardando = true;

    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarFormulario = false;

        this.mostrarMensajeModal(
          'Operacion exitosa',
          editando
            ? 'El area se modifico correctamente.'
            : 'El area se registro correctamente.'
        );

        this.reiniciarPaginacion();
        this.cargarAreas();
      },
      error: (error) => {
        this.guardando = false;
        console.error('Error al guardar el area:', error);

        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo guardar el area.')
        );
      }
    });
  }

  // B-6 Eliminar (baja logica)
  solicitarBaja(area: Area): void {
    this.abrirConfirmacion(
      'Eliminar area',
      `Esta seguro de dar de baja el area "${area.nombre}"? `
        + 'El area podra habilitarse nuevamente.',
      () => this.ejecutarBaja(area)
    );
  }

  private ejecutarBaja(area: Area): void {
    this.catalogoService.darDeBajaArea(area.coda).subscribe({
      next: () => {
        this.mostrarMensajeModal(
          'Area dada de baja',
          `El area "${area.nombre}" fue dada de baja correctamente.`
        );
        this.cargarAreas();
      },
      error: (error) => {
        console.error('Error al dar de baja el area:', error);
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo dar de baja el area.')
        );
      }
    });
  }

  // B-6 Habilitar area
  solicitarAlta(area: Area): void {
    this.abrirConfirmacion(
      'Habilitar area',
      `Desea habilitar nuevamente el area "${area.nombre}"?`,
      () => this.ejecutarAlta(area)
    );
  }

  private ejecutarAlta(area: Area): void {
    this.catalogoService.habilitarArea(area.coda).subscribe({
      next: () => {
        this.mostrarMensajeModal(
          'Area habilitada',
          `El area "${area.nombre}" fue habilitada correctamente.`
        );
        this.cargarAreas();
      },
      error: (error) => {
        console.error('Error al habilitar el area:', error);
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo habilitar el area.')
        );
      }
    });
  }

  // Listado filtrado
  get areasFiltradas(): Area[] {
    const texto = this.busquedaAplicada.trim().toLowerCase();

    return this.areas.filter(area => {
      const coincideNombre =
        texto === '' || area.nombre.toLowerCase().includes(texto);

      const coincideEstado =
        this.estadoSeleccionado === 'Todos' ||
        (this.estadoSeleccionado === 'Activos' && area.estado === 1) ||
        (this.estadoSeleccionado === 'Bajas' && area.estado !== 1);

      return coincideNombre && coincideEstado;
    });
  }

  get areasPaginadas(): Area[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;

    return this.areasFiltradas.slice(
      inicio,
      inicio + this.registrosPorPagina
    );
  }

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(this.areasFiltradas.length / this.registrosPorPagina)
    );
  }

  get primerRegistro(): number {
    if (this.areasFiltradas.length === 0) {
      return 0;
    }

    return (this.paginaActual - 1) * this.registrosPorPagina + 1;
  }

  get ultimoRegistro(): number {
    return Math.min(
      this.paginaActual * this.registrosPorPagina,
      this.areasFiltradas.length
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

  // B-6 [1] el filtro se ejecuta con Enter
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
