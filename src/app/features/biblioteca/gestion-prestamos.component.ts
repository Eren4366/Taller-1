import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../auth/auth.service';
import { Ejemplar, EjemplarService } from '../../core/services/ejemplar.service';
import { Persona, PersonaService } from '../../core/services/persona.service';
import {
  PrestamoDetalle,
  PrestamoListado,
  PrestamoService
} from '../../core/services/prestamo.service';
import { SeguridadService, Usuario } from '../../core/services/seguridad.service';
import { TextoListado, TextoService } from '../../core/services/texto.service';
import { IconComponent } from '../../shared/icon/icon.component';

interface EjemplarElegido {
  codinv: number;
  titulo: string;
}

interface PrestamoFormulario {
  ci: number | null;
  login: string;
  tipopres: number;
  fecha: string;
  fini: string;
  ffin: string;
}

interface UsuarioMostrado {
  login: string;
  nombre: string;
}

/**
 * B-12 Gestion de Prestamos (B-12.1 adicionar y B-12.2 eliminar).
 */
@Component({
  selector: 'app-gestion-prestamos',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './gestion-prestamos.component.html',
  styleUrls: ['../catalogos/catalogo.css'],
  styles: [`
    .lista-ejemplares {
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-height: 180px;
      overflow-y: auto;
      padding: 10px;
      border: 1px solid #cfd6df;
      border-radius: 6px;
      background: #fbfcfd;
    }

    .fila-ejemplar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 8px 10px;
      background: white;
      border: 1px solid #e5e9ee;
      border-radius: 6px;
      font-size: 14px;
    }

    .fila-ejemplar span {
      color: #344054;
    }

    .btn-mini {
      padding: 6px 12px;
      border: none;
      border-radius: 5px;
      background: #2457a7;
      color: white;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }

    .btn-mini.quitar {
      background: #b42318;
    }

    .seleccionados {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }

    .chip {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 10px;
      border-radius: 999px;
      background: #eef3f8;
      color: #245b85;
      font-size: 13px;
      font-weight: 600;
    }

    .chip button {
      border: none;
      background: transparent;
      color: #b42318;
      font-weight: 700;
      cursor: pointer;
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
export class GestionPrestamosComponent implements OnInit {

  prestamos: PrestamoListado[] = [];
  textos: TextoListado[] = [];
  personas: Persona[] = [];
  usuarios: Usuario[] = [];

  cargando = true;
  guardando = false;

  estadoFiltro: number | null = 1;
  finiFiltro = '';
  ffinFiltro = '';
  nombreFiltro = '';
  loginFiltro = '';

  registrosPorPagina = 15;
  paginaActual = 1;

  mostrarFormulario = false;
  formulario: PrestamoFormulario = this.formularioVacio();

  textoElegido: number | null = null;
  ejemplaresDisponibles: Ejemplar[] = [];
  seleccionados: EjemplarElegido[] = [];
  cargandoEjemplares = false;

  detalle: PrestamoDetalle | null = null;

  mostrarConfirmacion = false;
  tituloConfirmacion = '';
  textoConfirmacion = '';
  private accionConfirmada: (() => void) | null = null;

  mostrarMensaje = false;
  tituloMensaje = '';
  textoMensaje = '';

  constructor(
    private prestamoService: PrestamoService,
    private textoService: TextoService,
    private ejemplarService: EjemplarService,
    private personaService: PersonaService,
    private seguridadService: SeguridadService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.cargarCatalogos();
    this.cargarPrestamos();
  }

  cargarCatalogos(): void {
    this.textoService.listar({ estado: 1 }).subscribe({
      next: (datos) => this.textos = datos,
      error: () => this.textos = []
    });

    this.personaService.listarPersonas().subscribe({
      next: (datos) => this.personas = datos.filter(p => p.ci != null),
      error: () => this.personas = []
    });

    this.seguridadService.listarUsuarios().subscribe({
      next: (datos) => this.usuarios = datos,
      error: () => this.usuarios = []
    });
  }

  get usuariosMostrados(): UsuarioMostrado[] {
    return this.usuarios.map(usuario => ({
      login: usuario.login,
      nombre: this.nombreDeCodper(usuario.codper)
    }));
  }

  private nombreDeCodper(codper: number): string {
    const persona = this.personas.find(p => p.codper === codper);

    if (persona == null) {
      return 'Usuario ' + codper;
    }

    return `${persona.nombre} ${persona.ap} ${persona.am}`.trim();
  }

  cargarPrestamos(): void {
    this.cargando = true;

    this.prestamoService.listar({
      estado: this.estadoFiltro,
      fini: this.finiFiltro || null,
      ffin: this.ffinFiltro || null,
      nombre: this.nombreFiltro || null,
      login: this.loginFiltro || null
    }).subscribe({
      next: (datos) => {
        this.prestamos = datos;
        this.cargando = false;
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

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  aplicarFiltros(): void {
    this.paginaActual = 1;
    this.cargarPrestamos();
  }

  limpiarFiltros(): void {
    this.estadoFiltro = 1;
    this.finiFiltro = '';
    this.ffinFiltro = '';
    this.nombreFiltro = '';
    this.loginFiltro = '';
    this.paginaActual = 1;
    this.cargarPrestamos();
  }

  abrirFormulario(): void {
    const hoy = new Date();
    const fin = new Date();
    fin.setDate(fin.getDate() + 7);

    this.formulario = {
      ci: null,
      login: this.authService.obtenerUsuario()?.login ?? '',
      tipopres: 1,
      fecha: this.fechaISO(hoy),
      fini: this.fechaISO(hoy),
      ffin: this.fechaISO(fin)
    };

    this.textoElegido = null;
    this.ejemplaresDisponibles = [];
    this.seleccionados = [];
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    if (!this.guardando) {
      this.mostrarFormulario = false;
    }
  }

  cargarDisponibles(): void {
    if (this.textoElegido == null) {
      this.ejemplaresDisponibles = [];
      return;
    }

    this.cargandoEjemplares = true;

    this.ejemplarService.disponibles(this.textoElegido).subscribe({
      next: (datos) => {
        this.ejemplaresDisponibles = datos.filter(
          ejemplar => !this.seleccionados.some(
            elegido => elegido.codinv === ejemplar.codinv
          )
        );
        this.cargandoEjemplares = false;
      },
      error: (error) => {
        this.cargandoEjemplares = false;
        this.ejemplaresDisponibles = [];
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(
            error,
            'No se pudieron cargar los ejemplares disponibles.'
          )
        );
      }
    });
  }

  agregarEjemplar(ejemplar: Ejemplar): void {
    if (this.seleccionados.some(e => e.codinv === ejemplar.codinv)) {
      return;
    }

    const texto = this.textos.find(t => t.codt === this.textoElegido);

    this.seleccionados = [
      ...this.seleccionados,
      {
        codinv: ejemplar.codinv,
        titulo: texto?.titulo ?? 'Ejemplar ' + ejemplar.codinv
      }
    ];

    this.ejemplaresDisponibles = this.ejemplaresDisponibles.filter(
      disponible => disponible.codinv !== ejemplar.codinv
    );
  }

  quitarEjemplar(codinv: number): void {
    this.seleccionados = this.seleccionados.filter(
      ejemplar => ejemplar.codinv !== codinv
    );

    if (this.textoElegido != null) {
      this.cargarDisponibles();
    }
  }

  solicitarGuardar(): void {
    if (this.guardando) {
      return;
    }

    if (this.formulario.ci == null) {
      this.mostrarMensajeModal(
        'Datos incompletos',
        'Debe seleccionar la persona que recibe el prestamo.'
      );
      return;
    }

    if (this.formulario.login.trim() === '') {
      this.mostrarMensajeModal(
        'Datos incompletos',
        'Debe indicar el usuario que registra el prestamo.'
      );
      return;
    }

    if (this.seleccionados.length === 0) {
      this.mostrarMensajeModal(
        'Datos incompletos',
        'Debe agregar al menos un ejemplar al prestamo.'
      );
      return;
    }

    this.abrirConfirmacion(
      'Confirmar registro',
      'Desea registrar el nuevo prestamo?',
      () => this.ejecutarGuardar()
    );
  }

  private ejecutarGuardar(): void {
    this.guardando = true;

    this.prestamoService.crear({
      fecha: this.formulario.fecha,
      fini: this.formulario.fini,
      ffin: this.formulario.ffin,
      tipopres: this.formulario.tipopres,
      ci: this.formulario.ci!,
      login: this.formulario.login.trim(),
      ejemplares: this.seleccionados.map(e => e.codinv)
    }).subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarFormulario = false;
        this.paginaActual = 1;
        this.cargarPrestamos();
        this.mostrarMensajeModal(
          'Operacion exitosa',
          'El prestamo se registro correctamente.'
        );
      },
      error: (error) => {
        this.guardando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo registrar el prestamo.')
        );
      }
    });
  }

  verDetalle(prestamo: PrestamoListado): void {
    this.prestamoService.detalle(prestamo.codp).subscribe({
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

  solicitarBaja(prestamo: PrestamoListado): void {
    this.abrirConfirmacion(
      'Eliminar prestamo',
      `Desea dar de baja el prestamo ${prestamo.codp}?`,
      () => this.prestamoService.darDeBaja(prestamo.codp).subscribe({
        next: () => {
          this.cargarPrestamos();
          this.mostrarMensajeModal(
            'Prestamo dado de baja',
            'El prestamo fue dado de baja correctamente.'
          );
        },
        error: (error) => this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo dar de baja el prestamo.')
        )
      })
    );
  }

  solicitarAlta(prestamo: PrestamoListado): void {
    this.abrirConfirmacion(
      'Habilitar prestamo',
      `Desea habilitar nuevamente el prestamo ${prestamo.codp}?`,
      () => this.prestamoService.habilitar(prestamo.codp).subscribe({
        next: () => {
          this.cargarPrestamos();
          this.mostrarMensajeModal(
            'Prestamo habilitado',
            'El prestamo fue habilitado correctamente.'
          );
        },
        error: (error) => this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo habilitar el prestamo.')
        )
      })
    );
  }

  estadoTexto(estado: number): string {
    return estado === 1 ? 'Activo' : 'Baja';
  }

  tipoPrestamo(tipo: number): string {
    return tipo === 2 ? 'Sala' : 'Domicilio';
  }

  estadoEjemplar(estado: number): string {
    return estado === 1 ? 'Pendiente' : 'Devuelto';
  }

  private fechaISO(fecha: Date): string {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

  private formularioVacio(): PrestamoFormulario {
    return {
      ci: null,
      login: '',
      tipopres: 1,
      fecha: '',
      fini: '',
      ffin: ''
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
