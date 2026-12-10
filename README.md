# Aplicación de Recetas

Proyecto final. Aplicación móvil para ver, buscar y administrar recetas de cocina, con tres tipos de usuario y acceso con correo o con servicios externos.

## Tecnologías

| Parte | Tecnología |
|---|---|
| App (frontend) | React Native + Expo |
| Servidor (backend) | Node.js + Express (API REST) |
| Base de datos | PostgreSQL, alojada en Supabase |
| Autenticación | JWT (token de 2 horas), bcrypt para contraseñas y OAuth2 para Google, GitHub y Discord |

## Dónde está cada pieza

| Pieza | Dónde está |
|---|---|
| Base de datos | Supabase |
| Servidor (API) | Render |
| App en el celular | APK de Android para instalar; Expo Go para probar |
| App en la computadora | Versión web (Expo para web), publicada en Netlify |

La app (en el celular o en el navegador) se conecta por internet al servidor y este a la base, así que funciona desde cualquier red sin depender de la computadora de desarrollo. Como el servidor no guarda sesiones (cada pedido lleva su token), varios usuarios pueden usarlo a la vez desde distintos dispositivos. El plan gratuito de Render se duerme tras unos minutos sin uso: el primer pedido puede tardar hasta un minuto.

## Roles y permisos

| Rol | id_rol | Permisos |
|---|---|---|
| Usuario | 1 | Ver y buscar recetas aprobadas, marcar favoritas, descargar el PDF de una receta |
| Cocinero | 2 | Lo anterior + crear recetas (quedan **pendientes** hasta que un administrador las apruebe), editar y eliminar **solo las suyas** |
| Administrador | 3 | Todo lo anterior + aprobar recetas, editar/eliminar cualquier receta y administrar usuarios (cambiar rol, eliminar) |

Quien se registra siempre queda con rol 1, sea por correo o por un servicio externo. Solo un administrador puede cambiar roles.

## Funciones

- Inicio de sesión con correo y contraseña, o con Google, GitHub y Discord (OAuth2).
- Registro de usuarios con validaciones.
- Recetas con nombre, ingredientes, preparación e imagen opcional (por enlace; si no hay, se muestra el logo).
- Moderación: la receta de un cocinero la ve solo su autor y los administradores hasta que se aprueba.
- Buscador con sugerencias mientras se escribe, corrección de errores de tipeo ("¿Quisiste decir...?"), recetas relacionadas y aviso cuando no hay resultados.
- Versión web para la computadora, con las recetas en varias columnas en pantallas anchas.
- Los datos se actualizan solos cada 15 segundos: lo que hace un usuario (por ejemplo, el administrador aprobando una receta) lo ve otro en su dispositivo sin volver a entrar.
- Favoritos guardados en la base de datos.
- Descarga de la receta en PDF.
- Modo claro y oscuro, y diseño adaptable a distintos tamaños de pantalla.
- Panel de administración de usuarios.

## Estructura del proyecto

```
ProyectoFinalRecetas/
├── backend/                      Servidor (en Render)
│   ├── server.js                 Arranca Express y registra las rutas
│   ├── config/db.js              Conexión a PostgreSQL (Supabase o local)
│   ├── config/origenes.js        Direcciones de la versión web permitidas
│   ├── middleware/auth.js        verificarToken y verificarRol
│   ├── middleware/cors.js        Permite que la versión web use la API
│   ├── routes/                   auth, recipes, favorites, users, oauth
│   └── controllers/              authController, recipeController,
│                                 favoriteController, userController,
│                                 oauthController
└── fronted/                      App móvil (Expo)
    ├── App.js                    Estado, acciones y las dos pantallas
    ├── config.js                 Dirección del servidor
    ├── theme.js                  Colores del modo claro y oscuro
    ├── services/                 api.js (todos los pedidos al servidor)
    │                             y loginSocial.js (acceso con servicios externos)
    ├── utils/                    recetaPdf.js (PDF), buscador.js (búsqueda
    │                             con tolerancia a errores), alerta.js (avisos
    │                             para celular y web)
    ├── components/               LoginForm, RecipeCard, RecipeForm,
    │                             RecipeEditForm, UserAdminPanel, AppTitle,
    │                             BuscadorRecetas
    └── assets/                   Logo e íconos
```

## Base de datos

Cuatro tablas relacionadas, en tercera forma normal:

- `roles` (id_rol, nombre)
- `usuarios` (id_usuario, nombre, correo único, contraseña encriptada, id_rol → roles)
- `recetas` (id_receta, nombre, descripcion, ingredientes, imagen, aprobada, id_usuario → usuarios)
- `favoritos` (id_favorito, id_usuario → usuarios, id_receta → recetas; único por par, borra en cascada)

Las columnas `imagen`, `ingredientes` y `aprobada` se agregaron con:

```sql
ALTER TABLE recetas ADD COLUMN IF NOT EXISTS imagen TEXT;
ALTER TABLE recetas ADD COLUMN IF NOT EXISTS ingredientes TEXT;
ALTER TABLE recetas ADD COLUMN IF NOT EXISTS aprobada BOOLEAN NOT NULL DEFAULT FALSE;
```

## API principal

| Método | Ruta | Quién |
|---|---|---|
| POST | `/api/auth/register` | Público |
| POST | `/api/auth/login` | Público |
| GET | `/api/auth/:servicio` y `/api/auth/:servicio/callback` | Público (acceso con google, github o discord) |
| GET | `/api/auth/me` | Con token |
| GET | `/api/recipes` | Con token (cada rol ve lo que le corresponde) |
| POST | `/api/recipes` | Cocinero, Admin |
| PUT / DELETE | `/api/recipes/:id` | Cocinero (solo suyas), Admin |
| PUT | `/api/recipes/:id/aprobar` | Solo Admin |
| GET / PUT / DELETE | `/api/users` | Solo Admin |
| POST / GET / DELETE | `/api/favorites` | Con token |

## Seguridad

- Contraseñas guardadas con bcrypt, nunca en texto plano.
- Consultas SQL parametrizadas (`$1, $2`) contra inyección SQL.
- Permisos controlados en el servidor (`verificarRol` y el filtro por dueño en el controller), no solo ocultando botones en la app.
- El autor de una receta sale del token, no de lo que envía el cliente.
- Acceso con servicios externos: el servidor solo acepta volver a direcciones de la app (APK, Expo Go o la versión web autorizada), firma el valor `state` para que no se pueda alterar y exige que el correo del servicio esté verificado.
- La versión web solo puede usar la API si su dirección está autorizada en el servidor (variable `WEB_APP_URL`).
- Secretos (contraseña de la base, clave de los tokens y claves de cada servicio) en variables de entorno, fuera del código.
- Seguridad a nivel de fila (RLS) activada en las tablas de Supabase.

## Variables de entorno del servidor (Render)

| Variable | Para qué sirve |
|---|---|
| `DATABASE_URL` | Conexión a la base de datos en Supabase |
| `JWT_SECRET` | Clave con la que se firman los tokens |
| `BACKEND_URL` | Dirección pública del servidor (para el acceso con servicios externos) |
| `DISCORD_CLIENT_ID` y `DISCORD_CLIENT_SECRET` | Datos de la aplicación creada en Discord |
| `GITHUB_CLIENT_ID` y `GITHUB_CLIENT_SECRET` | Datos de la OAuth App creada en GitHub |
| `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` | Datos del cliente creado en Google Cloud |
| `WEB_APP_URL` | Dirección donde está publicada la versión web (por ejemplo `https://recetas-app.netlify.app`) |

## Cómo ejecutarlo

**Usando la nube (la forma normal):**

1. En `fronted/config.js`, dejar la dirección del servidor en Render.
2. Instalar y arrancar:
   ```
   cd fronted
   npm install
   npx.cmd expo start
   ```
3. Escanear el QR con Expo Go, o instalar el APK en un celular Android.

**Todo en la computadora (desarrollo):**

1. Tener PostgreSQL con la base `recetas_db`.
2. En `backend/` crear un archivo `.env`:
   ```
   DB_PASSWORD=tu_contraseña
   JWT_SECRET=una_clave_larga_y_secreta
   ```
3. Arrancar el servidor: `cd backend`, `npm install`, `node server.js`.
4. En `fronted/config.js` poner la IP de la computadora (se ve con `ipconfig`) y el puerto 4000.

## Versión web

La misma app corre en el navegador. Para generarla y publicarla:

```
cd fronted
npx.cmd expo install react-dom react-native-web @expo/metro-runtime
npx.cmd expo export --platform web
```

Esto crea la carpeta `dist`, que se sube a un hosting (por ejemplo Netlify). La dirección resultante se carga en la variable `WEB_APP_URL` del servidor en Render, para que el navegador pueda usar la API.

## Generar el APK

```
cd fronted
eas build --platform android --profile preview
```

El resultado es un instalador `.apk` para Android (el perfil `preview` está definido en `eas.json`).

## Pendiente / mejoras futuras

- Subir una foto desde la galería del celular, guardándola en Supabase Storage.
- Separar `App.js` en pantallas más chicas.
