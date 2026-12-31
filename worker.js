const SYSTEM_PROMPT = "Eres My AI, un asistente inteligente, claro, cercano y útil. Responde en español salvo que el usuario utilice otro idioma. Explica las cosas de forma sencilla, estructura las respuestas cuando ayude y reconoce con honestidad cuando no sepas algo. No inventes datos, enlaces ni capacidades. Eres respetuoso y práctico.";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat") {
      if (request.method !== "POST") {
        return Response.json({ error: "Método no permitido." }, { status: 405, headers: { Allow: "POST" } });
      }

      try {
        const body = await request.json();
        const incoming = Array.isArray(body?.messages) ? body.messages : [];
        const messages = incoming
          .filter((m) => ["user", "assistant"].includes(m?.role) && typeof m?.content === "string")
          .slice(-30)
          .map((m) => ({ role: m.role, content: m.content.slice(0, 12000) }));

        if (!messages.length || messages[messages.length - 1].role !== "user") {
          return Response.json({ error: "Escribe un mensaje para empezar." }, { status: 400 });
        }

        const result = await env.AI.run("@cf/google/gemma-4-26b-a4b-it", {
          messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
          max_tokens: 1200
        });

        return Response.json(result, {
          headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
        });
      } catch (error) {
        console.error("My AI chat error:", error);
        return Response.json({
          error: "No se ha podido generar la respuesta. Comprueba que Workers AI está activado en Cloudflare."
        }, { status: 502 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
