import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import {
  Area,
  Autor,
  CatalogoService,
  Editorial,
  TipoTexto
} from '../../core/services/catalogo.service';
import {
  TextoDetalle,
  TextoDatos,
  TextoListado,
  TextoService,
  TipoDocumento
} from '../../core/services/texto.service';
import { IconComponent } from '../../shared/icon/icon.component';

interface TextoFormulario {
  titulo: string;
  resumen: string;
  isbn: string;
  edicion: number | null;
  fechapub: string;
  coda: number | null;
  code: number | null;
}

interface ArchivoNuevo {
  codtipo: number;
  archivo: File;
}

/**
 * B-10 Gestion de Textos (B-10.1 adicionar, B-10.2 modificar,
 * B-10.3 eliminar y B-10.4 habilitar).
 */
@Component({
  selector: 'app-gestion-textos',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './gestion-textos.component.html',
  styleUrls: ['../catalogos/catalogo.css'],
  styles: [`
    .lista-chequeo {
      max-height: 150px;
      overflow-y: auto;
      padding: 8px 10px;
      border: 1px solid #cfd6df;
      border-radius: 6px;
      background: #fbfcfd;
    }

    .lista-chequeo .campo-checkbox {
      margin-bottom: 6px;
    }

    .documento-tipo {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 10px;
      border: 1px dashed #cfd6df;
      border-radius: 6px;
      background: #f8fafc;
    }

    .documento-tipo small {
      color: #687585;
    }

    .fila-doble {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
    }

    @media (max-width: 620px) {
      .fila-doble {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class GestionTextosComponent implements OnInit {

  textos: TextoListado[] = [];
  areas: Area[] = [];
  editoriales: Editorial[] = [];
  tipos: TipoTexto[] = [];
  autores: Autor[] = [];

  cargando = true;
  guardando = false;

  busqueda = '';
  busquedaAplicada = '';
  areaFiltro: number | null = null;
  editorialFiltro: number | null = null;
  tipoFiltro: number | null = null;
  estadoSeleccionado = 'Todos';

  registrosPorPagina = 15;
  paginaActual = 1;

  mostrarFormulario = false;
  modoEdicion = false;
  textoEditando: number | null = null;

  formulario: TextoFormulario = this.formularioVacio();
  tiposSeleccionados: number[] = [];
  autoresSeleccionados: number[] = [];
  documentosActuales: TipoDocumento[] = [];
  archivosNuevos: ArchivoNuevo[] = [];

  detalle: TextoDetalle | null = null;

  mostrarConfirmacion = false;
  tituloConfirmacion = '';
  textoConfirmacion = '';
  private accionConfirmada: (() => void) | null = null;

  mostrarMensaje = false;
  tituloMensaje = '';
  textoMensaje = '';

  constructor(
    private textoService: TextoService,
    private catalogoService: CatalogoService
  ) {}

  ngOnInit(): void {
    this.cargarCatalogos();
    this.cargarTextos();
  }

  cargarCatalogos(): void {
    this.catalogoService.listarAreas().subscribe({
      next: (datos) => this.areas = datos,
      error: () => this.areas = []
    });

    this.catalogoService.listarEditoriales().subscribe({
      next: (datos) => this.editoriales = datos,
      error: () => this.editoriales = []
    });

    this.catalogoService.listarTipos().subscribe({
      next: (datos) => this.tipos = datos.filter(t => t.estado === 1),
      error: () => this.tipos = []
    });

    this.catalogoService.listarAutores().subscribe({
      next: (datos) => this.autores = datos.filter(a => a.estado === 1),
      error: () => this.autores = []
    });
  }

  cargarTextos(): void {
    this.cargando = true;

    this.textoService.listar({
      titulo: this.busquedaAplicada,
      coda: this.areaFiltro,
      code: this.editorialFiltro,
      codtipo: this.tipoFiltro,
      estado: this.estadoSeleccionado === 'Todos'
        ? null
        : (this.estadoSeleccionado === 'Activos' ? 1 : 0)
    }).subscribe({
      next: (datos) => {
        this.textos = datos;
        this.cargando = false;
      },
      error: (error) => {
        this.cargando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudieron cargar los textos.')
        );
      }
    });
  }

  get textosPaginados(): TextoListado[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;
    return this.textos.slice(inicio, inicio + this.registrosPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(this.textos.length / this.registrosPorPagina)
    );
  }

  get primerRegistro(): number {
    if (this.textos.length === 0) {
      return 0;
    }
    return (this.paginaActual - 1) * this.registrosPorPagina + 1;
  }

  get ultimoRegistro(): number {
    return Math.min(
      this.paginaActual * this.registrosPorPagina,
      this.textos.length
    );
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  aplicarBusqueda(): void {
    this.busquedaAplicada = this.busqueda;
    this.paginaActual = 1;
    this.cargarTextos();
  }

  limpiarFiltros(): void {
    this.busqueda = '';
    this.busquedaAplicada = '';
    this.areaFiltro = null;
    this.editorialFiltro = null;
    this.tipoFiltro = null;
    this.estadoSeleccionado = 'Todos';
    this.paginaActual = 1;
    this.cargarTextos();
  }

  filtrarPorEstado(): void {
    this.paginaActual = 1;
    this.cargarTextos();
  }

  abrirFormulario(): void {
    this.modoEdicion = false;
    this.textoEditando = null;
    this.formulario = this.formularioVacio();
    this.tiposSeleccionados = [];
    this.autoresSeleccionados = [];
    this.documentosActuales = [];
    this.archivosNuevos = [];
    this.mostrarFormulario = true;
  }

  editarTexto(texto: TextoListado): void {
    this.textoService.detalle(texto.codt).subscribe({
      next: (datos) => {
        this.modoEdicion = true;
        this.textoEditando = datos.codt;
        this.formulario = {
          titulo: datos.titulo,
          resumen: datos.resumen ?? '',
          isbn: datos.isbn ?? '',
          edicion: datos.edicion,
          fechapub: datos.fechapub ?? '',
          coda: datos.coda,
          code: datos.code
        };
        this.tiposSeleccionados = datos.tipos.map(t => t.codtipo);
        this.autoresSeleccionados = datos.autores.map(a => a.coda);
        this.documentosActuales = datos.tipos;
        this.archivosNuevos = [];
        this.mostrarFormulario = true;
      },
      error: (error) => this.mostrarMensajeModal(
        'Error',
        this.mensajeDeError(error, 'No se pudo cargar el texto.')
      )
    });
  }

  cerrarFormulario(): void {
    if (!this.guardando) {
      this.mostrarFormulario = false;
    }
  }

  verTexto(texto: TextoListado): void {
    this.textoService.detalle(texto.codt).subscribe({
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

  tipoEstaSeleccionado(codtipo: number): boolean {
    return this.tiposSeleccionados.includes(codtipo);
  }

  alternarTipo(codtipo: number): void {
    if (this.tipoEstaSeleccionado(codtipo)) {
      this.tiposSeleccionados = this.tiposSeleccionados
        .filter(codigo => codigo !== codtipo);
      this.archivosNuevos = this.archivosNuevos
        .filter(archivo => archivo.codtipo !== codtipo);
    } else {
      this.tiposSeleccionados = [...this.tiposSeleccionados, codtipo];
    }
  }

  autorEstaSeleccionado(coda: number): boolean {
    return this.autoresSeleccionados.includes(coda);
  }

  alternarAutor(coda: number): void {
    if (this.autorEstaSeleccionado(coda)) {
      this.autoresSeleccionados = this.autoresSeleccionados
        .filter(codigo => codigo !== coda);
    } else {
      this.autoresSeleccionados = [...this.autoresSeleccionados, coda];
    }
  }

  seleccionarArchivo(evento: Event, codtipo: number): void {
    const input = evento.target as HTMLInputElement;

    if (input.files == null || input.files.length === 0) {
      return;
    }

    const archivo = input.files[0];

    this.archivosNuevos = [
      ...this.archivosNuevos.filter(a => a.codtipo !== codtipo),
      { codtipo, archivo }
    ];
  }

  archivoDe(codtipo: number): File | null {
    const encontrado = this.archivosNuevos
      .find(archivo => archivo.codtipo === codtipo);
    return encontrado == null ? null : encontrado.archivo;
  }

  documentoActual(codtipo: number): string {
    const encontrado = this.documentosActuales
      .find(tipo => tipo.codtipo === codtipo);
    return encontrado?.docum ?? '';
  }

  solicitarGuardar(): void {
    if (this.guardando) {
      return;
    }

    const titulo = this.formulario.titulo.trim();

    if (titulo === '') {
      this.mostrarMensajeModal(
        'Datos incompletos',
        'El titulo del texto es obligatorio.'
      );
      return;
    }

    if (this.formulario.coda == null || this.formulario.code == null) {
      this.mostrarMensajeModal(
        'Datos incompletos',
        'Debe seleccionar el area y la editorial.'
      );
      return;
    }

    if (this.tiposSeleccionados.length === 0) {
      this.mostrarMensajeModal(
        'Datos incompletos',
        'Debe seleccionar al menos un tipo de texto.'
      );
      return;
    }

    this.abrirConfirmacion(
      this.modoEdicion ? 'Confirmar modificacion' : 'Confirmar registro',
      this.modoEdicion
        ? 'Desea guardar los cambios del texto?'
        : 'Desea registrar el nuevo texto?',
      () => this.ejecutarGuardar()
    );
  }

  private ejecutarGuardar(): void {
    const datos: TextoDatos = {
      titulo: this.formulario.titulo.trim(),
      resumen: this.formulario.resumen.trim() || null,
      isbn: this.formulario.isbn.trim() || null,
      edicion: this.formulario.edicion,
      fechapub: this.formulario.fechapub || null,
      coda: this.formulario.coda!,
      code: this.formulario.code!,
      autores: this.autoresSeleccionados,
      tipos: this.tiposSeleccionados
    };

    this.guardando = true;

    const peticion = this.modoEdicion && this.textoEditando !== null
      ? this.textoService.actualizar(this.textoEditando, datos)
      : this.textoService.crear(datos);

    peticion.subscribe({
      next: (texto) => {
        this.subirArchivos(texto.codt);
      },
      error: (error) => {
        this.guardando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo guardar el texto.')
        );
      }
    });
  }

  private subirArchivos(codt: number): void {
    if (this.archivosNuevos.length === 0) {
      this.finalizarGuardado();
      return;
    }

    const peticiones = this.archivosNuevos.map(archivo =>
      this.textoService.subirDocumento(
        codt,
        archivo.codtipo,
        archivo.archivo
      )
    );

    forkJoin(peticiones).subscribe({
      next: () => this.finalizarGuardado(),
      error: (error) => {
        this.guardando = false;
        this.mostrarMensajeModal(
          'Documento digital',
          this.mensajeDeError(
            error,
            'El texto se guardo, pero no se pudo subir el documento digital.'
          )
        );
        this.mostrarFormulario = false;
        this.cargarTextos();
      }
    });
  }

  private finalizarGuardado(): void {
    this.guardando = false;
    this.mostrarFormulario = false;
    this.paginaActual = 1;
    this.cargarTextos();
    this.mostrarMensajeModal(
      'Operacion exitosa',
      this.modoEdicion
        ? 'El texto se modifico correctamente.'
        : 'El texto se registro correctamente.'
    );
  }

  solicitarBaja(texto: TextoListado): void {
    this.abrirConfirmacion(
      'Eliminar texto',
      `Desea dar de baja el texto "${texto.titulo}"?`,
      () => this.textoService.darDeBaja(texto.codt).subscribe({
        next: () => {
          this.cargarTextos();
          this.mostrarMensajeModal(
            'Texto dado de baja',
            'El texto fue dado de baja correctamente.'
          );
        },
        error: (error) => this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo dar de baja el texto.')
        )
      })
    );
  }

  solicitarAlta(texto: TextoListado): void {
    this.abrirConfirmacion(
      'Habilitar texto',
      `Desea habilitar nuevamente el texto "${texto.titulo}"?`,
      () => this.textoService.habilitar(texto.codt).subscribe({
        next: () => {
          this.cargarTextos();
          this.mostrarMensajeModal(
            'Texto habilitado',
            'El texto fue habilitado correctamente.'
          );
        },
        error: (error) => this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo habilitar el texto.')
        )
      })
    );
  }

  estadoTexto(estado: number): string {
    return estado === 1 ? 'Activo' : 'Baja';
  }

  private formularioVacio(): TextoFormulario {
    return {
      titulo: '',
      resumen: '',
      isbn: '',
      edicion: null,
      fechapub: '',
      coda: null,
      code: null
    };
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
