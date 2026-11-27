import { desc } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { databaseConfigured, getDb } from "@/lib/db";
import { inquiries } from "@/lib/db/schema";
import { requestIsAdmin } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  if (!requestIsAdmin(request)) return NextResponse.json({ error: "Sign in to view rental requests." }, { status: 401 });
  if (!databaseConfigured()) return NextResponse.json({ error: "Add DATABASE_URL and run npm run db:setup to enable requests." }, { status: 503 });
  try {
    const items = await getDb().select().from(inquiries).orderBy(desc(inquiries.createdAt)).limit(300);
    return NextResponse.json({ inquiries: items });
  } catch {
    return NextResponse.json({ error: "The request database is not ready. Run npm run db:setup." }, { status: 503 });
  }
}
