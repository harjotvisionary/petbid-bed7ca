import { db } from "@/lib/db";
import { account, petBid, petFavorite, petListing, petMessage, session, user, verification } from "@/lib/db/schema";

const now = new Date();
const daysAgo = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

async function main() {
  await db.insert(user).values([
    {
      id: "user_luna",
      name: "Luna Patel",
      email: "luna@example.com",
      emailVerified: true,
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=256&h=256&fit=crop",
      createdAt: daysAgo(30),
      updatedAt: now,
    },
    {
      id: "user_omar",
      name: "Omar Khan",
      email: "omar@example.com",
      emailVerified: true,
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=256&h=256&fit=crop",
      createdAt: daysAgo(28),
      updatedAt: now,
    },
    {
      id: "user_nina",
      name: "Nina Rossi",
      email: "nina@example.com",
      emailVerified: true,
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=256&h=256&fit=crop",
      createdAt: daysAgo(22),
      updatedAt: now,
    },
  ]);

  await db.insert(petListing).values([
    {
      id: "listing_mochi",
      ownerId: "user_luna",
      title: "Mochi - gentle Shiba Inu looking for a home",
      species: "Dog",
      breed: "Shiba Inu",
      ageMonths: 18,
      gender: "Female",
      priceCents: 45000,
      isAdoptionOnly: false,
      negotiable: true,
      status: "active",
      description: "Mochi is house-trained, leash-trained, and loves evening walks. Great with kids.",
      location: "Brooklyn, NY",
      primaryImageUrl: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=1200&h=900&fit=crop",
      createdAt: daysAgo(6),
      updatedAt: now,
    },
    {
      id: "listing_poppy",
      ownerId: "user_omar",
      title: "Poppy - affectionate rescue cat, adoption only",
      species: "Cat",
      breed: "Domestic Shorthair",
      ageMonths: 32,
      gender: "Female",
      priceCents: 0,
      isAdoptionOnly: true,
      negotiable: false,
      status: "active",
      description: "Calm, litter-trained, and happiest curled up beside you. Comes with vet records.",
      location: "Austin, TX",
      primaryImageUrl: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=1200&h=900&fit=crop",
      createdAt: daysAgo(4),
      updatedAt: now,
    },
    {
      id: "listing_biscuit",
      ownerId: "user_nina",
      title: "Biscuit - playful golden retriever puppy",
      species: "Dog",
      breed: "Golden Retriever",
      ageMonths: 6,
      gender: "Male",
      priceCents: 89000,
      isAdoptionOnly: false,
      negotiable: true,
      status: "active",
      description: "A bundle of energy. Vaccinated and ready for an active family.",
      location: "Denver, CO",
      primaryImageUrl: "https://images.unsplash.com/photo-1601758174639-67de6c6f2b27?w=1200&h=900&fit=crop",
      createdAt: daysAgo(2),
      updatedAt: now,
    },
  ]);

  await db.insert(petBid).values([
    {
      id: "bid_1",
      listingId: "listing_mochi",
      bidderId: "user_omar",
      amountCents: 47000,
      message: "Can pick up this weekend and provide updates.",
      status: "pending",
      createdAt: daysAgo(1),
      updatedAt: now,
    },
    {
      id: "bid_2",
      listingId: "listing_biscuit",
      bidderId: "user_luna",
      amountCents: 92000,
      message: "We have a fenced yard and another dog for company.",
      status: "accepted",
      createdAt: daysAgo(1),
      updatedAt: now,
    },
  ]);

  await db.insert(petMessage).values([
    {
      id: "msg_1",
      listingId: "listing_mochi",
      senderId: "user_omar",
      body: "Is Mochi good with cats?",
      createdAt: daysAgo(1),
      updatedAt: now,
    },
    {
      id: "msg_2",
      listingId: "listing_mochi",
      senderId: "user_luna",
      body: "Yes, she has lived with two cats before.",
      createdAt: daysAgo(1),
      updatedAt: now,
    },
  ]);

  await db.insert(petFavorite).values([
    { id: "fav_1", userId: "user_luna", listingId: "listing_poppy", createdAt: daysAgo(1) },
    { id: "fav_2", userId: "user_omar", listingId: "listing_biscuit", createdAt: daysAgo(1) },
  ]);

  await db.insert(session).values([
    {
      id: "session_demo",
      userId: "user_luna",
      token: "demo-session-token",
      expiresAt: daysAgo(-7),
      ipAddress: null,
      userAgent: null,
      createdAt: daysAgo(2),
      updatedAt: now,
    },
  ]);

  await db.insert(account).values([
    {
      id: "acct_demo",
      userId: "user_luna",
      accountId: "google_luna",
      providerId: "google",
      accessToken: null,
      refreshToken: null,
      accessTokenExpiresAt: null,
      refreshTokenExpiresAt: null,
      scope: "email profile",
      idToken: null,
      password: null,
      createdAt: daysAgo(30),
      updatedAt: now,
    },
  ]);

  await db.insert(verification).values([
    {
      id: "verify_demo",
      identifier: "luna@example.com",
      value: "123456",
      expiresAt: now,
      createdAt: now,
      updatedAt: now,
    },
  ]);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
