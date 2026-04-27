import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "crypto";
import { and, desc, eq } from "drizzle-orm";

import { db, schema } from "@/lib/db";

const createListingSchema = z.object({
  title: z.string().trim().min(2, "title is required"),
  species: z.string().trim().min(1, "species is required"),
  breed: z.preprocess((value) => (value === "" ? null : value), z.string().trim().nullable().optional()),
  city: z.preprocess((value) => (value === "" ? null : value), z.string().trim().nullable().optional()),
  ageMonths: z.preprocess((value) => {
    if (value === "" || value === null || value === undefined) return null;
    const n = typeof value === "string" ? Number(value) : value;
    return Number.isFinite(n) ? n : value;
  }, z.number().int().nonnegative().nullable().optional()),
  askingType: z.enum(["adopt", "bid", "sell"]),
  price: z.preprocess((value) => {
    if (value === "" || value === null || value === undefined) return null;
    const n = typeof value === "string" ? Number(value) : value;
    return Number.isFinite(n) ? n : value;
  }, z.number().int().nonnegative().nullable().optional()),
  description: z.preprocess((value) => (value === "" ? null : value), z.string().trim().nullable().optional()),
});

function normalizeNullableText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeNullableNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") ?? "feed";

  const items = await db
    .select({
      id: schema.petListing.id,
      title: schema.petListing.title,
      species: schema.petListing.species,
      breed: schema.petListing.breed,
      ageMonths: schema.petListing.ageMonths,
      location: schema.petListing.location,
      price: schema.petListing.priceCents,
      askingType: schema.petListing.isAdoptionOnly,
      primaryImageUrl: schema.petListing.primaryImageUrl,
      verified: schema.user.emailVerified,
      status: schema.petListing.status,
    })
    .from(schema.petListing)
    .leftJoin(schema.user, eq(schema.user.id, schema.petListing.ownerId))
    .where(eq(schema.petListing.status, "active"))
    .orderBy(desc(schema.petListing.createdAt));

  return NextResponse.json(
    items
      .filter((item) => scope !== "feed" || item.status === "active")
      .map((item) => ({
        id: item.id,
        title: item.title,
        species: item.species,
        breed: item.breed,
        ageMonths: item.ageMonths,
        location: item.location,
        price: item.price,
        askingType: item.askingType ? "adopt" : item.price > 0 ? "sell" : "bid",
        photos: [item.primaryImageUrl],
        verified: Boolean(item.verified),
      })),
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createListingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.issues.map((i) => i.message) }, { status: 400 });
  }

  const data = parsed.data;
  const now = new Date();
  const ownerId = "demo-user";
  const price = data.price ?? 0;
  const listingId = randomUUID();

  await db.insert(schema.petListing).values({
    id: listingId,
    ownerId,
    title: data.title,
    species: data.species,
    breed: normalizeNullableText(data.breed) ?? "Mixed",
    ageMonths: normalizeNullableNumber(data.ageMonths) ?? 0,
    gender: "unknown",
    priceCents: price,
    isAdoptionOnly: data.askingType === "adopt",
    negotiable: data.askingType !== "adopt",
    status: "active",
    description: normalizeNullableText(data.description) ?? "No description provided.",
    location: normalizeNullableText(data.city) ?? "Unknown",
    primaryImageUrl: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1200&q=80",
    createdAt: now,
    updatedAt: now,
  });

  return NextResponse.json({ id: listingId }, { status: 201 });
}
