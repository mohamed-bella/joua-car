import { config } from "dotenv";
config({ path: ".env.local" });
config();

import path from "node:path";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { v2 as cloudinary } from "cloudinary";
import { eq } from "drizzle-orm";
import { closeDb, getDb } from "../src/lib/db";
import { vehicles } from "../src/lib/db/schema";
import { starterCars } from "../src/lib/starter-cars";

function requiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing ${name} in .env.local.`);
  return value;
}

function localImagePath(publicRoot: string, imageUrl: string) {
  if (!imageUrl.startsWith("/cars/")) {
    throw new Error(`Starter image must be a local /cars path: ${imageUrl}`);
  }

  const relativePath = decodeURIComponent(imageUrl.slice(1)).replaceAll("/", path.sep);
  const filePath = path.resolve(publicRoot, relativePath);
  const relativeToRoot = path.relative(publicRoot, filePath);

  if (
    relativeToRoot.startsWith("..") ||
    path.isAbsolute(relativeToRoot) ||
    !existsSync(filePath)
  ) {
    throw new Error(`Could not find starter image: ${filePath}`);
  }

  return filePath;
}

export async function uploadStarterImages() {
  requiredEnv("DATABASE_URL");
  const cloudName = requiredEnv("CLOUDINARY_CLOUD_NAME");
  const apiKey = requiredEnv("CLOUDINARY_API_KEY");
  const apiSecret = requiredEnv("CLOUDINARY_API_SECRET");

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  const publicRoot = path.resolve(process.cwd(), "public");
  const db = getDb();
  const manifest: Record<string, string[]> = {};

  let total = 0;
  for (const starterCar of starterCars) {
    const [car] = await db.select({ id: vehicles.id }).from(vehicles).where(eq(vehicles.slug, starterCar.slug));
    if (!car) {
      throw new Error(`No database row found for ${starterCar.slug}. Run npm run db:seed first.`);
    }

    const nextImages: string[] = [];
    for (const imageUrl of starterCar.imageUrls) {
      const filePath = localImagePath(publicRoot, imageUrl);
      const uploaded = await cloudinary.uploader.upload(filePath, {
        folder: `joua-cars/${starterCar.slug}`,
        public_id: path.parse(filePath).name,
        overwrite: true,
        invalidate: true,
        resource_type: "image",
      });
      nextImages.push(uploaded.secure_url.replace("/image/upload/", "/image/upload/f_auto,q_auto/"));
      total += 1;
    }

    manifest[starterCar.slug] = nextImages;
    await db.update(vehicles).set({ imageUrls: nextImages, updatedAt: new Date() }).where(eq(vehicles.id, car.id));
    console.log(`${starterCar.make} ${starterCar.model} (${starterCar.color}): ${nextImages.length} Cloudinary URLs saved`);
  }

  const manifestPath = path.resolve(process.cwd(), "data", "cloudinary-vehicle-images.json");
  await mkdir(path.dirname(manifestPath), { recursive: true });
  await writeFile(
    manifestPath,
    `${JSON.stringify({ generatedAt: new Date().toISOString(), vehicles: manifest }, null, 2)}\n`,
    "utf8",
  );

  console.log(`Uploaded ${total} starter photos to Cloudinary.`);
  console.log(`URL manifest written to ${manifestPath}`);
}

if (process.argv[1]?.endsWith("upload-starter-images.ts")) {
  uploadStarterImages()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Could not upload the starter photos.");
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
}
