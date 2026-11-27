import { asc, desc, eq } from "drizzle-orm";
import { databaseConfigured, getDb } from "@/lib/db";
import { vehicles, type Vehicle } from "@/lib/db/schema";
import { starterCars } from "@/lib/starter-cars";

export async function getPublicCars(): Promise<Vehicle[]> {
  if (!databaseConfigured()) return starterCars as Vehicle[];
  try {
    const db = getDb();
    return await db.select().from(vehicles).where(eq(vehicles.active, true)).orderBy(desc(vehicles.featured), asc(vehicles.make));
  } catch (error) {
    console.error("Could not load public fleet from PostgreSQL:", error);
    return starterCars as unknown as Vehicle[];
  }
}

export async function getPublicCar(slug: string): Promise<Vehicle | undefined> {
  const cars = await getPublicCars();
  return cars.find((car) => car.slug === slug);
}

export async function getAdminCars(): Promise<Vehicle[]> {
  if (!databaseConfigured()) return starterCars as unknown as Vehicle[];
  try {
    return await getDb().select().from(vehicles).orderBy(desc(vehicles.featured), asc(vehicles.make));
  } catch (error) {
    console.error("Could not load admin fleet from PostgreSQL:", error);
    return starterCars as unknown as Vehicle[];
  }
}

export async function getAdminCar(id: number): Promise<Vehicle | undefined> {
  if (!databaseConfigured()) return starterCars.find((car) => car.id === id) as unknown as Vehicle | undefined;
  try {
    return (await getDb().select().from(vehicles).where(eq(vehicles.id, id)).limit(1))[0];
  } catch {
    return starterCars.find((car) => car.id === id) as unknown as Vehicle | undefined;
  }
}
