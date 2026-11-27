import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { databaseConfigured, getDb } from "@/lib/db";
import { inquiries } from "@/lib/db/schema";
import { requestIsAdmin, isSameOrigin } from "@/lib/auth";
import { inquiryStatusSchema } from "@/lib/validation";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!requestIsAdmin(request)) return NextResponse.json({ error: "Sign in to update requests." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!databaseConfigured()) return NextResponse.json({ error: "DATABASE_URL is not configured." }, { status: 503 });
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Invalid request ID." }, { status: 400 });
  const body = await request.json().catch(() => null);
  const parsed = inquiryStatusSchema.safeParse(body && typeof body === "object" && "status" in body ? body.status : undefined);
  if (!parsed.success) return NextResponse.json({ error: "Choose a valid request status." }, { status: 400 });
  const [updated] = await getDb().update(inquiries).set({ status: parsed.data }).where(eq(inquiries.id, id)).returning();
  if (!updated) return NextResponse.json({ error: "Request not found." }, { status: 404 });
  return NextResponse.json({ inquiry: updated });
}
