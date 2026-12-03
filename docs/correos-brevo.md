# Correos con Brevo (confirmación, recuperar contraseña, códigos de acceso)

Supabase trae un servidor de correo de prueba que **solo envía a los miembros de tu equipo en Supabase** y con un límite muy bajo por hora. Para que cualquier alumno reciba sus correos, hay que conectar un servidor propio. Brevo es gratis hasta 300 correos al día y no pide tarjeta.

## Qué correos manda la app

| Situación | Correo que llega | Qué hace el alumno |
|---|---|---|
| Crea su cuenta | **Confirma tu correo**: código de 6 dígitos y botón | Escribe el código en la app (o abre el botón en el mismo navegador) |
| Olvidó su contraseña | **Recupera tu contraseña**: código y botón | Escribe el código y crea una contraseña nueva |
| No recuerda la contraseña pero quiere entrar ya | **Tu código para entrar**: código y botón | Entra sin contraseña; luego la cambia en Mi cuenta → Seguridad |
| Cambia su correo | **Confirma tu nuevo correo**: botón (llega a los dos correos) | Confirma desde los dos correos |
| Cambio de seguridad | **Confirma que eres tú**: código | Lo escribe si Supabase lo pide |

Los **códigos** funcionan en cualquier dispositivo. Los **botones** solo funcionan en el navegador donde se pidió el correo, por la seguridad del flujo PKCE. Por eso la app siempre pide el código y deja el botón como alternativa.

---

## Paso 1. Crear la cuenta de Brevo
1. Entra a <https://www.brevo.com> → **Sign up free**. Usa el correo que quieras recibir como responsable del proyecto.
2. Completa los datos que te pide. Es un proyecto escolar sin fines de lucro, así que puedes indicarlo.

## Paso 2. Registrar el remitente
1. En Brevo, abre el menú de tu cuenta → **Senders, Domains & Dedicated IPs** → **Senders** → **Add a sender**.
2. **From name:** `Química III Lab`. **From email:** el correo desde el que saldrán los mensajes.
3. Brevo te manda un código a ese correo para verificarlo. Escríbelo.

> **Importante sobre Gmail/Outlook como remitente.** Si el remitente es una dirección gratuita (`@gmail.com`, `@outlook.com`…), Brevo no puede autenticarla y **cambia automáticamente el remitente** por una dirección suya para que el correo llegue. Funciona, pero algunos correos pueden caer en **spam**. La solución definitiva es tener un dominio propio (unos 200 MXN al año, por ejemplo `quimica3lab.com`) y autenticarlo en **Senders, Domains & Dedicated IPs → Domains** (Brevo te da los registros DNS que debes copiar). Para empezar no es necesario.

## Paso 3. Generar la clave SMTP
1. En Brevo: **Settings (engrane) → SMTP & API** → pestaña **SMTP**.
2. Copia el **Login**: es un correo que Brevo genera, del tipo `xxxxxx@smtp-brevo.com`. Si no aparece, es tu correo de Brevo.
3. Haz clic en **Generate a new SMTP key**, ponle nombre (`supabase`) y **cópiala en ese momento**, porque no se vuelve a mostrar. Empieza con `xsmtpsib-`.
4. Usa la **SMTP key**, no una *API key*: son distintas.

> La SMTP key es secreta: no la pongas en el código, en GitHub ni en `config.js`. Solo va en el panel de Supabase.

## Paso 4. Conectar Brevo en Supabase
En tu proyecto de Supabase: **Authentication → Emails → SMTP Settings** (en algunos paneles: *Project Settings → Authentication → SMTP Settings*).

1. Activa **Enable custom SMTP**.
2. Llena los campos:

| Campo | Valor |
|---|---|
| Sender email | El correo que verificaste como remitente en Brevo |
| Sender name | `Química III Lab` |
| Host | `smtp-relay.brevo.com` |
| Port number | `587` |
| Minimum interval per user | `60` segundos |
| Username | El **Login** SMTP del paso 3 |
| Password | La **SMTP key** (`xsmtpsib-…`) |

3. **Save changes**.
4. Ve a **Authentication → Rate Limits** y sube **Rate limit for sending emails** a `100` por hora. Al activar el SMTP propio, Supabase lo deja en 30.

## Paso 5. Ajustes de correo y contraseñas en Supabase
En **Authentication → Sign In / Providers → Email**:
- **Confirm email:** activado (así nadie usa correos ajenos).
- **Secure email change:** activado (se confirma desde los dos correos).
- **Secure password change:** desactivado. La app ya pide la contraseña actual antes de cambiarla.
- **Email OTP Length:** `6`.
- **Email OTP Expiration:** `3600` (1 hora).
- **Minimum password length:** `8`; **Password requirements:** *Letters and digits*.

## Paso 6. Plantillas en español
En **Authentication → Emails → Templates**, para cada plantilla copia el **Subject** y pega como **Body** el contenido del archivo correspondiente de `supabase/templates/`:

| Plantilla en Supabase | Subject | Archivo |
|---|---|---|
| Confirm signup | `Confirma tu correo · Química III Lab` | `confirmation.html` |
| Reset password | `Recupera tu contraseña · Química III Lab` | `recovery.html` |
| Magic link | `Tu código para entrar · Química III Lab` | `magic_link.html` |
| Change email address | `Confirma tu nuevo correo · Química III Lab` | `email_change.html` |
| Reauthentication | `Confirma que eres tú · Química III Lab` | `reauthentication.html` |

Las plantillas usan `{{ .Token }}` (el código de 6 dígitos) y `{{ .ConfirmationURL }}` (el botón). No los borres.

## Paso 7. URLs permitidas
En **Authentication → URL Configuration**:
- **Site URL:** `https://quimica3-lab.vercel.app`
- **Redirect URLs:** `https://quimica3-lab.vercel.app/**`, `https://quimica3-lab.onrender.com/**` y `http://127.0.0.1:5500/**`

## Paso 8. Probar
1. Abre la app → **Mi cuenta → Crear cuenta** con un correo que **no** sea miembro de tu equipo de Supabase (el de un amigo, por ejemplo).
2. Debe llegar "Confirma tu correo". Si no aparece, revisa spam y promociones.
3. Prueba también **¿Olvidaste tu contraseña?** y **Entrar con un código**.

### Si algo falla
| Mensaje en la app | Causa | Solución |
|---|---|---|
| "El servidor de correo todavía no está configurado" | Supabase sigue usando su correo de prueba | Revisa el paso 4 (Enable custom SMTP) |
| "Se enviaron demasiados correos en poco tiempo" | Límite por hora de Supabase | Paso 4.4: sube el límite |
| "Por seguridad, espera N segundos" | Pediste otro código muy rápido | Espera; la app muestra la cuenta regresiva |
| El correo no llega y no hay error | Filtro de spam o remitente no verificado | Revisa spam; en Brevo → **Transactional → Logs** ves si salió |
| "El código o enlace ya expiró" | Pasó más de 1 hora o ya se usó | Pide uno nuevo con "Reenviar código" |
| "Ese enlace se abrió en otro navegador" | Abriste el botón en otro dispositivo | Usa el código de 6 dígitos del mismo correo |

En **Brevo → Transactional → Logs** ves cada correo enviado, si se entregó, si rebotó o si se abrió.
