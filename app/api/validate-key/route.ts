export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const provider = body?.provider === "vapi" || body?.provider === "openai" ? body.provider : null;
  const apiKey = typeof body?.apiKey === "string" ? body.apiKey.trim() : "";

  if (!provider || !apiKey || apiKey.length > 300) {
    return Response.json({ ok: false, detail: "Enter a key to check." }, { status: 400 });
  }

  const endpoint = provider === "openai" ? "https://api.openai.com/v1/models" : "https://api.vapi.ai/assistant";

  try {
    const response = await fetch(endpoint, {
      method: "GET",
      signal: AbortSignal.timeout(20000),
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (response.ok) {
      return Response.json({
        ok: true,
        detail: provider === "openai" ? "OpenAI accepted this key." : "Vapi accepted this key.",
      });
    }
    return Response.json({ ok: false, detail: await detailFrom(response, apiKey, provider) }, { status: 200 });
  } catch {
    return Response.json(
      { ok: false, detail: provider === "openai" ? "OpenAI could not be reached." : "Vapi could not be reached." },
      { status: 200 },
    );
  }
}

async function detailFrom(response: Response, secret: string, provider: "openai" | "vapi") {
  try {
    const body = (await response.json()) as { error?: { message?: string } | string; message?: string };
    const message =
      typeof body.message === "string"
        ? body.message
        : typeof body.error === "string"
          ? body.error
          : body.error?.message;
    if (typeof message === "string" && message.trim()) {
      return message.replaceAll(secret, "••••").slice(0, 240);
    }
  } catch {
    // Use the status fallback.
  }
  const name = provider === "openai" ? "OpenAI" : "Vapi";
  return `${name} rejected the key (${response.status}).`;
}
