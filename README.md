# My AI para Android

My AI es una aplicación **Android nativa** (Kotlin + Jetpack Compose). No es una web ni una PWA. El proyecto Android está en la carpeta `android/`.

## Crear el APK

El repositorio incluye GitHub Actions para compilar la aplicación automáticamente. Cada cambio en `android/` inicia una compilación. Cuando termine:

1. Abre la pestaña **Actions** del repositorio.
2. Entra en **Build My AI Android APK**.
3. Descarga el artefacto **My-AI-Android-APK**.
4. Extrae el ZIP e instala `app-debug.apk` en tu móvil Android.

También puedes iniciar la compilación manualmente desde Actions con **Run workflow**.

## Conexión de inteligencia artificial

La aplicación Android es nativa y necesita un endpoint de servidor para generar respuestas. En la aplicación, abre ⚙️ Configuración y pega la dirección completa del endpoint compatible con la API de My AI, por ejemplo `https://TU-SERVIDOR/api/chat`.

El backend de Cloudflare Workers AI que está en `worker.js` puede servir ese endpoint. Hay que desplegarlo en una cuenta Cloudflare y activar Workers AI antes de poder usar el chat. La aplicación no contiene claves privadas ni credenciales de proveedor.

## Compilación local

Requisitos: JDK 17 y Gradle 8.11 o compatible.

```bash
cd android
gradle assembleDebug
```

APK generado en `android/app/build/outputs/apk/debug/app-debug.apk`.
