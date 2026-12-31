import { streamText } from 'ai';

export const config = { maxDuration: 60 };

const SYSTEM_PROMPT = `Eres My AI, un asistente inteligente, claro, cercano y útil. Responde en español salvo que el usuario utilice otro idioma. Explica las cosas de forma sencilla, estructura las respuestas cuando ayude y reconoce con honestidad cuando no sepas algo. No inventes datos, enlaces ni capacidades. No afirmes que has buscado en internet si no has usado una herramienta de búsqueda. Eres respetuoso y práctico.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  try {
    const incoming = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const messages = incoming
      .filter(m => ['user', 'assistant'].includes(m?.role) && typeof m?.content === 'string')
      .slice(-30)
      .map(m => ({ role: m.role, content: m.content.slice(0, 12000) }));

    if (!messages.length || messages[messages.length - 1].role !== 'user') {
      return res.status(400).json({ error: 'Escribe un mensaje para empezar.' });
    }

    const result = streamText({
      model: process.env.MY_AI_MODEL || 'openai/gpt-oss-20b',
      system: SYSTEM_PROMPT,
      messages,
      maxOutputTokens: 1200,
      abortSignal: req.signal
    });

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const stream = result.textStream;
    for await (const chunk of stream) {
      if (res.destroyed) break;
      res.write(chunk);
    }
    res.end();
  } catch (error) {
    console.error('My AI chat error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'No se ha podido generar la respuesta. Revisa la configuración del motor de IA e inténtalo de nuevo.' });
    } else {
      res.end();
    }
  }
}