import { asc, desc } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { databaseConfigured, getDb } from "@/lib/db";
import { vehicles } from "@/lib/db/schema";
import { requestIsAdmin, isSameOrigin } from "@/lib/auth";
import { carPayloadSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  if (!requestIsAdmin(request)) return NextResponse.json({ error: "Sign in to manage the fleet." }, { status: 401 });
  if (!databaseConfigured()) return NextResponse.json({ error: "Add DATABASE_URL and run npm run db:setup to enable editing." }, { status: 503 });
  try {
    const cars = await getDb().select().from(vehicles).orderBy(desc(vehicles.featured), asc(vehicles.make));
    return NextResponse.json({ cars });
  } catch {
    return NextResponse.json({ error: "The fleet database is not ready. Run npm run db:setup." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  if (!requestIsAdmin(request)) return NextResponse.json({ error: "Sign in to manage the fleet." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!databaseConfigured()) return NextResponse.json({ error: "Add DATABASE_URL and run npm run db:setup to enable editing." }, { status: 503 });

  const body = await request.json().catch(() => null);
  const parsed = carPayloadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Check the car details." }, { status: 400 });

  try {
    const [car] = await getDb().insert(vehicles).values(parsed.data).returning();
    revalidatePath("/", "layout");
    return NextResponse.json({ car }, { status: 201 });
  } catch (error) {
    const detail = error instanceof Error && error.message.includes("unique") ? "A car with this URL slug already exists." : "Could not save this car. Check the database connection.";
    return NextResponse.json({ error: detail }, { status: 409 });
  }
}
