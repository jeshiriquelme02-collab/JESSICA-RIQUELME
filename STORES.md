# 📱 PasalO en Google Play y App Store

La app de celular es la misma web empaquetada con **Capacitor**. Todo el código vive en `client/`; las carpetas `client/android/` y `client/ios/` son los proyectos nativos que se suben a las tiendas.

Identificador de la app: `py.com.pasalo.app`. Nombre: **PasalO**.

## Lo que ya está hecho en el código

Las tiendas revisan estas cosas y la app ya las cumple:

| Requisito | Dónde está |
| --- | --- |
| Borrar la cuenta desde la app (obligatorio en ambas tiendas) | Mi cuenta → "Eliminar mi cuenta". Borra perfil, fotos, publicaciones, favoritos y mensajes. |
| Denunciar contenido de otros usuarios (Apple 1.2, Google UGC) | Botón "Denunciar publicación" en cada artículo. Las denuncias quedan en la tabla `reports`. |
| Política de privacidad y términos accesibles | `/privacidad` y `/terminos`, enlazados en el pie y en Mi cuenta. |
| Explicación de permisos (cámara, fotos) | `ios/App/App/Info.plist` y `AndroidManifest.xml`. La app no pide ubicación ni contactos. |
| Íconos y pantallas de carga en todos los tamaños | `npm run icons` los regenera desde `client/resources/`. |
| Tráfico solo por HTTPS | Capacitor usa `https://localhost`; la API tiene que estar en HTTPS. |
| Sin pagos dentro de la app | La gente paga en mano, así que no aplica la comisión de las tiendas. |

> Los textos legales son un borrador. Antes de publicar, que los revise un abogado y poné un correo real en `client/src/pages/Legal.jsx`.

## Servidor

La app le pide todo al sitio publicado, `https://pasalo.kazflow.com` (constante `PRODUCTION_URL` en `client/src/api.js`). Si algún día cambia el dominio (por ejemplo a `https://pasalo.com.py`), cambiá esa constante o compilá con `VITE_API_URL` y `VITE_PUBLIC_URL` en `client/.env.production`, y publicá una versión nueva de la app.

Los pasos concretos para compilar en una Mac están en [MAC.md](MAC.md).

## Compilar en la nube, sin instalar nada (GitHub)

Cada vez que se sube un cambio de `client/` a GitHub, el flujo **App móvil**
(`.github/workflows/app-movil.yml`) compila la app en los servidores de GitHub.
Es gratis porque el repositorio es público.

1. Entrá a <https://github.com/jeshiriquelme02-collab/JESSICA-RIQUELME/actions>.
2. A la izquierda, **App móvil**. Para lanzarlo a mano: botón **Run workflow** → **Run workflow**.
3. Tarda unos 10 minutos. Cuando aparece la tilde verde, abrí la ejecución y bajá, en **Artifacts**:
   - **PasalO-android-prueba**: un `.zip` con `app-debug.apk`. Pasalo a un celular Android
     (WhatsApp, cable, Drive), tocalo y aceptá "instalar de orígenes desconocidos". Sirve para probar
     con amigos y para las capturas de pantalla. **No sirve para Google Play.**
   - **PasalO-android-google-play** (solo si cargaste el keystore, ver abajo): `app-release.aab`
     para subir a Google Play y `app-release.apk` firmado para compartir.
   - **PasalO-ios-sin-firma**: confirma que el proyecto de iPhone compila. No se puede instalar:
     para el iPhone hace falta la cuenta Apple Developer (abajo).

### Keystore para Google Play (una sola vez)

Google exige que la app esté firmada con una clave tuya. Hay que crear un **keystore** (un archivo
con contraseña) y cargarlo en GitHub → repositorio → **Settings → Secrets and variables → Actions**
→ **New repository secret**, cuatro veces:

| Nombre del secreto | Qué va |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | El archivo del keystore convertido a texto (base64) |
| `ANDROID_KEYSTORE_PASSWORD` | La contraseña del keystore |
| `ANDROID_KEY_ALIAS` | El nombre de la clave dentro del keystore (por ejemplo `pasalo`) |
| `ANDROID_KEY_PASSWORD` | La contraseña de la clave (puede ser la misma) |

**Guardá el archivo del keystore y las contraseñas en un lugar seguro (no en el repositorio): si se
pierden, no se puede actualizar la app en Google Play nunca más.** Si querés, pedile a Claude que cree
el keystore y te diga qué pegar en cada secreto.

### iPhone

**Sin cuenta de Apple** ya se puede compilar y ver la app: el flujo **iPhone virtual**
(`.github/workflows/iphone-simulador.yml`) la compila en una Mac de GitHub, la abre en un iPhone
virtual y guarda capturas (modo claro y oscuro) en el repositorio y como archivo
`PasalO-iphone-capturas-…` en la página de la ejecución. Corre solo cuando cambia algo en
`client/ios/`, o a mano desde Actions.

Se pide en dos tipos de Mac a la vez porque las Mac de GitHub suelen estar saturadas: la Intel
(`macos-15-intel`) guarda sus capturas en la rama `ios-capturas-intel` y la nueva
(`macos-latest`) en `ios-capturas`. El 4/12/2026 solo arrancó la Intel (unos 10 minutos); la
nueva esperó 15 minutos en cola y GitHub la canceló. Resultado de ese día: compila sin errores
con Xcode 26.3 y la pantalla de inicio se ve bien en un iPhone 17 Pro Max virtual (iOS 26.2).

Para que la app corra en un **iPhone de verdad** (TestFlight o App Store) hace falta **Apple
Developer Program (USD 99/año)**. Sin esa cuenta no hay forma de instalarla en un iPhone. Con la
cuenta no hace falta tener una Mac: el flujo **iPhone a TestFlight**
(`.github/workflows/iphone-testflight.yml`, todavía sin probar) firma la app y la sube. Pasos:

1. En [App Store Connect](https://appstoreconnect.apple.com) → Apps → "+" → Nueva app: plataforma
   iOS, nombre *PasalO*, idioma español, identificador `py.com.pasalo.app` (si no aparece en la
   lista, crearlo antes en developer.apple.com → Identifiers).
2. En App Store Connect → Usuarios y acceso → Integraciones → Claves de App Store Connect API:
   crear una clave con acceso **Admin** y descargar el archivo `AuthKey_XXXX.p8` (se descarga una
   sola vez: guardarlo fuera del repositorio, como el keystore de Android).
3. Cargar 4 secrets en GitHub (Settings → Secrets and variables → Actions):

   | Secret | Qué va |
   | --- | --- |
   | `APPLE_TEAM_ID` | Team ID de la cuenta (developer.apple.com → Membership) |
   | `APPSTORE_API_KEY_ID` | Key ID de la clave creada en el paso 2 |
   | `APPSTORE_API_ISSUER_ID` | Issuer ID, arriba de la lista de claves |
   | `APPSTORE_API_PRIVATE_KEY` | todo el contenido del archivo `.p8` |

4. En GitHub → Actions → **iPhone a TestFlight** → Run workflow. A los minutos la compilación
   aparece en TestFlight y se instala en el iPhone con la app TestFlight.

La alternativa es hacerlo desde una Mac con Xcode siguiendo [MAC.md](MAC.md). El proyecto iOS está
configurado solo para iPhone (sin iPad) para la primera versión: así no hacen falta capturas de
iPad; se puede habilitar después.

## Ingreso con Google en la app de Android

En el sitio web el botón «Continuar con Google» es el oficial de Google. Dentro de la app Google no lo permite,
así que la app usa el selector de cuentas del celular (complemento `@capgo/capacitor-social-login`, solo Google,
solo Android). El servidor comprueba la misma credencial de siempre.

El botón está **oculto en la app** hasta que se cumplan estos pasos:

1. En Google Cloud (el mismo proyecto del ingreso con Google del sitio) → **Credenciales** → **Crear credenciales**
   → **ID de cliente de OAuth** → tipo **Android**. Nombre del paquete: `py.com.pasalo.app`. Huella SHA-1 de la
   clave de subida: `AD:56:F6:88:32:1D:A2:89:6A:38:51:20:B6:67:3A:B5:AA:39:BF:20`
2. Repetir con la huella SHA-1 de la **clave de firma de apps de Google Play** (Play Console → Integridad de la
   app → Firma de apps). La tiene Briac.
3. Agregar `GOOGLE_ANDROID=1` en `.env.production` y publicar el sitio. No hace falta una versión nueva de la app.

Si al tocar el botón da error, casi siempre es una huella que falta o que no coincide con la app instalada.

## Probar en un celular virtual (PC de Jessica)

La PC tiene instalado el emulador de Android en `D:/Android` (SDK + Java 21) y un teléfono virtual
llamado **PasalO** (Pixel 8, Android 16).

- **Abrirlo**: doble clic en `D:/Frutillita/Abrir celular virtual.bat`. La app PasalO ya está instalada adentro.
- **Instalar una versión nueva** (desde Git Bash, con el celular virtual abierto):

```bash
cd client && npm run app:sync
cd android && JAVA_HOME="D:\Android\jdk-21" ANDROID_HOME="D:\Android\Sdk" ./gradlew assembleDebug -q
/d/Android/Sdk/platform-tools/adb.exe install -r app/build/outputs/apk/debug/app-debug.apk
```

La ruta del SDK está en `client/android/local.properties` (no va a git). En el emulador la app habla con
el sitio real, `pasalo.kazflow.com`: lo que se publique ahí es de verdad.

## Compilar en tu computadora

```bash
cd client
npm run icons        # solo si cambiaste el logo
npm run app:sync     # construye la web y la copia a android/ e ios/
```

### Android (desde Windows)

1. Instalá [Android Studio](https://developer.android.com/studio) (trae el JDK y el SDK).
2. `npm run app:android` abre el proyecto. Dejá que Gradle sincronice la primera vez (tarda unos minutos).
3. Para probar: conectá un celular con "Depuración USB" o usá un emulador, y tocá ▶.
4. Para la tienda: **Build → Generate Signed Bundle / APK → Android App Bundle**. Creá una clave de firma (keystore) y **guardala con la contraseña en un lugar seguro: si la perdés, no podés actualizar la app nunca más**.
5. Antes de cada versión nueva, subí `versionCode` y `versionName` en `android/app/build.gradle`.

### iPhone (hace falta una Mac)

1. En una Mac con Xcode: `npm run app:ios` abre el proyecto.
2. En Xcode → Signing & Capabilities, elegí tu equipo de Apple Developer.
3. Product → Archive → Distribute App → App Store Connect.
4. Sin Mac: servicios como Codemagic o Ionic Appflow compilan y suben por vos desde la nube (tienen plan gratuito limitado).

## Cuentas y costos

| | Google Play | App Store |
| --- | --- | --- |
| Cuenta | [Play Console](https://play.google.com/console), **USD 25 una sola vez** | [Apple Developer](https://developer.apple.com/programs/), **USD 99 por año** |
| Verificación | Identidad (documento) y, para cuentas de empresa, número D-U-N-S | Identidad; para empresa, D-U-N-S |
| Revisión | 1 a 3 días habitualmente | 1 a 7 días; suelen pedir cambios la primera vez |
| Prueba previa | Hasta 12 probadores durante 14 días son obligatorios en cuentas personales nuevas | TestFlight (opcional) |

## Lo que te van a pedir al cargar la app

Tenelo listo antes de empezar, se tarda más en esto que en compilar:

- **Nombre**: PasalO. **Descripción corta** (80 caracteres): "Lo que ya no usás, pasalo. Comprá y vendé usado en Paraguay, sin comisión."
- **Descripción larga**: qué es, cómo funciona (fotos, precio, cobrás en mano), sin comisión, acepta cambio, 100 fundadores.
- **Capturas de pantalla**: mínimo 2 por tipo de dispositivo. Android: teléfono (y tablet si querés). Apple: iPhone 6.7" y 6.5" (y iPad si lo habilitás). Sacalas del celular real o del emulador. Para Google Play ya hay 8 capturas (1080×2160) y la imagen de cabecera (1024×500) en `tienda/google-play/`, hechas con publicaciones de ejemplo: sirven para publicar y conviene cambiarlas por publicaciones reales más adelante. Para el App Store hay 8 capturas de iPhone 6,7" (1290×2796) en `tienda/app-store/capturas-iphone-6.7/`, también con publicaciones de ejemplo.
- **Ícono**: 512×512 (Google) y 1024×1024 (Apple). Ya están en `client/resources/icon-only.png`.
- **Gráfico destacado** (solo Google): 1024×500. Lleva el ícono (la frutillita con anteojos de sol sobre rosa), el nombre y el eslogan.
- **Categoría**: Compras. **Clasificación de edad**: completar el cuestionario; sale "Todos" / 4+ (hay contenido generado por usuarios, hay que declararlo).
- **Política de privacidad**: la URL pública, `https://pasalo.kazflow.com/privacidad` (cuando exista el dominio propio, `https://pasalo.com.py/privacidad`).
- **Correo de soporte** y, en Apple, un teléfono de contacto.
- **Formulario de datos** (Google "Seguridad de los datos", Apple "Privacidad de la app"): declarar que se recogen nombre, email, teléfono (opcional), fotos y mensajes; que se usan para el funcionamiento de la app; que no se comparten con terceros ni se usan para publicidad; que el usuario puede pedir su borrado.
- **Cuenta de prueba** para los revisores: creá una cuenta demo con publicaciones y poné el email y la contraseña en las notas de revisión.
- **Contenido generado por usuarios**: ambas tiendas preguntan si hay moderación. Respuesta: sí. Para registrarse hay que aceptar los términos; se puede denunciar una publicación, un usuario o un mensaje; cualquier usuario puede bloquear a otro (deja de recibir sus mensajes); los términos prohíben contenido ilegal y se pueden suspender cuentas.

## Después de publicar

- Cada cambio en la web que quieras en la app: subir el cambio a GitHub (el flujo **App móvil** compila solo), subir `versionCode`/`versionName` y volver a enviar a las tiendas.
- Las actualizaciones de la web (servidor) no necesitan reenviar la app, salvo que cambie el frontend.
- Guardá el keystore de Android y la cuenta Apple en un lugar seguro, con las contraseñas.
