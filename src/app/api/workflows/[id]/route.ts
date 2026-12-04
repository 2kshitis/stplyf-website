import { NextRequest } from "next/server";
import { cloudAccess, databaseCall } from "@/lib/cloud-data";
import { json, originAllowed, setSession } from "@/lib/account-server";

type Context = { params: Promise<{ id: string }> };
const validId = (value: string): boolean => /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(value);

async function change(request: NextRequest, ctx: Context, method: "PATCH" | "DELETE") {
  if (!originAllowed(request)) return json({ error: "Origin not allowed." }, 403);
  const { id } = await ctx.params;
  if (!validId(id)) return json({ error: "Invalid task identifier." }, 400);
  const access = await cloudAccess(request);
  if (!access) return json({ error: "Verified login required." }, 401);
  if (!access.hasCloud) return json({ error: "Cloud workflows require an active plan." }, 403);
  let payload: { done?: boolean; title?: string } | undefined;
  if (method === "PATCH") {
    if (!request.headers.get("content-type")?.includes("application/json")) return json({ error: "Expected JSON." }, 415);
    try {
      const text = await request.text();
      if (text.length > 1000) return json({ error: "Request too large." }, 413);
      const body: unknown = JSON.parse(text);
      if (!body || typeof body !== "object") throw new Error("Invalid");
      const input = body as { done?: unknown; title?: unknown };
      if (typeof input.done !== "boolean" && typeof input.title !== "string") throw new Error("Invalid");
      if (input.done !== undefined && typeof input.done !== "boolean") throw new Error("Invalid");
      if (input.title !== undefined && (typeof input.title !== "string" || !input.title.trim() || input.title.trim().length > 160)) throw new Error("Invalid");
      payload = {
        ...(input.done !== undefined ? { done: input.done } : {}),
        ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      };
    } catch { return json({ error: "Invalid task changes." }, 400); }
  }
  const path = "/workflow_tasks?id=eq." + encodeURIComponent(id) +
    "&user_id=eq." + encodeURIComponent(access.session.user.id) + "&select=id,title,done,created_at";
  const result = await databaseCall(path, access.session.accessToken, method, payload);
  if (!result?.ok) return json({ error: "Unable to update task." }, 503);
  const rows: unknown = await result.json().catch(() => null);
  if (method === "DELETE") {
    const response = json({ ok: true });
    if (access.session.renewed) setSession(response, access.session.renewed);
    return response;
  }
  if (!Array.isArray(rows) || rows.length === 0) return json({ error: "Task not found." }, 404);
  const response = json({ task: rows[0] });
  if (access.session.renewed) setSession(response, access.session.renewed);
  return response;
}

export async function PATCH(request: NextRequest, ctx: Context) { return change(request, ctx, "PATCH"); }
export async function DELETE(request: NextRequest, ctx: Context) { return change(request, ctx, "DELETE"); }
