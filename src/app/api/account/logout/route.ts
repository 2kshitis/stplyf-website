import { NextRequest } from "next/server";
import { clearSession, json, originAllowed } from "@/lib/account-server";

export async function POST(request: NextRequest) {
  if (!originAllowed(request)) return json({ error: "Request origin is not allowed." }, 403);
  const response = json({ ok: true });
  clearSession(response);
  return response;
}
