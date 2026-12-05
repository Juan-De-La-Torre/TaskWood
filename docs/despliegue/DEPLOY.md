# Despliegue en servidores gratuitos

Taskwood queda publicado con tres piezas gratuitas:

```
Navegador
   │  https://taskwood-ga10.netlify.app
   ▼
Netlify  ──(proxy /auth, /productos, /usuarios, /salud)──►  Render (API Express)
   frontend estático                                          │
                                                              ▼
                                                       MongoDB Atlas (M0)
```

- **Netlify** conserva la URL que ya está en las evidencias AA6 y AA7.
- **Render** ejecuta el backend y el frontend con el `Dockerfile` del repositorio.
- **MongoDB Atlas** guarda la base de datos en el nivel gratuito M0.

Todo el tráfico de la API entra por el mismo origen del sitio (`taskwood-ga10.netlify.app`), así que
`frontend/js/api.js` funciona sin cambios: usa rutas relativas.

> Los servicios gratuitos se suspenden por inactividad. La primera petición después de un rato
> puede tardar entre 30 y 60 segundos. Al final se explica cómo mantenerlo despierto.

---

## 1. MongoDB Atlas (base de datos)

1. Crea una cuenta en <https://cloud.mongodb.com> (puede ser con Google).
2. **Create a project** → nombre `Taskwood`.
3. **Create a cluster** → **M0 FREE** → proveedor **AWS** → región **us-east-1 (N. Virginia)**.
4. En **Database Access** → **Add New Database User**:
   - Usuario: `taskwood_app`
   - Contraseña: una larga y sin caracteres que rompan la URL (`@ : / ? #`); guárdala.
   - Rol: **Read and write to any database**.
5. En **Network Access** → **Add IP Address** → **Allow access from anywhere** (`0.0.0.0/0`).
   Es lo habitual en un plan gratuito porque Render no garantiza una IP fija.
6. En **Database** → **Connect** → **Drivers** → **Node.js** → copia la cadena:

   ```
   mongodb+srv://taskwood_app:TU_CLAVE@cluster0.xxxxx.mongodb.net/taskwood?retryWrites=true&w=majority
   ```

   Asegúrate de que termine en `/taskwood` (nombre de la base).

### Cargar el administrador inicial

En tu equipo, desde la carpeta `backend`:

```powershell
cd backend
$env:MONGODB_URI="mongodb+srv://taskwood_app:TU_CLAVE@cluster0.xxxxx.mongodb.net/taskwood?retryWrites=true&w=majority"
npm run seed
Remove-Item Env:MONGODB_URI
```

Debe imprimir `Administrador creado: admin@taskwood.com / 123456`. El script es idempotente: si lo
corres de nuevo, avisa que ya existe.

---

## 2. Render (API + frontend)

1. Crea una cuenta en <https://render.com> con **GitHub** y autoriza el repositorio.
2. **New** → **Blueprint** → selecciona `Juan-De-La-Torre/TaskWood`.
3. Render lee [`render.yaml`](../../render.yaml) y propone el servicio `taskwood-api` (plan free,
   Docker).
4. Cuando pida las variables:
   - `MONGODB_URI`: pega la cadena de Atlas.
   - `JWT_SECRET`: deja que Render la genere.
5. **Apply** y espera el primer build (5–10 minutos).
6. Comprueba la URL que te asigna, por ejemplo `https://taskwood-api.onrender.com`:

   ```powershell
   curl.exe https://taskwood-api.onrender.com/salud
   # {"estado":"ok","servicio":"Taskwood API"}
   ```

   Si Render te dio otro nombre, **anótalo**: hay que actualizarlo en el paso 3.

---

## 3. Netlify (frontend + proxy)

El sitio ya existe. Solo hay que hacer que las rutas de la API lleguen a Render.

### Opción A · el sitio está conectado al repositorio (recomendado)

El archivo [`netlify.toml`](../../netlify.toml) ya define la publicación de `frontend/` y las reglas
de proxy. Al hacer push, Netlify reconstruye y aplica los cambios.

Si la URL de Render es distinta de `https://taskwood-api.onrender.com`, edita `netlify.toml` y
`frontend/_redirects`, reemplaza el dominio y vuelve a hacer push.

### Opción B · el sitio se publicó arrastrando la carpeta

Vuelve a arrastrar la carpeta `frontend/` (incluye `_redirects`) a **Netlify → Deploys**. Netlify
lee las reglas del archivo `_redirects` en la raíz publicada.

### Opción C · sin tocar archivos

En **Site configuration → Redirects / rewrites**, agrega las reglas de `netlify.toml` una por una
(estado 200 y *force*).

### Verificar

```powershell
# El proxy debe responder JSON de la API, no un 404 de Netlify
curl.exe -X POST https://taskwood-ga10.netlify.app/auth/login `
  -H "Content-Type: application/json" `
  -d '{\"correo\":\"admin@taskwood.com\",\"password\":\"123456\"}'
```

Debe devolver un `token`. Luego abre <https://taskwood-ga10.netlify.app>, inicia sesión con
`admin@taskwood.com` / `123456` y prueba el inventario.

---

## 4. Mantener el servicio despierto

Render suspende el servicio tras ~15 minutos sin tráfico. Para que el video y la revisión del
instructor no encuentren la API dormida:

1. Crea una cuenta gratuita en <https://uptimerobot.com>.
2. **Add New Monitor** → HTTP(s) → URL `https://TU-SERVICIO.onrender.com/salud` → cada **5 minutos**.
3. Guarda. El monitor hace una petición y mantiene el contenedor caliente.

Alternativa: un cron gratuito en <https://cron-job.org> con la misma URL.

---

## 5. Lista de verificación del despliegue

- [ ] `GET https://TU-SERVICIO.onrender.com/salud` responde `200`.
- [ ] `POST https://taskwood-ga10.netlify.app/auth/login` responde `200` con `token`.
- [ ] El login del sitio publicado entra al inventario.
- [ ] El listado muestra productos y el estado **Stock Bajo**.
- [ ] Se puede crear un producto y aparece en la tabla.
- [ ] El cierre de sesión vuelve al login.
- [ ] El repositorio tiene `netlify.toml`, `render.yaml` y `docs/` versionados.

---

## 6. Problemas frecuentes

| Síntoma | Causa probable | Solución |
|---|---|---|
| `404 Ruta no encontrada` en `/auth/login` | Netlify no tiene las reglas de proxy | Revisa `netlify.toml` / `_redirects` o el panel de Netlify |
| `502` o tiempo de espera en el primer intento | El servicio de Render estaba dormido | Espera 60 s y recarga; configura UptimeRobot |
| `No fue posible conectar con MongoDB` en los logs | IP no permitida o cadena mal copiada | Atlas → Network Access `0.0.0.0/0`; revisa usuario y clave |
| `Token requerido` al listar productos | El login no guardó la sesión | Vuelve a iniciar sesión; revisa la consola del navegador |
| CORS bloqueado | `CORS_ORIGIN` distinto del sitio | En Render, `CORS_ORIGIN=https://taskwood-ga10.netlify.app` |
| El build de Render falla | Contexto o Dockerfile | Verifica que `Dockerfile` y `render.yaml` estén en la raíz |

---

## 7. Producción: buenas prácticas

- Cambia la contraseña del administrador después de la primera entrada. Hoy no hay pantalla de
  cambio de clave: se hace con un script o creando otro usuario administrador y desactivando el
  inicial (`PATCH /usuarios/:id` con `{"activo": false}`).
- No publiques el archivo `.env`; las variables van en el panel de Render y en Atlas.
- Rota `JWT_SECRET` si alguna vez se filtra.
- El plan gratuito de Atlas no incluye respaldos automáticos: exporta con `mongodump` cuando haya
  datos reales.
