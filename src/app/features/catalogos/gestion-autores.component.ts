import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  Autor,
  CatalogoService
} from '../../core/services/catalogo.service';
import { IconComponent } from '../../shared/icon/icon.component';

interface AutorFormulario {
  nombre: string;
  ap: string;
  am: string;
  genero: string;
  estado: number;
}

/**
 * B-9 Gestion de Autores. Incluye las pantallas
 * B-9.1 (adicionar), B-9.2 (modificar), B-9.3 (eliminar)
 * y B-9.4 (habilitar).
 */
@Component({
  selector: 'app-gestion-autores',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './gestion-autores.component.html',
  styleUrl: './catalogo.css'
})
export class GestionAutoresComponent implements OnInit {

  autores: Autor[] = [];
  cargando = true;
  guardando = false;

  // B-9 [1] y [2] filtros
  busqueda = '';
  busquedaAplicada = '';
  estadoSeleccionado = 'Todos';

  // B-9 [3] paginador de 15 elementos
  registrosPorPagina = 15;
  paginaActual = 1;

  // B-9.1 / B-9.2 formulario
  mostrarFormulario = false;
  modoEdicion = false;
  autorEditando: number | null = null;
  formulario: AutorFormulario = this.formularioVacio();

  // B-5 confirmacion
  mostrarConfirmacion = false;
  tituloConfirmacion = '';
  textoConfirmacion = '';
  private accionConfirmada: (() => void) | null = null;

  // B-9 [8] Ver o imprimir los datos completos
  mostrarDetalle = false;
  autorDetalle: Autor | null = null;

  // Mensajes
  mostrarMensaje = false;
  tituloMensaje = '';
  textoMensaje = '';

  constructor(private catalogoService: CatalogoService) {}

  ngOnInit(): void {
    this.cargarAutores();
  }

  private formularioVacio(): AutorFormulario {
    return {
      nombre: '',
      ap: '',
      am: '',
      genero: '',
      estado: 1
    };
  }

  cargarAutores(): void {
    this.cargando = true;

    this.catalogoService.listarAutores().subscribe({
      next: (respuesta) => {
        this.autores = respuesta;
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al cargar autores:', error);
        this.cargando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(
            error,
            'No se pudo obtener la lista de autores.'
          )
        );
      }
    });
  }

  // B-9 [9] Adicionar nuevo autor
  abrirFormulario(): void {
    this.modoEdicion = false;
    this.autorEditando = null;
    this.formulario = this.formularioVacio();
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    if (this.guardando) {
      return;
    }

    this.mostrarFormulario = false;
  }

  // B-9.2 Modificar autor
  editarAutor(autor: Autor): void {
    this.modoEdicion = true;
    this.autorEditando = autor.coda;
    this.formulario = {
      nombre: autor.nombre,
      ap: autor.ap ?? '',
      am: autor.am ?? '',
      genero: autor.genero ?? '',
      estado: autor.estado
    };
    this.mostrarFormulario = true;
  }

  solicitarGuardar(): void {
    if (this.guardando) {
      return;
    }

    const nombre = this.formulario.nombre.trim();
    const ap = this.formulario.ap.trim();
    const am = this.formulario.am.trim();
    const genero = this.formulario.genero;

    if (nombre === '') {
      this.mostrarMensajeModal(
        'Datos incompletos',
        'El nombre del autor es obligatorio.'
      );
      return;
    }

    if (nombre.length > 60) {
      this.mostrarMensajeModal(
        'Nombre demasiado largo',
        'El nombre del autor debe tener como maximo 60 caracteres.'
      );
      return;
    }

    if (ap.length > 40 || am.length > 40) {
      this.mostrarMensajeModal(
        'Apellido demasiado largo',
        'Los apellidos deben tener como maximo 40 caracteres.'
      );
      return;
    }

    if (genero !== '' && genero !== 'M' && genero !== 'F') {
      this.mostrarMensajeModal(
        'Genero invalido',
        'Seleccione Masculino o Femenino.'
      );
      return;
    }

    this.abrirConfirmacion(
      this.modoEdicion ? 'Confirmar modificacion' : 'Confirmar registro',
      this.modoEdicion
        ? 'Desea guardar los cambios realizados en el autor?'
        : 'Desea registrar el nuevo autor en el sistema?',
      () => this.ejecutarGuardar()
    );
  }

  private ejecutarGuardar(): void {
    if (this.guardando) {
      return;
    }

    const datos = {
      nombre: this.formulario.nombre.trim(),
      ap: this.formulario.ap.trim(),
      am: this.formulario.am.trim(),
      genero: this.formulario.genero,
      estado: this.formulario.estado
    };

    const editando = this.modoEdicion && this.autorEditando !== null;

    const peticion = editando
      ? this.catalogoService.actualizarAutor(this.autorEditando!, datos)
      : this.catalogoService.crearAutor(datos);

    this.guardando = true;

    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarFormulario = false;

        this.mostrarMensajeModal(
          'Operacion exitosa',
          editando
            ? 'El autor se modifico correctamente.'
            : 'El autor se registro correctamente.'
        );

        this.reiniciarPaginacion();
        this.cargarAutores();
      },
      error: (error) => {
        this.guardando = false;
        console.error('Error al guardar el autor:', error);

        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo guardar el autor.')
        );
      }
    });
  }

  // B-9.3 Eliminar (baja logica)
  solicitarBaja(autor: Autor): void {
    this.abrirConfirmacion(
      'Eliminar autor',
      `Esta seguro de dar de baja al autor `
        + `${this.nombreCompleto(autor)}? `
        + 'El autor podra habilitarse nuevamente.',
      () => this.ejecutarBaja(autor)
    );
  }

  private ejecutarBaja(autor: Autor): void {
    this.catalogoService.darDeBajaAutor(autor.coda).subscribe({
      next: () => {
        this.mostrarMensajeModal(
          'Autor dado de baja',
          `${this.nombreCompleto(autor)} fue dado de baja correctamente.`
        );
        this.cargarAutores();
      },
      error: (error) => {
        console.error('Error al dar de baja el autor:', error);
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo dar de baja el autor.')
        );
      }
    });
  }

  // B-9.4 Habilitar autor eliminado
  solicitarAlta(autor: Autor): void {
    this.abrirConfirmacion(
      'Habilitar autor',
      `Desea habilitar nuevamente a ${this.nombreCompleto(autor)}?`,
      () => this.ejecutarAlta(autor)
    );
  }

  private ejecutarAlta(autor: Autor): void {
    this.catalogoService.habilitarAutor(autor.coda).subscribe({
      next: () => {
        this.mostrarMensajeModal(
          'Autor habilitado',
          `${this.nombreCompleto(autor)} fue habilitado correctamente.`
        );
        this.cargarAutores();
      },
      error: (error) => {
        console.error('Error al habilitar el autor:', error);
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo habilitar el autor.')
        );
      }
    });
  }

  // B-9 [8] Ver e imprimir
  verDetalle(autor: Autor): void {
    this.autorDetalle = autor;
    this.mostrarDetalle = true;
  }

  imprimirDetalle(): void {
    window.print();
  }

  cerrarDetalle(): void {
    this.mostrarDetalle = false;
    this.autorDetalle = null;
  }

  // Listado filtrado
  get autoresFiltrados(): Autor[] {
    const texto = this.busquedaAplicada.trim().toLowerCase();

    return this.autores.filter(autor => {
      const nombreCompleto =
        `${autor.nombre} ${autor.ap ?? ''} ${autor.am ?? ''}`
          .toLowerCase();

      const coincideNombre =
        texto === '' || nombreCompleto.includes(texto);

      const coincideEstado =
        this.estadoSeleccionado === 'Todos' ||
        (this.estadoSeleccionado === 'Activos' && autor.estado === 1) ||
        (this.estadoSeleccionado === 'Bajas' && autor.estado !== 1);

      return coincideNombre && coincideEstado;
    });
  }

  get autoresPaginados(): Autor[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;

    return this.autoresFiltrados.slice(
      inicio,
      inicio + this.registrosPorPagina
    );
  }

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(this.autoresFiltrados.length / this.registrosPorPagina)
    );
  }

  get primerRegistro(): number {
    if (this.autoresFiltrados.length === 0) {
      return 0;
    }

    return (this.paginaActual - 1) * this.registrosPorPagina + 1;
  }

  get ultimoRegistro(): number {
    return Math.min(
      this.paginaActual * this.registrosPorPagina,
      this.autoresFiltrados.length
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

  // B-9 [1] el filtro se ejecuta con Enter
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

  // Utilidades de presentacion
  nombreCompleto(autor: Autor): string {
    return [autor.nombre, autor.ap, autor.am]
      .filter(parte => parte != null && parte.trim() !== '')
      .join(' ');
  }

  etiquetaGenero(genero: string): string {
    if (genero === 'M') {
      return 'Masculino';
    }

    if (genero === 'F') {
      return 'Femenino';
    }

    return 'Sin especificar';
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
