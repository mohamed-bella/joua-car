import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { databaseConfigured, getDb } from "@/lib/db";
import { vehicles } from "@/lib/db/schema";
import { requestIsAdmin, isSameOrigin } from "@/lib/auth";
import { carPayloadSchema } from "@/lib/validation";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!requestIsAdmin(request)) return NextResponse.json({ error: "Sign in to manage the fleet." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!databaseConfigured()) return NextResponse.json({ error: "Add DATABASE_URL and run npm run db:setup to enable editing." }, { status: 503 });
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Invalid car ID." }, { status: 400 });

  const body = await request.json().catch(() => null);
  const parsed = carPayloadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Check the car details." }, { status: 400 });
  try {
    const [car] = await getDb().update(vehicles).set({ ...parsed.data, updatedAt: new Date() }).where(eq(vehicles.id, id)).returning();
    if (!car) return NextResponse.json({ error: "Car not found." }, { status: 404 });
    revalidatePath("/", "layout");
    return NextResponse.json({ car });
  } catch (error) {
    const detail = error instanceof Error && error.message.includes("unique") ? "A car with this URL slug already exists." : "Could not update this car.";
    return NextResponse.json({ error: detail }, { status: 409 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!requestIsAdmin(request)) return NextResponse.json({ error: "Sign in to manage the fleet." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!databaseConfigured()) return NextResponse.json({ error: "Add DATABASE_URL and run npm run db:setup to enable editing." }, { status: 503 });
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Invalid car ID." }, { status: 400 });
  const [car] = await getDb().delete(vehicles).where(eq(vehicles.id, id)).returning();
  if (!car) return NextResponse.json({ error: "Car not found." }, { status: 404 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
