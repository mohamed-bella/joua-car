import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const root = process.cwd();
const sourceDir = path.join(root, "data", "generated-card-sources");
const outputDir = path.join(root, "public", "cars", "generated");
const manifestPath = path.join(root, "data", "generated-card-images.json");

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
  throw new Error("CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET are required.");
}

const cards = [
  { slug: "dacia-sandero-black", source: "Black Dacia Sandero on White.png" },
  { slug: "dacia-logan-white", source: "White Dacia Logan studio shot.png" },
  { slug: "opel-corsa-black", source: "Black Opel Corsa studio product shot.png" },
  { slug: "opel-corsa-white", source: "White Opel Corsa Studio View.png" },
  { slug: "renault-clio-blue", source: "Metallic blue Renault Clio.png" },
  { slug: "renault-clio-grey", source: "Metallic Grey Renault Clio Studio Profile.png" },
];

function sign(params) {
  const payload = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  return crypto.createHash("sha1").update(`${payload}${apiSecret}`).digest("hex");
}

async function optimize(card) {
  const sourcePath = path.join(sourceDir, card.source);
  const outputPath = path.join(outputDir, `${card.slug}.webp`);
  await sharp(sourcePath)
    .resize({ width: 1400, withoutEnlargement: true, fit: "inside" })
    .webp({ quality: 82, effort: 5 })
    .toFile(outputPath);
  return outputPath;
}

async function upload(card, outputPath) {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "joua-cars/generated-cards";
  const publicId = card.slug;
  const params = { folder, public_id: publicId, timestamp };
  const body = new FormData();
  body.append("file", new Blob([await fs.readFile(outputPath)], { type: "image/webp" }), `${publicId}.webp`);
  body.append("api_key", apiKey);
  body.append("timestamp", String(timestamp));
  body.append("folder", folder);
  body.append("public_id", publicId);
  body.append("signature", sign(params));

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body,
  });
  const result = await response.json();
  if (!response.ok || !result.secure_url) {
    throw new Error(`${card.slug}: Cloudinary upload failed (${response.status}) ${JSON.stringify(result)}`);
  }
  return {
    slug: card.slug,
    localPath: path.relative(root, outputPath).replaceAll(path.sep, "/"),
    bytes: (await fs.stat(outputPath)).size,
    publicId: result.public_id,
    url: result.secure_url,
    width: result.width,
    height: result.height,
  };
}

await fs.mkdir(outputDir, { recursive: true });
const optimized = [];
for (const card of cards) {
  const outputPath = await optimize(card);
  const uploaded = await upload(card, outputPath);
  optimized.push(uploaded);
  console.log(`${card.slug}: ${uploaded.bytes} bytes -> ${uploaded.url}`);
}

await fs.writeFile(manifestPath, `${JSON.stringify(optimized, null, 2)}\n`, "utf8");
console.log(`Manifest written to ${path.relative(root, manifestPath).replaceAll(path.sep, "/")}`);
