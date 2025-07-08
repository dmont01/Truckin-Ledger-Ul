# Control Camionero

Bienvenido a Control Camionero, una aplicación web completa para la gestión de la contabilidad de camiones. Construida con Next.js, Firebase y Tailwind CSS, esta aplicación te ayuda a rastrear ingresos y gastos con facilidad. También cuenta con un generador de resúmenes financieros impulsado por IA para darte información inteligente sobre tus finanzas.

## Características

- **Autenticación de Correo/Contraseña**: Inicia sesión o regístrate de forma segura.
- **Base de datos en tiempo real**: Utiliza Firebase Firestore para mantener tus datos sincronizados en todas las sesiones.
- **Seguimiento de Ingresos/Gastos**: Un formulario sencillo para añadir nuevas transacciones.
- **Categorías Personalizables**: Crea tus propias categorías para organizar tus transacciones.
- **Resumen en el Panel de Control**: Vista rápida de tus ingresos totales, gastos y saldo neto.
- **Historial de Transacciones**: Visualiza, edita y elimina todos tus registros anteriores.
- **Resumen Financiero con IA**: Genera un resumen financiero inteligente de tus registros utilizando la API de Gemini.

## Cómo Empezar

Sigue estas instrucciones para obtener una copia del proyecto y ponerla en marcha en tu máquina local para fines de desarrollo y prueba.

### Prerrequisitos

- Node.js (v18 o posterior)
- npm, yarn, o pnpm
- Un proyecto de Firebase

### Instalación y Configuración

1.  **Clona el repositorio:**
    ```bash
    git clone <la-url-de-tu-repositorio>
    cd control-camionero
    ```

2.  **Instala las dependencias:**
    ```bash
    npm install
    ```

3.  **Configura Firebase:**
    - Crea un nuevo proyecto en la [Consola de Firebase](https://console.firebase.google.com/).
    - En tu proyecto, ve a **Configuración del proyecto** > **General**.
    - En "Tus apps", haz clic en el icono de Web (`</>`) para añadir una nueva aplicación web.
    - Dale un apodo y haz clic en "Registrar app".
    - Se te proporcionará un objeto `firebaseConfig`. Necesitarás estos valores para el siguiente paso.
    - **¡IMPORTANTE! Habilita el Inicio de sesión con Correo/Contraseña**: Ve a **Authentication** > **Sign-in method** y habilita el proveedor "Email/Password". Este paso es crucial para evitar errores.
    - **Autoriza tu dominio de desarrollo**: Si estás desarrollando en un entorno que no es `localhost` (como un workspace en la nube), ve a **Authentication** > **Settings** > **Authorized domains** y añade el dominio desde el que estás ejecutando la aplicación.
    - Configura **Firestore**: Ve a la sección **Firestore Database**, crea una base de datos y comienza en **modo de producción**.

4.  **Configura las Variables de Entorno:**
    - Crea un archivo llamado `.env.local` en la raíz de tu proyecto.
    - Abre el archivo `.env.local` y añade tus credenciales de Firebase del objeto `firebaseConfig`:
      ```env
      NEXT_PUBLIC_FIREBASE_API_KEY="tu-api-key"
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="tu-auth-domain"
      NEXT_PUBLIC_FIREBASE_PROJECT_ID="tu-project-id"
      NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="tu-storage-bucket"
      NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="tu-messaging-sender-id"
      NEXT_PUBLIC_FIREBASE_APP_ID="tu-app-id"
      ```

5.  **Reglas de Seguridad de Firestore:**
    - Este proyecto incluye un archivo `firestore.rules` con reglas de seguridad que garantizan que los usuarios solo puedan acceder a sus propios datos.
    - Estas reglas se desplegarán automáticamente cuando despliegues tu aplicación en Firebase Hosting.

6.  **Ejecuta el servidor de desarrollo:**
    ```bash
    npm run dev
    ```

Abre [http://localhost:9002](http://localhost:9002) con tu navegador para ver el resultado.

### Solución de Problemas Comunes

- **`auth/api-key-not-valid`**: Este error significa que la `NEXT_PUBLIC_FIREBASE_API_KEY` en tu archivo `.env.local` es incorrecta. Asegúrate de haberla copiado y pegado exactamente como aparece en la configuración de tu proyecto de Firebase.
- **`auth/unauthorized-domain`**: Este error ocurre porque el dominio desde el que ejecutas la app no está en la lista de dominios autorizados de Firebase. Ve a `Authentication > Settings > Authorized domains` en tu consola de Firebase y añade el dominio de tu entorno de desarrollo.
- **`auth/user-not-found` o `auth/wrong-password`**: El correo o la contraseña son incorrectos. Asegúrate de haberte registrado primero y de que las credenciales son correctas.
