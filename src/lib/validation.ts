import { z } from "zod";

const nullableShortText = (max: number) =>
  z.union([z.string().trim().max(max), z.null()]).transform((value) => (value === "" ? null : value));

const safeImage = z.string().max(2048).refine(
  (value) => value.startsWith("/cars/") || value.startsWith("https://res.cloudinary.com/"),
  "Images must be a local starter image or a Cloudinary URL.",
);

export const carPayloadSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  make: z.string().trim().min(1).max(60),
  model: z.string().trim().min(1).max(80),
  color: z.string().trim().min(1).max(40),
  pricePerDay: z.union([z.number().int().nonnegative(), z.null()]),
  currency: z.enum(["MAD", "EUR", "USD"]),
  fuelType: nullableShortText(30),
  transmission: nullableShortText(30),
  seats: z.union([z.number().int().min(1).max(20), z.null()]),
  luggage: z.union([z.number().int().min(0).max(20), z.null()]),
  description: nullableShortText(2000),
  features: z.array(z.string().trim().min(1).max(80)).max(20),
  imageUrls: z.array(safeImage).max(20),
  featured: z.boolean(),
  active: z.boolean(),
});

export const inquiryPayloadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  phone: z.string().trim().min(5).max(40),
  carSlug: z.union([z.string().trim().max(100), z.literal("")]).optional(),
  pickupDate: z.iso.date(),
  returnDate: z.iso.date(),
  pickupLocation: z.string().trim().min(2).max(120),
  returnLocation: z.union([z.string().trim().max(120), z.literal("")]).optional(),
  message: z.string().trim().max(1500).optional(),
  companyWebsite: z.string().max(200).optional(),
}).refine((data) => data.returnDate >= data.pickupDate, {
  message: "Return date must be the same as or later than pick-up date.",
  path: ["returnDate"],
});

export const inquiryStatusSchema = z.enum(["new", "contacted", "confirmed", "closed"]);
