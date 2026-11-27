import { NextResponse, type NextRequest } from "next/server";
import { adminAuthConfigured, isSameOrigin, setAdminSession, verifyPassword } from "@/lib/auth";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!adminAuthConfigured()) {
    return NextResponse.json({ error: "Set ADMIN_PASSWORD and a SESSION_SECRET of at least 32 characters." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const password = typeof body === "object" && body !== null && "password" in body ? body.password : undefined;
  if (typeof password !== "string" || password.length > 512 || !verifyPassword(password)) {
    return NextResponse.json({ error: "That password did not match." }, { status: 401 });
  }

  await setAdminSession();
  return NextResponse.json({ ok: true });
}
