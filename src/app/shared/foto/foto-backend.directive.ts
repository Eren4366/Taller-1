import {
  Directive,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  inject
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';

import { API_URL } from '../../core/config/api.config';

/**
 * Carga una foto del backend y la muestra en la etiqueta <img>.
 *
 * Las etiquetas <img> no pueden enviar el encabezado
 * ngrok-skip-browser-warning, por lo que ngrok devuelve su pagina de
 * advertencia en lugar de la imagen. Al descargar la foto con HttpClient
 * el interceptor agrega ese encabezado y la imagen se recibe correctamente.
 */
@Directive({
  selector: 'img[fotoBackend]',
  standalone: true
})
export class FotoBackendDirective implements OnChanges, OnDestroy {

  @Input({ alias: 'fotoBackend' })
  nombre: string | null = null;

  @Input()
  fotoPorDefecto = 'fotos/usuario-default.png';

  private http = inject(HttpClient);
  private suscripcion?: Subscription;
  private urlTemporal?: string;

  constructor(private el: ElementRef<HTMLImageElement>) { }

  ngOnChanges(cambios: SimpleChanges): void {
    if (cambios['nombre'] || cambios['fotoPorDefecto']) {
      this.cargarFoto();
    }
  }

  ngOnDestroy(): void {
    this.suscripcion?.unsubscribe();
    this.liberarUrlTemporal();
  }

  private cargarFoto(): void {
    this.suscripcion?.unsubscribe();
    this.liberarUrlTemporal();

    const imagen = this.el.nativeElement;
    const nombre = (this.nombre ?? '').trim();

    if (nombre === '') {
      imagen.src = this.fotoPorDefecto;
      return;
    }

    this.suscripcion = this.http
      .get(`${API_URL}/fotos/${encodeURIComponent(nombre)}`, {
        responseType: 'blob',
        observe: 'response'
      })
      .subscribe({
        next: (respuesta) => {
          const tipo = respuesta.headers.get('content-type') ?? '';
          const blob = respuesta.body;

          if (!tipo.startsWith('image/') || blob == null) {
            imagen.src = this.fotoPorDefecto;
            return;
          }

          this.urlTemporal = URL.createObjectURL(blob);
          imagen.src = this.urlTemporal;
        },
        error: () => {
          imagen.src = this.fotoPorDefecto;
        }
      });
  }

  private liberarUrlTemporal(): void {
    if (this.urlTemporal != null) {
      URL.revokeObjectURL(this.urlTemporal);
      this.urlTemporal = undefined;
    }
  }
}
