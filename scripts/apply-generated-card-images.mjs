import fs from "node:fs/promises";
import postgres from "postgres";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required.");

const manifest = JSON.parse(await fs.readFile("data/generated-card-images.json", "utf8"));
const sql = postgres(databaseUrl, { max: 1, idle_timeout: 10, connect_timeout: 15 });

try {
  for (const image of manifest) {
    const rows = await sql`SELECT id, image_urls FROM vehicles WHERE slug = ${image.slug} LIMIT 1`;
    if (!rows[0]) {
      console.warn(`${image.slug}: vehicle not found`);
      continue;
    }
    const current = Array.isArray(rows[0].image_urls) ? rows[0].image_urls : [];
    const imageUrls = [image.url, ...current.filter((url) => url !== image.url)];
    await sql`
      UPDATE vehicles
      SET image_urls = ${sql.array(imageUrls, "text")}, updated_at = NOW()
      WHERE id = ${rows[0].id}
    `;
    console.log(`${image.slug}: primary card image updated`);
  }
} finally {
  await sql.end({ timeout: 5 });
}
