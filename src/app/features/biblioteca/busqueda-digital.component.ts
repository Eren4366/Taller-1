import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

import {
  Area,
  CatalogoService,
  Editorial,
  TipoTexto
} from '../../core/services/catalogo.service';
import {
  BusquedaDigital,
  TextoService,
  TipoDocumento
} from '../../core/services/texto.service';
import { IconComponent } from '../../shared/icon/icon.component';

/**
 * B-20 Gestion de busquedas de ejemplares digitales.
 */
@Component({
  selector: 'app-busqueda-digital',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './busqueda-digital.component.html',
  styleUrls: ['../catalogos/catalogo.css'],
  styles: [`
    .resultado {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 16px;
      border: 1px solid #dce2e8;
      border-radius: 8px;
      background: white;
      margin-bottom: 12px;
    }

    .resultado h3 {
      margin: 0;
      color: #243447;
      font-size: 18px;
    }

    .resultado p {
      margin: 0;
      color: #475467;
      line-height: 1.5;
    }

    .meta {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      color: #687585;
      font-size: 13px;
    }

    .documentos {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .visor {
      width: 100%;
      height: 70vh;
      border: 1px solid #dce2e8;
      border-radius: 6px;
      background: #f8fafc;
    }

    .modal-detalle.visor-modal {
      max-width: 900px;
    }

    .selector-documento {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding: 0 22px 16px;
    }
  `]
})
export class BusquedaDigitalComponent implements OnInit {

  areas: Area[] = [];
  editoriales: Editorial[] = [];
  tipos: TipoTexto[] = [];

  tituloFiltro = '';
  areaFiltro: number | null = null;
  editorialFiltro: number | null = null;
  tipoFiltro: number | null = null;

  resultados: BusquedaDigital[] = [];
  buscando = false;
  busquedaRealizada = false;

  seleccionado: BusquedaDigital | null = null;
  documentoActual: TipoDocumento | null = null;

  mostrarMensaje = false;
  tituloMensaje = '';
  textoMensaje = '';

  constructor(
    private textoService: TextoService,
    private catalogoService: CatalogoService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.cargarCatalogos();
    this.buscar();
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
      next: (datos) => this.tipos = datos.filter(t => t.sw === 1),
      error: () => this.tipos = []
    });
  }

  buscar(): void {
    this.buscando = true;
    this.busquedaRealizada = true;

    this.textoService.buscarDigital({
      titulo: this.tituloFiltro || undefined,
      coda: this.areaFiltro,
      code: this.editorialFiltro,
      codtipo: this.tipoFiltro
    }).subscribe({
      next: (datos) => {
        this.resultados = datos;
        this.buscando = false;
      },
      error: (error) => {
        this.buscando = false;
        this.resultados = [];
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(
            error,
            'No se pudo realizar la busqueda de ejemplares digitales.'
          )
        );
      }
    });
  }

  limpiarFiltros(): void {
    this.tituloFiltro = '';
    this.areaFiltro = null;
    this.editorialFiltro = null;
    this.tipoFiltro = null;
    this.buscar();
  }

  abrirDocumento(resultado: BusquedaDigital): void {
    this.seleccionado = resultado;
    this.documentoActual = resultado.documentos.length > 0
      ? resultado.documentos[0]
      : null;
  }

  cambiarDocumento(documento: TipoDocumento): void {
    this.documentoActual = documento;
  }

  cerrarDocumento(): void {
    this.seleccionado = null;
    this.documentoActual = null;
  }

  get urlVisor(): SafeResourceUrl | null {
    if (this.documentoActual == null
        || this.documentoActual.docum == null
        || this.documentoActual.docum === '') {
      return null;
    }

    return this.sanitizer.bypassSecurityTrustResourceUrl(
      this.textoService.urlDocumento(this.documentoActual.docum)
    );
  }

  get urlDescarga(): string {
    if (this.documentoActual == null || this.documentoActual.docum == null) {
      return '';
    }

    return this.textoService.urlDocumento(this.documentoActual.docum);
  }

  documentoSeleccionado(documento: TipoDocumento): boolean {
    return this.documentoActual != null
      && this.documentoActual.codtipo === documento.codtipo;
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
