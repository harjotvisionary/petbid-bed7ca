import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp" }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp" }),
  scope: text("scope"),
  idToken: text("id_token"),
  password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),
});

export const petListing = sqliteTable(
  "pet_listing",
  {
    id: text("id").primaryKey(),
    ownerId: text("owner_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    species: text("species").notNull(),
    breed: text("breed").notNull(),
    ageMonths: integer("age_months").notNull(),
    gender: text("gender").notNull(),
    priceCents: integer("price_cents").notNull(),
    isAdoptionOnly: integer("is_adoption_only", { mode: "boolean" }).notNull().default(false),
    negotiable: integer("negotiable", { mode: "boolean" }).notNull().default(true),
    status: text("status").notNull().default("active"),
    description: text("description").notNull(),
    location: text("location").notNull(),
    primaryImageUrl: text("primary_image_url").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (t) => ({
    ownerIdx: index("pet_listing_owner_idx").on(t.ownerId),
    statusIdx: index("pet_listing_status_idx").on(t.status),
    speciesIdx: index("pet_listing_species_idx").on(t.species),
  }),
);

export const petBid = sqliteTable(
  "pet_bid",
  {
    id: text("id").primaryKey(),
    listingId: text("listing_id").notNull().references(() => petListing.id, { onDelete: "cascade" }),
    bidderId: text("bidder_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    amountCents: integer("amount_cents").notNull(),
    message: text("message"),
    status: text("status").notNull().default("pending"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (t) => ({
    listingIdx: index("pet_bid_listing_idx").on(t.listingId),
    bidderIdx: index("pet_bid_bidder_idx").on(t.bidderId),
    statusIdx: index("pet_bid_status_idx").on(t.status),
  }),
);

export const petMessage = sqliteTable(
  "pet_message",
  {
    id: text("id").primaryKey(),
    listingId: text("listing_id").notNull().references(() => petListing.id, { onDelete: "cascade" }),
    senderId: text("sender_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (t) => ({
    listingIdx: index("pet_message_listing_idx").on(t.listingId),
  }),
);

export const petFavorite = sqliteTable(
  "pet_favorite",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    listingId: text("listing_id").notNull().references(() => petListing.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (t) => ({
    userListingUnique: index("pet_favorite_user_listing_idx").on(t.userId, t.listingId),
  }),
);
