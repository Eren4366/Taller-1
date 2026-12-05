import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, Observable } from 'rxjs';

import { Persona, PersonaService } from '../../core/services/persona.service';
import {
  Menu,
  MePro,
  Proceso,
  Rol,
  RolMe,
  RolUsu,
  SeguridadService,
  Usuario
} from '../../core/services/seguridad.service';
import { RespuestaApi } from '../../core/models/respuesta-api';
import { IconComponent } from '../../shared/icon/icon.component';

interface Objetivo {
  id: string | number;
  nombre: string;
  detalle: string;
}

interface ItemAsignado {
  id: number;
  nombre: string;
  detalle: string;
}

type ModoAsignacion = 'procesos' | 'menus' | 'roles';

/**
 * B-17 Asignar procesos a un menu, B-18 asignar menus a un rol
 * y B-19 asignar roles a un usuario.
 */
@Component({
  selector: 'app-asignaciones',
  standalone: true,
  imports: [FormsModule, IconComponent],
  templateUrl: './asignaciones.component.html',
  styleUrls: ['../catalogos/catalogo.css'],
  styles: [`
    .disposicion {
      display: grid;
      grid-template-columns: 300px 1fr;
      gap: 18px;
      align-items: start;
    }

    .panel {
      background: white;
      border: 1px solid #dce2e8;
      border-radius: 8px;
      overflow: hidden;
    }

    .panel-titulo {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 14px;
      background: #f0f3f7;
      border-bottom: 1px solid #e5e9ee;
      color: #344054;
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .lista-objetivos {
      max-height: 520px;
      overflow-y: auto;
    }

    .objetivo {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 14px;
      border-bottom: 1px solid #eef1f5;
      cursor: pointer;
    }

    .objetivo:hover {
      background: #f8fafc;
    }

    .objetivo.seleccionado {
      background: #e8f0fb;
    }

    .objetivo input {
      margin-top: 3px;
      width: 16px;
      height: 16px;
    }

    .objetivo .datos {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .objetivo small {
      color: #687585;
    }

    .columnas {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .items {
      min-height: 220px;
      max-height: 380px;
      overflow-y: auto;
    }

    .item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 12px;
      border-bottom: 1px solid #eef1f5;
    }

    .item .datos {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .item strong {
      color: #344054;
      font-size: 14px;
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .item small {
      color: #687585;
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
      white-space: nowrap;
    }

    .btn-mini.quitar {
      background: #b42318;
    }

    .pie-panel {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      border-top: 1px solid #e5e9ee;
      background: #fbfcfd;
      font-size: 13px;
      color: #687585;
    }

    .nota {
      margin: 0 0 16px;
      color: #687585;
      font-size: 14px;
    }

    @media (max-width: 980px) {
      .disposicion {
        grid-template-columns: 1fr;
      }

      .columnas {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AsignacionesComponent implements OnInit {

  modo: ModoAsignacion = 'procesos';

  roles: Rol[] = [];
  menus: Menu[] = [];
  procesos: Proceso[] = [];
  usuarios: Usuario[] = [];
  personas: Persona[] = [];

  mepro: MePro[] = [];
  rolme: RolMe[] = [];
  rolusu: RolUsu[] = [];

  cargando = true;
  guardando = false;

  filtroObjetivo = '';
  filtroItem = '';

  seleccionado: string | number | null = null;

  paginaAsignados = 1;
  paginaNoAsignados = 1;
  registrosPorPagina = 10;

  mostrarMensaje = false;
  tituloMensaje = '';
  textoMensaje = '';

  constructor(
    private seguridadService: SeguridadService,
    private personaService: PersonaService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const modo = this.route.snapshot.data['modo'];

    if (modo === 'menus' || modo === 'roles') {
      this.modo = modo;
    } else {
      this.modo = 'procesos';
    }

    this.cargarTodo();
  }

  get titulo(): string {
    if (this.modo === 'menus') {
      return 'Asignar menus a un rol';
    }
    if (this.modo === 'roles') {
      return 'Asignar roles a un usuario';
    }
    return 'Asignar procesos a un menu';
  }

  get descripcion(): string {
    if (this.modo === 'menus') {
      return 'Seleccione un rol y asigne los menus que podra ver.';
    }
    if (this.modo === 'roles') {
      return 'Seleccione un usuario y asigne los roles que tendra.';
    }
    return 'Seleccione un menu y asigne los procesos que contendra.';
  }

  get etiquetaObjetivo(): string {
    if (this.modo === 'menus') {
      return 'Roles';
    }
    if (this.modo === 'roles') {
      return 'Usuarios';
    }
    return 'Menus';
  }

  get etiquetaItems(): string {
    if (this.modo === 'menus') {
      return 'Menus';
    }
    if (this.modo === 'roles') {
      return 'Roles';
    }
    return 'Procesos';
  }

  cargarTodo(): void {
    this.cargando = true;

    forkJoin({
      roles: this.seguridadService.listarRoles(),
      menus: this.seguridadService.listarMenus(),
      procesos: this.seguridadService.listarProcesos(),
      usuarios: this.seguridadService.listarUsuarios(),
      mepro: this.seguridadService.listarMePro(),
      rolme: this.seguridadService.listarRolMe(),
      rolusu: this.seguridadService.listarRolUsu(),
      personas: this.personaService.listarPersonas()
    }).subscribe({
      next: (datos) => {
        this.roles = datos.roles;
        this.menus = datos.menus;
        this.procesos = datos.procesos;
        this.usuarios = datos.usuarios;
        this.mepro = datos.mepro;
        this.rolme = datos.rolme;
        this.rolusu = datos.rolusu;
        this.personas = datos.personas;
        this.cargando = false;
        this.seleccionarPrimero();
      },
      error: (error) => {
        this.cargando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(
            error,
            'No se pudieron cargar los datos de las asignaciones.'
          )
        );
      }
    });
  }

  private seleccionarPrimero(): void {
    const objetivos = this.objetivosFiltrados;

    if (objetivos.length === 0) {
      this.seleccionado = null;
      return;
    }

    if (!objetivos.some(objetivo => objetivo.id === this.seleccionado)) {
      this.seleccionado = objetivos[0].id;
    }

    this.reiniciarPaginas();
  }

  get objetivos(): Objetivo[] {
    if (this.modo === 'menus') {
      return this.roles.map(rol => ({
        id: rol.codr,
        nombre: rol.nombre,
        detalle: rol.estado === 1 ? 'Activo' : 'Baja'
      }));
    }

    if (this.modo === 'roles') {
      return this.usuarios.map(usuario => ({
        id: usuario.login,
        nombre: usuario.login,
        detalle: this.nombreDeUsuario(usuario)
      }));
    }

    return this.menus.map(menu => ({
      id: menu.codm,
      nombre: menu.nombre,
      detalle: menu.estado === 1 ? 'Activo' : 'Baja'
    }));
  }

  get objetivosFiltrados(): Objetivo[] {
    const texto = this.filtroObjetivo.trim().toLowerCase();

    if (texto === '') {
      return this.objetivos;
    }

    return this.objetivos.filter(objetivo =>
      objetivo.nombre.toLowerCase().includes(texto)
      || objetivo.detalle.toLowerCase().includes(texto)
    );
  }

  get items(): ItemAsignado[] {
    if (this.modo === 'menus') {
      return this.menus.map(menu => ({
        id: menu.codm,
        nombre: menu.nombre,
        detalle: menu.estado === 1 ? 'Activo' : 'Baja'
      }));
    }

    if (this.modo === 'roles') {
      return this.roles.map(rol => ({
        id: rol.codr,
        nombre: rol.nombre,
        detalle: rol.estado === 1 ? 'Activo' : 'Baja'
      }));
    }

    return this.procesos.map(proceso => ({
      id: proceso.codp,
      nombre: proceso.nombre,
      detalle: proceso.enlace
    }));
  }

  get itemsFiltrados(): ItemAsignado[] {
    const texto = this.filtroItem.trim().toLowerCase();

    if (texto === '') {
      return this.items;
    }

    return this.items.filter(item =>
      item.nombre.toLowerCase().includes(texto)
      || item.detalle.toLowerCase().includes(texto)
    );
  }

  get asignados(): ItemAsignado[] {
    const ids = this.idsAsignados();
    return this.itemsFiltrados.filter(item => ids.has(item.id));
  }

  get noAsignados(): ItemAsignado[] {
    const ids = this.idsAsignados();
    return this.itemsFiltrados.filter(item => !ids.has(item.id));
  }

  get asignadosPaginados(): ItemAsignado[] {
    return this.paginar(this.asignados, this.paginaAsignados);
  }

  get noAsignadosPaginados(): ItemAsignado[] {
    return this.paginar(this.noAsignados, this.paginaNoAsignados);
  }

  get totalPaginasAsignados(): number {
    return this.totalPaginasDe(this.asignados);
  }

  get totalPaginasNoAsignados(): number {
    return this.totalPaginasDe(this.noAsignados);
  }

  private paginar(items: ItemAsignado[], pagina: number): ItemAsignado[] {
    const inicio = (pagina - 1) * this.registrosPorPagina;
    return items.slice(inicio, inicio + this.registrosPorPagina);
  }

  private totalPaginasDe(items: ItemAsignado[]): number {
    return Math.max(
      1,
      Math.ceil(items.length / this.registrosPorPagina)
    );
  }

  private idsAsignados(): Set<number> {
    const ids = new Set<number>();

    if (this.seleccionado == null) {
      return ids;
    }

    if (this.modo === 'menus') {
      const codr = Number(this.seleccionado);
      this.rolme
        .filter(relacion => relacion.codr === codr)
        .forEach(relacion => ids.add(relacion.codm));
      return ids;
    }

    if (this.modo === 'roles') {
      const login = String(this.seleccionado);
      this.rolusu
        .filter(relacion => relacion.login === login)
        .forEach(relacion => ids.add(relacion.codr));
      return ids;
    }

    const codm = Number(this.seleccionado);
    this.mepro
      .filter(relacion => relacion.codm === codm)
      .forEach(relacion => ids.add(relacion.codp));

    return ids;
  }

  seleccionarObjetivo(objetivo: Objetivo): void {
    this.seleccionado = objetivo.id;
    this.reiniciarPaginas();
  }

  cambiarObjetivo(): void {
    this.seleccionarPrimero();
  }

  aplicarFiltros(): void {
    this.reiniciarPaginas();
  }

  limpiarFiltros(): void {
    this.filtroObjetivo = '';
    this.filtroItem = '';
    this.reiniciarPaginas();
  }

  cambiarPaginaAsignados(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginasAsignados) {
      this.paginaAsignados = pagina;
    }
  }

  cambiarPaginaNoAsignados(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginasNoAsignados) {
      this.paginaNoAsignados = pagina;
    }
  }

  asignar(item: ItemAsignado): void {
    if (this.seleccionado == null || this.guardando) {
      return;
    }

    this.guardando = true;

    const peticion: Observable<RespuestaApi<unknown>> = this.modo === 'menus'
      ? this.seguridadService.asignarMenu(
        Number(this.seleccionado),
        item.id
      )
      : this.modo === 'roles'
        ? this.seguridadService.asignarRol(
          String(this.seleccionado),
          item.id
        )
        : this.seguridadService.asignarProceso(
          Number(this.seleccionado),
          item.id
        );

    peticion.subscribe({
      next: (respuesta) => {
        this.mostrarMensajeModal(respuesta.titulo, respuesta.mensaje);
        this.recargarAsignaciones();
      },
      error: (error) => {
        this.guardando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo realizar la asignacion.')
        );
      }
    });
  }

  quitar(item: ItemAsignado): void {
    if (this.seleccionado == null || this.guardando) {
      return;
    }

    this.guardando = true;

    const peticion: Observable<RespuestaApi<unknown>> = this.modo === 'menus'
      ? this.seguridadService.quitarMenu(
        Number(this.seleccionado),
        item.id
      )
      : this.modo === 'roles'
        ? this.seguridadService.quitarRol(
          String(this.seleccionado),
          item.id
        )
        : this.seguridadService.quitarProceso(
          Number(this.seleccionado),
          item.id
        );

    peticion.subscribe({
      next: (respuesta) => {
        this.mostrarMensajeModal(respuesta.titulo, respuesta.mensaje);
        this.recargarAsignaciones();
      },
      error: (error) => {
        this.guardando = false;
        this.mostrarMensajeModal(
          'Error',
          this.mensajeDeError(error, 'No se pudo quitar la asignacion.')
        );
      }
    });
  }

  private recargarAsignaciones(): void {
    forkJoin({
      mepro: this.seguridadService.listarMePro(),
      rolme: this.seguridadService.listarRolMe(),
      rolusu: this.seguridadService.listarRolUsu()
    }).subscribe({
      next: (datos) => {
        this.mepro = datos.mepro;
        this.rolme = datos.rolme;
        this.rolusu = datos.rolusu;
        this.guardando = false;
        this.reiniciarPaginas();
      },
      error: () => {
        this.guardando = false;
        this.cargarTodo();
      }
    });
  }

  private reiniciarPaginas(): void {
    this.paginaAsignados = 1;
    this.paginaNoAsignados = 1;
  }

  nombreDeUsuario(usuario: Usuario): string {
    const persona = this.personas.find(p => p.codper === usuario.codper);

    if (persona == null) {
      return 'Usuario ' + usuario.codper;
    }

    return `${persona.nombre} ${persona.ap} ${persona.am}`.trim();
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
