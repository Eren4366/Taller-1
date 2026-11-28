
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  PersonaService,
  Persona,
  PersonaDetalle,
  PersonaRegistro
} from '../../core/services/persona.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { IconComponent } from '../../shared/icon/icon.component';

interface PersonaFormulario {
  nombre: string;
  ap: string;
  am: string;
  genero: string;
  estado: number;
  tipoper: string;
  ci: number | null;
  telefonos: string[];
}

@Component({
  selector: 'app-gestion-personas',
  standalone: true,
  templateUrl: './gestion-personas.component.html',
  styleUrl: './gestion-personas.component.css',
  imports: [FormsModule, IconComponent]
})
export class GestionPersonasComponent implements OnInit {

  private baseFotos = 'http://localhost:8043/fotos/';

  // Lista y carga de personas
  personas: Persona[] = [];
  cargando = true;
  guardando = false;

  // Filtros
  busqueda = '';
  busquedaAplicada = '';
  tipoSeleccionado = 'Todos';
  estadoSeleccionado = 'Todos';

  // Paginación
  registrosPorPagina = 15;
  paginaActual = 1;

  // Ventanas y mensajes
  mostrarFormulario = false;
  mostrarMensaje = false;
  tituloMensaje = '';
  textoMensaje = '';

  // B-5 Ventana de diálogo de confirmación
  mostrarConfirmacion = false;
  tituloConfirmacion = '';
  textoConfirmacion = '';
  private accionConfirmada: (() => void) | null = null;

  // Edición
  modoEdicion = false;
  personaEditando: number | null = null;

  // Único formulario para registrar y editar
  nuevaPersona: PersonaFormulario = this.formularioVacio();

  // Foto del formulario
  fotoSeleccionada: File | null = null;
  fotoPrevia = 'fotos/usuario-default.png';

  // B-4 [8] Ver e imprimir los datos completos
  mostrarDetalle = false;
  detalle: PersonaDetalle | null = null;
  cargandoDetalle = false;

  // B-4.5 / B-4.6 Datos de acceso
  mostrarAcceso = false;
  modoAcceso: 'crear' | 'editar' = 'crear';
  personaAcceso: Persona | null = null;
  loginAcceso = '';
  passwordAcceso = '';
  confirmarPasswordAcceso = '';
  guardandoAcceso = false;

  constructor(
    private personaService: PersonaService,
    private usuarioService: UsuarioService
  ) {}

  ngOnInit(): void {
    this.cargarPersonas();
  }

  // Formulario vacío
  private formularioVacio(): PersonaFormulario {
    return {
      nombre: '',
      ap: '',
      am: '',
      genero: '',
      estado: 1,
      tipoper: 'A',
      ci: null,
      telefonos: ['']
    };
  }

  // Cargar personas desde el backend
  cargarPersonas(): void {
    this.cargando = true;

    this.personaService.listarPersonas().subscribe({
      next: (respuesta) => {
        this.personas = respuesta;
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al cargar personas:', error);
        this.cargando = false;

        const mensaje =
          error?.status === 401 || error?.status === 403
            ? 'Debe iniciar sesión para consultar la gestión de personas.'
            : 'No se pudo obtener la lista de personas.';

        this.mostrarMensajeModal('Error', mensaje);
      }
    });
  }

  // B-4 [13] Abrir formulario para registrar
  abrirFormulario(): void {
    this.modoEdicion = false;
    this.personaEditando = null;
    this.nuevaPersona = this.formularioVacio();
    this.fotoSeleccionada = null;
    this.fotoPrevia = 'fotos/usuario-default.png';
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    if (this.guardando) {
      return;
    }

    this.mostrarFormulario = false;
    this.fotoSeleccionada = null;
  }

  // B-4.2 Cargar los datos completos para editar
  editarPersona(persona: Persona): void {
    this.personaService
      .obtenerPersonaCompleta(persona.codper)
      .subscribe({
        next: (detalle: PersonaDetalle) => {
          this.modoEdicion = true;
          this.personaEditando = detalle.codper;

          this.nuevaPersona = {
            nombre: detalle.nombre,
            ap: detalle.ap,
            am: detalle.am,
            genero: detalle.genero,
            estado: detalle.estado,
            tipoper: detalle.tipoper,
            ci: detalle.ci,
            telefonos: detalle.telefonos?.length
              ? [...detalle.telefonos]
              : ['']
          };

          this.fotoSeleccionada = null;
          this.fotoPrevia = this.obtenerFoto(detalle.foto);

          this.mostrarFormulario = true;
        },
        error: (error) => {
          console.error('Error al consultar persona:', error);

          this.mostrarMensajeModal(
            'Error',
            'No se pudieron cargar los datos de la persona.'
          );
        }
      });
  }

  agregarTelefono(): void {
    this.nuevaPersona.telefonos.push('');
  }

  quitarTelefono(indice: number): void {
    if (this.nuevaPersona.telefonos.length > 1) {
      this.nuevaPersona.telefonos.splice(indice, 1);
    } else {
      this.nuevaPersona.telefonos[0] = '';
    }
  }

  // Selecciona la foto que se guardará junto con la persona
  seleccionarFotoFormulario(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files == null || input.files.length === 0) {
      return;
    }

    const archivo = input.files[0];

    if (!archivo.type.startsWith('image/')) {
      this.mostrarMensajeModal(
        'Archivo inválido',
        'Debe seleccionar una imagen.'
      );
      return;
    }

    this.fotoSeleccionada = archivo;

    const lector = new FileReader();
    lector.onload = () => {
      this.fotoPrevia = String(lector.result);
    };
    lector.readAsDataURL(archivo);
  }

  quitarFotoFormulario(): void {
    this.fotoSeleccionada = null;
    this.fotoPrevia = 'fotos/usuario-default.png';
  }

  // B-4.1 / B-4.2 Validación antes de confirmar el guardado
  solicitarGuardar(): void {
    if (this.guardando) {
      return;
    }

    const nombre = this.nuevaPersona.nombre.trim();
    const ap = this.nuevaPersona.ap.trim();
    const ci = this.nuevaPersona.ci;

    const telefonos = this.nuevaPersona.telefonos
      .map(telefono => telefono.trim())
      .filter(telefono => telefono !== '');

    if (!nombre || !ap) {
      this.mostrarMensajeModal(
        'Datos incompletos',
        'El nombre y el apellido paterno son obligatorios.'
      );
      return;
    }

    if (ci === null || !Number.isSafeInteger(ci) || ci <= 0) {
      this.mostrarMensajeModal(
        'Cédula inválida',
        'Debes introducir una cédula válida.'
      );
      return;
    }

    if (telefonos.length === 0) {
      this.mostrarMensajeModal(
        'Teléfono obligatorio',
        'Debes registrar al menos un teléfono.'
      );
      return;
    }

    if (
      !['M', 'F'].includes(this.nuevaPersona.genero) ||
      !['A', 'P'].includes(this.nuevaPersona.tipoper)
    ) {
      this.mostrarMensajeModal(
        'Datos inválidos',
        'Revisa el género y el tipo de persona.'
      );
      return;
    }

    const editando =
      this.modoEdicion && this.personaEditando !== null;

    this.abrirConfirmacion(
      editando ? 'Confirmar modificación' : 'Confirmar registro',
      editando
        ? '¿Desea guardar los cambios realizados en los datos de la persona?'
        : '¿Desea registrar a la nueva persona en el sistema?',
      () => this.ejecutarGuardar()
    );
  }

  private ejecutarGuardar(): void {
    if (this.guardando) {
      return;
    }

    const datos: PersonaRegistro = {
      nombre: this.nuevaPersona.nombre.trim(),
      ap: this.nuevaPersona.ap.trim(),
      am: this.nuevaPersona.am.trim(),
      genero: this.nuevaPersona.genero,
      estado: this.nuevaPersona.estado,
      tipoper: this.nuevaPersona.tipoper,
      ci: this.nuevaPersona.ci as number,
      telefonos: this.nuevaPersona.telefonos
        .map(telefono => telefono.trim())
        .filter(telefono => telefono !== '')
    };

    const editando =
      this.modoEdicion && this.personaEditando !== null;

    const peticion = editando
      ? this.personaService.actualizarPersona(
          this.personaEditando!,
          datos
        )
      : this.personaService.crearPersona(datos);

    this.guardando = true;

    peticion.subscribe({
      next: (personaGuardada) => {
        const terminar = (avisoFoto: boolean) => {
          this.guardando = false;
          this.mostrarFormulario = false;

          this.mostrarMensajeModal(
            'Operación exitosa',
            editando
              ? 'La persona se actualizó correctamente.'
              : 'La persona se registró correctamente.'
          );

          if (avisoFoto) {
            this.mostrarMensajeModal(
              'Aviso',
              'La persona se guardó, pero no se pudo subir la foto.'
            );
          }

          this.reiniciarPaginacion();
          this.cargarPersonas();
        };

        if (this.fotoSeleccionada != null && personaGuardada?.codper) {
          const archivo = this.fotoSeleccionada;

          this.personaService
            .subirFoto(personaGuardada.codper, archivo)
            .subscribe({
              next: () => terminar(false),
              error: (error) => {
                console.error('Error al subir la foto:', error);
                terminar(true);
              }
            });
        } else {
          terminar(false);
        }
      },
      error: (error) => {
        this.guardando = false;
        console.error('Error al guardar persona:', error);

        const mensaje =
          typeof error?.error === 'string'
            ? error.error
            : 'No se pudo guardar la persona. Verifica la cédula, los teléfonos y los datos introducidos.';

        this.mostrarMensajeModal('Error', mensaje);
      }
    });
  }

  // B-4.3 Eliminar (baja lógica)
  solicitarBaja(persona: Persona): void {
    this.abrirConfirmacion(
      'Eliminar persona',
      '¿Está seguro de dar de baja a '
        + `${this.nombreCompleto(persona)}? `
        + 'La persona podrá habilitarse nuevamente.',
      () => this.ejecutarBaja(persona)
    );
  }

  private ejecutarBaja(persona: Persona): void {
    this.personaService.darDeBaja(persona.codper).subscribe({
      next: () => {
        this.mostrarMensajeModal(
          'Persona dada de baja',
          `${this.nombreCompleto(persona)} fue dada de baja correctamente.`
        );
        this.cargarPersonas();
      },
      error: (error) => {
        console.error('Error al dar de baja:', error);
        this.mostrarMensajeModal(
          'Error',
          'No se pudo dar de baja a la persona.'
        );
      }
    });
  }

  // B-4.4 Habilitar personas eliminadas
  solicitarAlta(persona: Persona): void {
    this.abrirConfirmacion(
      'Habilitar persona',
      `¿Desea habilitar nuevamente a ${this.nombreCompleto(persona)}?`,
      () => this.ejecutarAlta(persona)
    );
  }

  private ejecutarAlta(persona: Persona): void {
    this.personaService.habilitar(persona.codper).subscribe({
      next: () => {
        this.mostrarMensajeModal(
          'Persona habilitada',
          `${this.nombreCompleto(persona)} fue habilitada correctamente.`
        );
        this.cargarPersonas();
      },
      error: (error) => {
        console.error('Error al habilitar:', error);
        this.mostrarMensajeModal(
          'Error',
          'No se pudo habilitar a la persona.'
        );
      }
    });
  }

  // B-4 [8] Ver o imprimir los datos completos
  verDetalle(persona: Persona): void {
    this.detalle = null;
    this.cargandoDetalle = true;
    this.mostrarDetalle = true;

    this.personaService.obtenerPersonaCompleta(persona.codper).subscribe({
      next: (detalle) => {
        this.detalle = detalle;
        this.cargandoDetalle = false;
      },
      error: (error) => {
        console.error('Error al consultar el detalle:', error);
        this.cargandoDetalle = false;
        this.mostrarDetalle = false;
        this.mostrarMensajeModal(
          'Error',
          'No se pudieron obtener los datos completos de la persona.'
        );
      }
    });
  }

  imprimirDetalle(): void {
    window.print();
  }

  cerrarDetalle(): void {
    this.mostrarDetalle = false;
    this.detalle = null;
  }

  // B-4.5 / B-4.6 Datos de acceso
  abrirAcceso(persona: Persona): void {
    this.personaAcceso = persona;
    this.modoAcceso = persona.tieneUsuario ? 'editar' : 'crear';
    this.loginAcceso = persona.login ?? '';
    this.passwordAcceso = '';
    this.confirmarPasswordAcceso = '';
    this.guardandoAcceso = false;
    this.mostrarAcceso = true;

    if (persona.tieneUsuario) {
      this.usuarioService.obtenerPorPersona(persona.codper).subscribe({
        next: (usuario) => {
          this.loginAcceso = usuario.login;
          this.modoAcceso = 'editar';
        },
        error: () => {
          // Si no se encuentra, se permite asignar uno nuevo
          this.modoAcceso = 'crear';
          this.loginAcceso = '';
        }
      });
    }
  }

  cerrarAcceso(): void {
    if (this.guardandoAcceso) {
      return;
    }

    this.mostrarAcceso = false;
    this.personaAcceso = null;
  }

  solicitarGuardarAcceso(): void {
    if (this.personaAcceso == null || this.guardandoAcceso) {
      return;
    }

    const login = this.loginAcceso.trim();
    const password = this.passwordAcceso;

    if (this.modoAcceso === 'crear') {
      if (login.length < 3 || login.length > 15) {
        this.mostrarMensajeModal(
          'Usuario inválido',
          'El nombre de usuario debe tener entre 3 y 15 caracteres.'
        );
        return;
      }
    }

    if (password.length < 4) {
      this.mostrarMensajeModal(
        'Contraseña inválida',
        'La contraseña debe tener al menos 4 caracteres.'
      );
      return;
    }

    if (password !== this.confirmarPasswordAcceso) {
      this.mostrarMensajeModal(
        'Contraseñas distintas',
        'La contraseña y su confirmación deben coincidir.'
      );
      return;
    }

    this.abrirConfirmacion(
      'Datos de acceso',
      this.modoAcceso === 'crear'
        ? '¿Desea guardar el nombre de usuario y la contraseña de la persona?'
        : '¿Desea modificar la contraseña de la persona?',
      () => this.ejecutarGuardarAcceso()
    );
  }

  private ejecutarGuardarAcceso(): void {
    if (this.personaAcceso == null || this.guardandoAcceso) {
      return;
    }

    this.guardandoAcceso = true;

    const persona = this.personaAcceso;

    const peticion = this.modoAcceso === 'crear'
      ? this.usuarioService.crear({
          login: this.loginAcceso.trim(),
          password: this.passwordAcceso,
          codper: persona.codper
        })
      : this.usuarioService.modificarPassword(
          this.loginAcceso,
          this.passwordAcceso
        );

    peticion.subscribe({
      next: () => {
        this.guardandoAcceso = false;
        this.mostrarAcceso = false;
        this.personaAcceso = null;

        this.mostrarMensajeModal(
          'Operación exitosa',
          this.modoAcceso === 'crear'
            ? 'Los datos de acceso se guardaron correctamente.'
            : 'La contraseña se modificó correctamente.'
        );

        this.cargarPersonas();
      },
      error: (error) => {
        this.guardandoAcceso = false;
        console.error('Error al guardar datos de acceso:', error);

        const mensaje =
          typeof error?.error === 'string'
            ? error.error
            : 'No se pudieron guardar los datos de acceso.';

        this.mostrarMensajeModal('Error', mensaje);
      }
    });
  }

  // B-5 Ventana de diálogo general de confirmación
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

  // B-4 [9] Paginador de 15 elementos
  get personasFiltradas(): Persona[] {
    const texto = this.busquedaAplicada.trim().toLowerCase();

    return this.personas.filter(persona => {
      const nombreCompleto =
        `${persona.nombre} ${persona.ap} ${persona.am}`.toLowerCase();

      const coincideNombre =
        texto === '' || nombreCompleto.includes(texto);

      const coincideTipo =
        this.tipoSeleccionado === 'Todos' ||
        persona.tipoper === this.tipoSeleccionado;

      const coincideEstado =
        this.estadoSeleccionado === 'Todos' ||
        (this.estadoSeleccionado === 'Activos' && persona.estado === 1) ||
        (this.estadoSeleccionado === 'Bajas' && persona.estado !== 1);

      return coincideNombre && coincideTipo && coincideEstado;
    });
  }

  get personasPaginadas(): Persona[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;

    return this.personasFiltradas.slice(
      inicio,
      inicio + this.registrosPorPagina
    );
  }

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(
        this.personasFiltradas.length / this.registrosPorPagina
      )
    );
  }

  get primerRegistro(): number {
    if (this.personasFiltradas.length === 0) {
      return 0;
    }

    return (this.paginaActual - 1) * this.registrosPorPagina + 1;
  }

  get ultimoRegistro(): number {
    return Math.min(
      this.paginaActual * this.registrosPorPagina,
      this.personasFiltradas.length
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

  // B-4 [2] El filtro por nombre y apellidos se ejecuta con Enter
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
    this.tipoSeleccionado = 'Todos';
    this.estadoSeleccionado = 'Todos';
    this.reiniciarPaginacion();
  }

  // Utilidades de presentación
  nombreCompleto(persona: Persona): string {
    return [persona.nombre, persona.ap, persona.am]
      .filter(parte => parte != null && parte.trim() !== '')
      .join(' ');
  }

  etiquetaTipo(tipoper: string): string {
    if (tipoper === 'A') {
      return 'Administrativo';
    }

    if (tipoper === 'P') {
      return 'Público';
    }

    return tipoper;
  }

  etiquetaGenero(genero: string): string {
    if (genero === 'M') {
      return 'Masculino';
    }

    if (genero === 'F') {
      return 'Femenino';
    }

    return genero;
  }

  obtenerEstado(estado: number): string {
    return estado === 1 ? 'Activo' : 'Baja';
  }

  obtenerFoto(foto: string | null): string {
    if (!foto || foto.trim() === '') {
      return 'fotos/usuario-default.png';
    }

    return this.baseFotos + foto;
  }

  manejarErrorImagen(event: Event): void {
    const imagen = event.target as HTMLImageElement;
    imagen.onerror = null;
    imagen.src = 'fotos/usuario-default.png';
  }

  mostrarMensajeModal(titulo: string, mensaje: string): void {
    this.tituloMensaje = titulo;
    this.textoMensaje = mensaje;
    this.mostrarMensaje = true;
  }

  cerrarMensajeModal(): void {
    this.mostrarMensaje = false;
  }
}
