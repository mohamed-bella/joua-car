import { config } from "dotenv";

config({ path: ".env.local" });
config();

import { closeDb, getDb } from "../src/lib/db";
import { vehicles } from "../src/lib/db/schema";
import { starterCars } from "../src/lib/starter-cars";

function requireDatabaseUrl() {
  if (!process.env.DATABASE_URL?.trim()) {
    throw new Error("Missing DATABASE_URL in .env.local.");
  }
}

export async function seedStarterCars() {
  requireDatabaseUrl();
  const db = getDb();

  for (const { id: _id, ...car } of starterCars) {
    await db
      .insert(vehicles)
      .values(car)
      .onConflictDoUpdate({
        target: vehicles.slug,
        set: {
          make: car.make,
          model: car.model,
          color: car.color,
          pricePerDay: car.pricePerDay,
          currency: car.currency,
          fuelType: car.fuelType,
          transmission: car.transmission,
          seats: car.seats,
          luggage: car.luggage,
          description: car.description,
          features: car.features,
          imageUrls: car.imageUrls,
          featured: car.featured,
          active: car.active,
          updatedAt: new Date(),
        },
      });
  }

  console.log(`Upserted ${starterCars.length} starter vehicles into PostgreSQL.`);
}

if (process.argv[1]?.endsWith("seed-starter-cars.ts")) {
  seedStarterCars()
    .catch((error) => {
      console.error(error instanceof Error ? error.message : "Could not seed starter vehicles.");
      process.exitCode = 1;
    })
    .finally(async () => {
      await closeDb();
    });
}
