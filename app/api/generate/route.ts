import { buildCopyPrompt, normalizeCopyInput, parsePack } from "@/lib/content";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const apiKey = typeof body?.apiKey === "string" ? body.apiKey.trim() : "";
  const model =
    typeof body?.model === "string" && /^[a-zA-Z0-9._:-]{2,64}$/.test(body.model.trim())
      ? body.model.trim()
      : "gpt-4o-mini";
  const input = normalizeCopyInput(body);

  if (!apiKey || apiKey.length > 300) {
    return Response.json({ error: "Add an OpenAI key in BYOK Settings first." }, { status: 400 });
  }

  let response: Response;
  try {
    response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(25000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: "You write concise local-business marketing copy and reply with JSON only.",
          },
          { role: "user", content: buildCopyPrompt(input) },
        ],
      }),
    });
  } catch {
    return Response.json({ error: "OpenAI did not respond in time." }, { status: 504 });
  }

  if (!response.ok) {
    return Response.json({ error: await providerError(response, apiKey) }, { status: 502 });
  }

  try {
    const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
    const content = payload.choices?.[0]?.message?.content;
    const parsed = parsePack(content ? JSON.parse(content) : null);
    if (!parsed) {
      return Response.json({ error: "The model response was not usable copy." }, { status: 502 });
    }
    return Response.json({ pack: parsed });
  } catch {
    return Response.json({ error: "The model response was not usable copy." }, { status: 502 });
  }
}

async function providerError(response: Response, secret: string) {
  try {
    const body = (await response.json()) as { error?: { message?: string } };
    const message = body.error?.message;
    if (typeof message === "string" && message.trim()) {
      return message.replaceAll(secret, "••••").slice(0, 240);
    }
  } catch {
    // Fall through to the status line.
  }
  return `OpenAI returned status ${response.status}.`;
}
