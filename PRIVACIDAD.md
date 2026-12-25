# Política de privacidad

- **App:** Plantas de Luz (Android, `com.capitanchanclas.plantas`)
- **Responsable:** Cristian Chala
- **Contacto:** captainchala@gmail.com
- **Última actualización:** 25 de diciembre de 2026

Plantas de Luz es el catálogo de una tienda de plantas: los clientes ven las plantas y consultan por WhatsApp, y la administradora de la tienda publica el catálogo. La app no tiene publicidad, no usa herramientas de analítica ni de seguimiento y no vende ni comparte datos con fines comerciales.

## Si miras el catálogo

- **No necesitas cuenta.**
- **Favoritas:** se guardan solo en tu teléfono, como una lista de plantas marcadas. No se envían a ningún servidor y se borran al desinstalar la app.
- **Consultas por WhatsApp:** el nombre y el mensaje que escribes no pasan por nuestros servidores. La app abre WhatsApp con el texto listo y tú decides si lo envías; desde ahí rige la política de privacidad de WhatsApp.
- **Actualizaciones:** al abrirse, la app consulta a los servidores de [Expo](https://expo.dev/privacy) si hay una versión nueva y la descarga. Para eso envía la versión de la app y un identificador aleatorio de la instalación, que no está ligado a tu nombre ni a tu cuenta.
- **Datos técnicos:** al cargar o buscar en el catálogo, el servidor registra datos técnicos de la conexión (dirección IP, fecha y recurso pedido, que incluye lo que buscas), como cualquier sitio web.

## Si administras el catálogo

Solo la administradora de la tienda inicia sesión; la app no permite crear cuentas.

- **Usuario y contraseña:** viajan cifrados (HTTPS). En el servidor la contraseña se guarda solo como hash, y en el teléfono queda un token de sesión en el almacenamiento seguro del sistema.
- **Cámara y fotos:** la app pide estos permisos solo para fotografiar o elegir fotos de plantas. El servidor achica cada foto y le borra los metadatos, incluida la ubicación GPS, antes de guardarla. Las fotos guardadas se muestran públicamente en el catálogo.
- **Sugerir nombre:** si usas este botón, la foto, ya sin metadatos, se envía a [Pl@ntNet](https://my.plantnet.org/) para identificar la planta. Pl@ntNet la procesa según sus propios términos.

## Dónde y por cuánto tiempo

- El servidor corre en [Google Cloud](https://cloud.google.com/terms/cloud-privacy-notice), que también guarda las fotos. Los datos del catálogo y la cuenta de administración se guardan en una base de datos de [Supabase](https://supabase.com/privacy). Ambos están en Estados Unidos.
- Las plantas y sus fotos se mantienen mientras estén publicadas. Al borrar una planta o una foto, el archivo se elimina del servidor.
- Cada semana se guarda en Google Cloud una copia de respaldo de la base de datos, sin las fotos, y cada copia se borra a las 8 semanas. Lo que borres puede seguir hasta ese plazo en las copias anteriores.
- Los registros técnicos quedan en Google Cloud y se borran a los 30 días. Los anteriores al 25 de diciembre de 2026 están en [PythonAnywhere](https://www.pythonanywhere.com/privacy/), el servidor anterior, que los conserva según su propia política.
- Expo, que entrega las actualizaciones de la app, procesa el identificador de instalación según su propia política.

## Tus derechos

Puedes pedir acceso, corrección o eliminación de tus datos escribiendo al contacto de arriba (para eliminarlos, sigue los pasos de la sección siguiente), conforme a la Ley N° 19.628 sobre protección de datos personales y sus modificaciones.

## Eliminar tus datos

Para pedir que se borren tus datos de Plantas de Luz:

1. Escribe a captainchala@gmail.com con el asunto «Eliminar mis datos - Plantas de Luz».
2. Si administras el catálogo, indica tu nombre de usuario. Si eres cliente, indica qué quieres borrar.
3. Te confirmamos por correo cuando esté hecho.

Qué se borra y qué se conserva:

- **Cuenta de administración:** se borran el usuario, su contraseña y su sesión. Las plantas y fotos que publicó son el catálogo de la tienda; se borran también si lo pides.
- **Clientes:** la app no guarda en el servidor datos que te identifiquen. Tus favoritas están solo en tu teléfono: las borras quitándolas o desinstalando la app.
- **Registros técnicos** (IP, fecha y recurso pedido, incluidas las búsquedas): no se pueden borrar por persona; se borran solos a los 30 días (los anteriores al 25 de diciembre de 2026, según la política de PythonAnywhere).

## Menores de edad

La app no está dirigida a menores de edad ni recopila datos de ellos a sabiendas.

## Cambios

Si esta política cambia, se publica aquí con una nueva fecha de actualización.
