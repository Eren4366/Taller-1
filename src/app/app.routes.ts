import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { GestionPersonasComponent } from './features/personas/gestion-personas.component';
import { GestionAreasComponent } from './features/catalogos/gestion-areas.component';
import { GestionEditorialesComponent } from './features/catalogos/gestion-editoriales.component';
import { GestionTiposComponent } from './features/catalogos/gestion-tipos.component';
import { GestionAutoresComponent } from './features/catalogos/gestion-autores.component';
import { InicioComponent } from './features/inicio/inicio.component';
import { GestionTextosComponent } from './features/biblioteca/gestion-textos.component';
import { GestionEjemplaresComponent } from './features/biblioteca/gestion-ejemplares.component';
import { GestionPrestamosComponent } from './features/biblioteca/gestion-prestamos.component';
import { GestionDevolucionesComponent } from './features/biblioteca/gestion-devoluciones.component';
import { AnulacionDevolucionesComponent } from './features/biblioteca/anulacion-devoluciones.component';
import { BusquedaDigitalComponent } from './features/biblioteca/busqueda-digital.component';
import { GestionRolesComponent } from './features/seguridad/gestion-roles.component';
import { GestionMenusComponent } from './features/seguridad/gestion-menus.component';
import { AsignacionesComponent } from './features/seguridad/asignaciones.component';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: '',
        component: InicioComponent
      },
      {
        path: 'personas',
        component: GestionPersonasComponent
      },
      {
        path: 'areas',
        component: GestionAreasComponent
      },
      {
        path: 'editoriales',
        component: GestionEditorialesComponent
      },
      {
        path: 'tipos',
        component: GestionTiposComponent
      },
      {
        path: 'autores',
        component: GestionAutoresComponent
      },
      {
        path: 'textos',
        component: GestionTextosComponent
      },
      {
        path: 'ejemplares',
        component: GestionEjemplaresComponent
      },
      {
        path: 'prestamos',
        component: GestionPrestamosComponent
      },
      {
        path: 'devoluciones',
        component: GestionDevolucionesComponent
      },
      {
        path: 'anulaciones',
        component: AnulacionDevolucionesComponent
      },
      {
        path: 'busqueda',
        component: BusquedaDigitalComponent
      },
      {
        path: 'roles',
        component: GestionRolesComponent
      },
      {
        path: 'menus',
        component: GestionMenusComponent
      },
      {
        path: 'asignar-procesos',
        component: AsignacionesComponent,
        data: { modo: 'procesos' }
      },
      {
        path: 'asignar-procesos',
        component: AsignacionesComponent,
        data: { modo: 'procesos' }
      },
      {
        path: 'asignar-menus',
        component: AsignacionesComponent,
        data: { modo: 'menus' }
      },
      {
        path: 'asignar-roles',
        component: AsignacionesComponent,
        data: { modo: 'roles' }
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
