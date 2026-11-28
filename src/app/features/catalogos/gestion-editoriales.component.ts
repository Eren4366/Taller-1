import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  Editorial,
  CatalogoService
} from '../../core/services/catalogo.service';
import { IconComponent } from '../../shared/icon/icon.component';

interface EditorialFormulario {
  nombre: string;
}

/**
 * B-7 Gestion de Editoriales. Incluye las pantallas
 * B-7-1 (adicionar) y B-7-2 (modificar).
 */
@Component({
  selector: 'app-gestion-editoriales',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './gestion-editoriales.component.html',
  styleUrl: './catalogo.css'
})
export class GestionEditorialesComponent implements OnInit {

  editoriales: Editorial[] = [];
  cargando = true;
  guardando = false;

  // B-7 [1] y [2] filtros
  busqueda = '';
  busquedaAplicada = '';
  estadoSeleccionado = 'Todos';

  // B-7 [3] paginador de 10 elementos
  registrosPorPagina = 10;
  paginaActual = 1;

  // B-7-1 / B-7-2 formulario
  mostrarFormulario = false;
  modoEdicion = false;
  editorialEditando: number | null = null;
  formulario: EditorialFormulario = { nombre: '' };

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
    this.cargarEditoriales();
  }

  cargarEditoriales(): void {
    this.cargando = true;

    this.catalogoService.listarEditoriales().subscribe({
      next: (respuesta) => {
        this.editoriales = respuesta;
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al cargar editoriales:', error);
        this.cargando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(
            error,
            'No se pudo obtener la lista de editoriales.'
          )
        );
      }
    });
  }

  // B-7 [8] Adicionar nueva editorial
  abrirFormulario(): void {
    this.modoEdicion = false;
    this.editorialEditando = null;
    this.formulario = { nombre: '' };
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    if (this.guardando) {
      return;
    }

    this.mostrarFormulario = false;
  }

  // B-7-2 Modificar editorial
  editarEditorial(editorial: Editorial): void {
    this.modoEdicion = true;
    this.editorialEditando = editorial.code;
    this.formulario = { nombre: editorial.nombre };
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
        'El nombre de la editorial es obligatorio.'
      );
      return;
    }

    if (nombre.length > 40) {
      this.mostrarMensajeModal(
        'Nombre demasiado largo',
        'El nombre de la editorial debe tener como maximo 40 caracteres.'
      );
      return;
    }

    this.abrirConfirmacion(
      this.modoEdicion ? 'Confirmar modificacion' : 'Confirmar registro',
      this.modoEdicion
        ? 'Desea guardar los cambios realizados en la editorial?'
        : 'Desea registrar la nueva editorial en el sistema?',
      () => this.ejecutarGuardar(nombre)
    );
  }

  private ejecutarGuardar(nombre: string): void {
    if (this.guardando) {
      return;
    }

    const editando =
      this.modoEdicion && this.editorialEditando !== null;

    const peticion = editando
      ? this.catalogoService.actualizarEditorial(
          this.editorialEditando!,
          { nombre }
        )
      : this.catalogoService.crearEditorial({ nombre });

    this.guardando = true;

    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarFormulario = false;

        this.mostrarMensajeModal(
          'Operacion exitosa',
          editando
            ? 'La editorial se modifico correctamente.'
            : 'La editorial se registro correctamente.'
        );

        this.reiniciarPaginacion();
        this.cargarEditoriales();
      },
      error: (error) => {
        this.guardando = false;
        console.error('Error al guardar la editorial:', error);

        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo guardar la editorial.')
        );
      }
    });
  }

  // B-7 Eliminar (baja logica)
  solicitarBaja(editorial: Editorial): void {
    this.abrirConfirmacion(
      'Eliminar editorial',
      `Esta seguro de dar de baja la editorial "${editorial.nombre}"? `
        + 'La editorial podra habilitarse nuevamente.',
      () => this.ejecutarBaja(editorial)
    );
  }

  private ejecutarBaja(editorial: Editorial): void {
    this.catalogoService.darDeBajaEditorial(editorial.code).subscribe({
      next: () => {
        this.mostrarMensajeModal(
          'Editorial dada de baja',
          `La editorial "${editorial.nombre}" fue dada de baja correctamente.`
        );
        this.cargarEditoriales();
      },
      error: (error) => {
        console.error('Error al dar de baja la editorial:', error);
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(
            error,
            'No se pudo dar de baja la editorial.'
          )
        );
      }
    });
  }

  // B-7 Habilitar editorial
  solicitarAlta(editorial: Editorial): void {
    this.abrirConfirmacion(
      'Habilitar editorial',
      `Desea habilitar nuevamente la editorial "${editorial.nombre}"?`,
      () => this.ejecutarAlta(editorial)
    );
  }

  private ejecutarAlta(editorial: Editorial): void {
    this.catalogoService.habilitarEditorial(editorial.code).subscribe({
      next: () => {
        this.mostrarMensajeModal(
          'Editorial habilitada',
          `La editorial "${editorial.nombre}" fue habilitada correctamente.`
        );
        this.cargarEditoriales();
      },
      error: (error) => {
        console.error('Error al habilitar la editorial:', error);
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo habilitar la editorial.')
        );
      }
    });
  }

  // Listado filtrado
  get editorialesFiltradas(): Editorial[] {
    const texto = this.busquedaAplicada.trim().toLowerCase();

    return this.editoriales.filter(editorial => {
      const coincideNombre =
        texto === '' ||
        editorial.nombre.toLowerCase().includes(texto);

      const coincideEstado =
        this.estadoSeleccionado === 'Todos' ||
        (this.estadoSeleccionado === 'Activos' && editorial.estado === 1) ||
        (this.estadoSeleccionado === 'Bajas' && editorial.estado !== 1);

      return coincideNombre && coincideEstado;
    });
  }

  get editorialesPaginadas(): Editorial[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;

    return this.editorialesFiltradas.slice(
      inicio,
      inicio + this.registrosPorPagina
    );
  }

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(
        this.editorialesFiltradas.length / this.registrosPorPagina
      )
    );
  }

  get primerRegistro(): number {
    if (this.editorialesFiltradas.length === 0) {
      return 0;
    }

    return (this.paginaActual - 1) * this.registrosPorPagina + 1;
  }

  get ultimoRegistro(): number {
    return Math.min(
      this.paginaActual * this.registrosPorPagina,
      this.editorialesFiltradas.length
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

  // B-7 [1] el filtro se ejecuta con Enter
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
