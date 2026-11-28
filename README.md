# ProyectoBeta — Gestión de Bibliotecas

Frontend Angular 20 + backend Spring Boot del proyecto **Gestión de Bibliotecas**
(Taller I, UAUAJMS 2026).

## Requisitos

- Node.js 20+ y npm
- Java 25 y Maven (se incluye `mvnw`)
- PostgreSQL 18 con la base de datos `BibliotecaBeta`

## Backend (`C:\Users\Eren43\eclipse-workspace\Beta`)

1. Configurar la conexión en `src/main/resources/application.properties`
   (por defecto `localhost:5432/BibliotecaBeta`, usuario `postgres`).
2. Crear las tablas que faltaban del modelo de datos:

   ```bash
   psql -h localhost -U postgres -d BibliotecaBeta -f src/main/resources/db/ddl_biblioteca.sql
   ```

3. Cargar roles, menús y procesos iniciales (incluye las opciones de los
   catálogos):

   ```bash
   psql -h localhost -U postgres -d BibliotecaBeta -f src/main/resources/db/seed_catalogos.sql
   ```

4. Ejecutar:

   ```bash
   ./mvnw spring-boot:run
   ```

   El servidor queda en `http://localhost:8043`. Las fotos se sirven desde
   `Beta/fotos/`.

## Frontend (`ProyectoBeta`)

```bash
npm install
npm start
```

La aplicación queda en `http://localhost:4200`.

## Pantallas implementadas

| Pantalla PDF | Descripción | Ruta |
|---|---|---|
| B-1 | Estructura general del sitio (logo, menú, contenidos, usuario, fecha, selector de roles) | `/` |
| B-2 | Conjunto de menús por rol | `/` |
| B-3 / B-3.1 | Conectarse / autenticación | modal del usuario |
| B-3.2 | Modificar foto del usuario | modal del usuario |
| B-4 | Gestión de usuarios/personas | `/personas` |
| B-4.1 – B-4.6 | Adicionar, modificar, eliminar, habilitar y datos de acceso | `/personas` |
| B-5 | Ventana de diálogo de confirmación | todas las gestiones |
| B-6 | Gestión de Áreas | `/areas` |
| B-7 | Gestión de Editoriales | `/editoriales` |
| B-8 | Gestión de Tipos | `/tipos` |
| B-9 | Gestión de Autores | `/autores` |

Las tablas `TEXTOS`, `TIPOTEX`, `EJEMPLARES`, `ESCRIBEN`, `MPRESTAMO`,
`DPRESTAMO`, `MDEVOL` y `DDEVOL` ya forman parte del esquema
(`ddl_biblioteca.sql`), pero el PDF no define pantallas para ellas en esta
entrega.
