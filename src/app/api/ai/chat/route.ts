import { NextRequest } from "next/server";
import { json, originAllowed, setSession, subscriptionCall, verifiedSession } from "@/lib/account-server";


type Usage = { allowed?: boolean; reason?: string; remaining?: number; used?: number; limit?: number; reservationId?: string };
type ModelResponse = { output?: { content?: { type?: string; text?: string }[] }[] };

function available(): boolean {
  return process.env.STPLYF_AI_ENABLED === "true" &&
    Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL);
}

export async function GET() {
  return json({
    live: available(),
    loginRequired: true,
    provider: available() ? "OpenAI" : null,
    quotaType: "monthly",
    notice: available()
      ? "AI requests use monthly allowances; detected upstream failures are refunded when possible."
      : "Live AI is not configured or enabled.",
  });
}

export async function POST(request: NextRequest) {
  if (!originAllowed(request)) return json({ error: "Origin not allowed." }, 403);
  if (!available()) return json({ error: "Live AI is not enabled." }, 503);
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ error: "Expected JSON." }, 415);
  }
  const length = Number(request.headers.get("content-length") ?? 0);
  if (!Number.isFinite(length) || length > 6000) return json({ error: "Message is too large." }, 413);
  const session = await verifiedSession(request);
  if (!session || !session.user.email_confirmed_at) return json({ error: "Verified sign-in required." }, 401);
  let prompt = "";
  try {
    const raw = await request.text();
    if (raw.length > 6000) return json({ error: "Message is too large." }, 413);
    const body: unknown = JSON.parse(raw);
    if (!body || typeof body !== "object") throw new Error("Invalid");
    const message = (body as { message?: unknown }).message;
    if (typeof message !== "string") throw new Error("Invalid");
    prompt = message.trim();
    if (prompt.length < 1 || prompt.length > 2000) throw new Error("Invalid");
  } catch { return json({ error: "Enter a message of 1–2,000 characters." }, 400); }

  // A transactional RPC prevents parallel requests from bypassing the quota.
  // Counted units are attempted requests, not necessarily successful answers.
  const charge = await subscriptionCall("/rpc/consume_ai_message", "POST", session.accessToken);
  if (!charge?.ok) return json({ error: "Unable to verify AI allowance." }, 503);
  let usage: Usage;
  try { usage = (await charge.json()) as Usage; }
  catch { return json({ error: "AI allowance response unavailable." }, 502); }
  if (!usage.allowed) {
    return json({ error: usage.reason === "monthly_limit"
      ? "Monthly AI allowance reached." : "An active trial or paid subscription is required.",
      usage: { allowed: false, remaining: 0, reason: usage.reason } }, 403);
  }
  const reservationId = usage.reservationId;
  if (!reservationId || !/^[0-9a-f-]{36}$/i.test(reservationId)) {
    return json({ error: "AI quota reservation is unavailable." }, 502);
  }
  // Reservation IDs never leave the server. Only the owner can finalize one,
  // and database row locking guarantees that a refund occurs at most once.
  const finish = async (succeeded: boolean): Promise<boolean> => {
    const result = await subscriptionCall(
      "/rpc/finish_ai_message", "POST", session.accessToken,
      { request_id: reservationId, succeeded },
    );
    return Boolean(result?.ok);
  };
  const publicUsage = { allowed: true, used: usage.used, limit: usage.limit, remaining: usage.remaining };

  // Never send credentials to clients. Upstream calls use a fixed provider URL.
  // Only the current prompt is submitted; no cross-customer conversation is stored.
  let provider: Response;
  try {
    provider = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + process.env.OPENAI_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL,
        instructions: "You are StpLYF Intelligence, a helpful business productivity assistant. Give practical, concise and cautious explanations. Never claim to have executed business automations or accessed customer files. Do not request secrets.",
        input: prompt,
        max_output_tokens: 650,
        store: false,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(23000),
    });
  } catch {
    const refunded = await finish(false);
    return json({ error: refunded ? "AI provider unavailable; this attempt was refunded." :
      "AI provider unavailable; quota refund could not be confirmed." }, 502);
  }

  if (!provider.ok) {
    const refunded = await finish(false);
    return json({ error: refunded ? "AI provider could not complete the request; quota refunded." :
      "AI provider could not complete the request; quota refund could not be confirmed." }, 502);
  }
  let result: ModelResponse;
  try { result = (await provider.json()) as ModelResponse; }
  catch {
    const refunded = await finish(false);
    return json({ error: refunded ? "AI returned an invalid response; quota refunded." :
      "AI returned an invalid response; quota refund could not be confirmed." }, 502);
  }
  const answer = (result.output ?? []).flatMap(part => part.content ?? [])
    .filter(piece => piece.type === "output_text" && typeof piece.text === "string")
    .map(piece => piece.text ?? "").join("\n").trim();
  if (!answer) {
    const refunded = await finish(false);
    return json({ error: refunded ? "AI returned no text; quota refunded." :
      "AI returned no text; quota refund could not be confirmed." }, 502);
  }
  await finish(true);
  const response = json({ answer: answer.slice(0, 9000), usage: publicUsage });
  if (session.renewed) setSession(response, session.renewed);
  return response;
}
