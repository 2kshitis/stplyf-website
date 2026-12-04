import { NextRequest } from "next/server";
import { cloudAccess, databaseCall } from "@/lib/cloud-data";
import { json, originAllowed, setSession } from "@/lib/account-server";

export async function GET(request: NextRequest) {
  const access = await cloudAccess(request);
  if (!access) return json({ error: "Verified login required." }, 401);
  if (!access.hasCloud) return json({ error: "An active Starter, Professional or Business plan is required." }, 403);
  const userId = encodeURIComponent(access.session.user.id);
  const result = await databaseCall(
    "/workflow_tasks?select=id,title,done,created_at,updated_at&user_id=eq." + userId + "&order=created_at.asc&limit=100",
    access.session.accessToken, "GET",
  );
  if (!result?.ok) return json({ error: "Workflow records unavailable." }, 503);
  const tasks: unknown = await result.json().catch(() => null);
  if (!Array.isArray(tasks)) return json({ error: "Unexpected workflow response." }, 502);
  const response = json({ tasks });
  if (access.session.renewed) setSession(response, access.session.renewed);
  return response;
}

export async function POST(request: NextRequest) {
  if (!originAllowed(request)) return json({ error: "Origin not allowed." }, 403);
  const access = await cloudAccess(request);
  if (!access) return json({ error: "Verified login required." }, 401);
  if (!access.hasCloud) return json({ error: "Cloud workflows require an active plan." }, 403);
  if (!request.headers.get("content-type")?.includes("application/json")) return json({ error: "Expected JSON." }, 415);
  let title: string;
  try {
    const text = await request.text();
    if (text.length > 1000) return json({ error: "Request too large." }, 413);
    const body: unknown = JSON.parse(text);
    const proposed = (body as { title?: unknown })?.title;
    if (typeof proposed !== "string") throw new Error("Invalid");
    title = proposed.trim();
    if (!title || title.length > 160) throw new Error("Invalid");
  } catch { return json({ error: "Title must contain 1–160 characters." }, 400); }

  const userId = access.session.user.id;
  // Server-generated owner ID; RLS also enforces ownership on every write.
  const check = await databaseCall("/workflow_tasks?select=id&user_id=eq." + encodeURIComponent(userId) + "&limit=100",
    access.session.accessToken, "GET");
  if (!check?.ok) return json({ error: "Unable to check workflow limit." }, 503);
  const current: unknown = await check.json().catch(() => null);
  if (!Array.isArray(current)) return json({ error: "Unable to check workflow limit." }, 502);
  if (current.length >= 100) return json({ error: "Maximum 100 workflow tasks per account." }, 429);

  const saved = await databaseCall("/workflow_tasks?select=id,title,done,created_at",
    access.session.accessToken, "POST", { user_id: userId, title, done: false });
  if (!saved?.ok) return json({ error: "Unable to save workflow task." }, 503);
  const rows: unknown = await saved.json().catch(() => null);
  if (!Array.isArray(rows) || rows.length !== 1) return json({ error: "Unexpected save response." }, 502);
  const response = json({ task: rows[0] }, 201);
  if (access.session.renewed) setSession(response, access.session.renewed);
  return response;
}
