import { notifyInquiry } from "@/lib/inquiry-emails";
import { NextResponse, type NextRequest } from "next/server";
import { getDb, databaseConfigured } from "@/lib/db";
import { inquiries, vehicles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { inquiryPayloadSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!databaseConfigured()) return NextResponse.json({ error: "Rental requests are not enabled yet. Please try again later." }, { status: 503 });
  const body = await request.json().catch(() => null);
  const parsed = inquiryPayloadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Check the form and try again." }, { status: 400 });

  // Quietly accept honeypot submissions so simple bots do not learn whether they were caught.
  if (parsed.data.companyWebsite) return NextResponse.json({ ok: true });
  const data = parsed.data;
  try {
    let car: typeof vehicles.$inferSelect | undefined;
    if (data.carSlug) {
      [car] = await getDb().select().from(vehicles).where(eq(vehicles.slug, data.carSlug)).limit(1);
      if (!car) return NextResponse.json({ error: "That car is no longer in the fleet. Please choose another." }, { status: 400 });
    }
    const [inquiry] = await getDb().insert(inquiries).values({
      name: data.name,
      email: data.email,
      phone: data.phone,
      carSlug: data.carSlug || null,
      pickupDate: data.pickupDate,
      returnDate: data.returnDate,
      pickupLocation: data.pickupLocation,
      returnLocation: data.returnLocation || null,
      message: data.message || null,
    }).returning();
    await notifyInquiry(inquiry, car);
    return NextResponse.json({ ok: true, id: inquiry.id }, { status: 201 });
  } catch (error) {
    console.error("Rental inquiry could not be saved:", error);
    return NextResponse.json({ error: "We could not save your request just now. Please try again shortly." }, { status: 503 });
  }
}
