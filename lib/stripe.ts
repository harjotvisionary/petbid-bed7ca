// @ts-nocheck
import Stripe from "stripe";

let stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (stripe) return stripe;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is required");
  // apiVersion pinned to Stripe SDK ^17.3.0's latest. Last bumped 2026-04-25 -
  // when stripe minor bumps a new dated version, this string starts failing
  // typecheck (the SDK type narrows to a literal). To rebump: install latest
  // stripe, copy `Stripe.LatestApiVersion` into the literal below, update the
  // date stamp.
  stripe = new Stripe(key, { apiVersion: "2026-04-22.dahlia" as Stripe.LatestApiVersion });
  return stripe;
}
