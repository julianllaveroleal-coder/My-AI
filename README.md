# My AI

My AI es una aplicación independiente de My Fisher App. La web y el backend se ejecutan en **Cloudflare Workers** y el chat utiliza **Cloudflare Workers AI**. No utiliza Vercel ni Vercel AI Gateway.

## Desarrollo

```bash
npm install
npm run dev
```

## Publicar en Cloudflare

1. Crea una cuenta gratuita en Cloudflare.
2. En el panel de Cloudflare, activa Workers AI para tu cuenta.
3. En este repositorio, abre Codespaces o clónalo en un ordenador con Node.js.
4. Ejecuta:

```bash
npm install
npx wrangler login
npm run deploy
```

Wrangler pedirá autorización para publicar en tu cuenta. La configuración ya incluye el binding de Workers AI y los archivos estáticos de Vite.

## Costes y límites

Workers AI dispone de una asignación gratuita diaria limitada (medida en Neurons); no es uso ilimitado. Los límites y modelos disponibles pueden cambiar. No se configura ninguna tarjeta ni proveedor de pago en el código de la aplicación. Si Cloudflare exige verificación o cambia las condiciones de la cuenta, habrá que revisarlo en su panel.

## Tecnologías

- React + Vite
- Cloudflare Workers para la API
- Cloudflare Workers AI con Gemma 4
- Historial local en el dispositivo
- PWA instalable en Android
