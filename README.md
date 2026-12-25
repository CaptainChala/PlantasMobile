# Plantas Mobile

App (Expo + React Native + TypeScript) del catálogo de plantas de mi mamá. Los clientes miran y consultan por WhatsApp; ella administra el catálogo desde el mismo teléfono. La API es la de Django del repo [CatalogoPlantas](https://github.com/CaptainChala/CatalogoPlantas).

**Clientes:** lista con scroll infinito, buscador, detalle con galería, favoritas guardadas en el teléfono y consulta por WhatsApp.
**Administradora** (botón «Administrar»): crear, editar y borrar plantas, con fotos de la cámara o la galería.

| Pieza | Tecnología |
|---|---|
| App | Expo SDK 58, React Native 0.88, expo-router (navegación por archivos) |
| Datos | TanStack Query + `fetch` |
| Validación | Zod |
| Guardado local | AsyncStorage (favoritas), SecureStore (token de sesión) |
| Fotos | expo-image-picker y `File` de expo-file-system |
| Tests | Jest + jest-expo + React Native Testing Library |

## Cómo está armado

```
src/
  app/            pantallas (cada archivo es una ruta)
    index         lista, buscador y accesos
    favorites     favoritas
    login         entrada de la administradora
    plant/[id]    detalle + consulta
    plant/form    crear y editar
  api/plants.ts   todo lo que habla con la API
  hooks/          useSession, useFavorites, useDebounced
  lib/            Zod, formato, configuración
  components/     fila, corazón, formulario de consulta, piezas de UI
```

Decisiones:

- **Reintento sin duplicados** (`plant/form.tsx`): planta y fotos son peticiones distintas. Si falla la foto 2, guardar de nuevo edita la planta ya creada y sube solo lo que faltaba. Hay un test.
- **Token en SecureStore**, no en AsyncStorage: va cifrado. Las favoritas no son secretas.
- **Las favoritas guardan solo ids**: precio y stock siempre vienen de la API.
- **La búsqueda la hace el servidor**: la app solo tiene las páginas cargadas, filtrar ahí escondería plantas.
- **Zod en la app y validación en Django**: la app ayuda a quien escribe; la que protege es la API.
- **Las fotos se limpian en el servidor**: se achican, se enderezan y pierden el GPS.

## Empezar

Necesitas Node, pnpm y la API del repo `CatalogoPlantas` corriendo. Luego: `pnpm install`, copia `.env.example` a `.env` con la IP de tu PC (el celular y el PC en el mismo Wi-Fi) y `pnpm start`.

Rutina diaria: `.\levantar-api.ps1` en una terminal y `pnpm start` en otra. Comandos útiles: `pnpm test` · `pnpm typecheck` · `pnpm lint`.

Antes de usarla de verdad: pon `EXPO_PUBLIC_WHATSAPP_NUMBER` en `.env`. Sin número, la app no muestra el formulario de consulta.
El usuario de «Administrar» es el de Django: `python manage.py createsuperuser` en el backend.

## Build con EAS

Los perfiles están en `eas.json`: `preview` (APK para instalar directo en el celular) y `production` (AAB para Google Play):

```powershell
npm i -g eas-cli
eas login
eas init                       # liga el proyecto a tu cuenta (escribe el projectId en app.json)
eas env:set --environment preview --name EXPO_PUBLIC_API_URL --value https://TU-API --visibility plaintext
eas env:set --environment preview --name EXPO_PUBLIC_WHATSAPP_NUMBER --value 569XXXXXXXX --visibility plaintext
eas build --profile preview --platform android
```

- **Tu `.env` no viaja al build**: está en `.gitignore`. Las variables van en EAS (`eas env:set`); repite los comandos con `--environment production` para ese perfil.
- **La API tiene que ser HTTPS**: un APK de release bloquea `http://` por defecto, así que con `http://192.168.1.5:8000` la app instalada no carga nada. Primero publica el backend.
- El `android.package` es `com.capitanchanclas.plantas` (en `app.json`). Una vez subido a Google Play ya no se puede cambiar.
- Un build de preview **no** es publicar en la tienda.

### Actualizaciones OTA (EAS Update)

Cada perfil compila con su canal (`development`, `preview`, `production`). Un cambio solo de JavaScript, o de una variable `EXPO_PUBLIC_*`, llega a los celulares sin build nueva ni revisión de Google Play:

```powershell
eas update --channel production --environment production --message "Qué cambia"
```

- La app busca la actualización al abrirse, la baja en segundo plano y la aplica **la siguiente vez que se abre**.
- `runtimeVersion` sigue a `version` de `app.json`. Si cambias algo nativo (agregar o actualizar un módulo nativo, permisos, ícono, `app.json`), sube `version` y haz una build nueva: las builds viejas dejan de recibir updates hechos para la nueva.
- `--environment` es obligatorio: toma las variables de ese entorno de EAS, no de tu `.env`.

## Estado

- **API publicada con HTTPS** en Google Cloud Run, con la base en Supabase: [plantas-api-974576079937.us-central1.run.app/api/plants/](https://plantas-api-974576079937.us-central1.run.app/api/plants/).
- **Build de producción en la prueba interna de Google Play**, con actualizaciones OTA por el canal `production`.
- **Siguiente paso:** prueba cerrada en Google Play. Una cuenta de desarrollador personal nueva necesita 12 testers durante 14 días antes de pedir acceso a producción.
