# My AI

My AI es un proyecto independiente de My Fisher App. Esta primera base crea una interfaz web adaptable a móviles y preparada para instalarse como PWA en Android.

## Ejecutar en local

```bash
npm install
npm run dev
```

## Estado actual

- Interfaz inicial en español y diseño adaptable.
- Estructura PWA inicial para Android.
- Navegación visual para chat, imágenes, vídeos y configuración.
- El chat todavía no está conectado a un modelo real.

## Próximos pasos

1. Conectar un modelo de lenguaje mediante un backend seguro.
2. Elegir un proveedor/modelo abierto con modalidad gratuita disponible.
3. Añadir memoria e historial persistentes con controles de privacidad.
4. Integrar generación de imágenes y, más adelante, vídeo.
5. Completar PWA (iconos, service worker y pruebas de instalación).

**Importante:** no existe una API de IA potente, ilimitada y garantizada como gratuita. No se deben incluir claves secretas en el frontend.