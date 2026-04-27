"use client";

export const dynamic = "force-dynamic";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20 px-6 py-16">
          <div className="mx-auto flex min-h-[calc(100vh-8rem)] w-full max-w-md items-center">
            <div className="w-full rounded-2xl border border-border bg-card p-8 shadow-sm">
              <h1 className="text-2xl font-semibold tracking-tight">Create account</h1>
            </div>
          </div>
        </main>
      }
    >
      <SignUpForm />
    </Suspense>
  );
}

function SignUpForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params?.get("next") ?? "/app";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState<"buyer" | "seller" | "shelter">("buyer");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setMessage(null);

    try {
      const res = await authClient.signUp.email({
        email,
        password,
        name,
        image: undefined,
      });

      if (res?.error) throw new Error(res.error.message ?? "Unable to create account.");

      const session = await authClient.getSession();
      if (!session?.data?.session) {
        router.push(`/auth/sign-in?next=${encodeURIComponent(next)}`);
        return;
      }

      router.push(next);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Unable to create account.");
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20 px-6 py-16">
      <div className="mx-auto flex min-h-[calc(100vh-8rem)] w-full max-w-md items-center">
        <div className="w-full rounded-2xl border border-border bg-card p-8 shadow-sm">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">Create account</h1>
            <p className="text-sm text-muted-foreground">
              Join PetLoop to browse pets, place bids, and send adoption requests.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block space-y-2">
              <span className="text-sm font-medium">Full name</span>
              <input
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                data-testid="sign-up-name"
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium">Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                data-testid="sign-up-email"
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium">Password</span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                data-testid="sign-up-password"
              />
            </label>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">I want to use PetLoop as</legend>
              <div className="grid grid-cols-1 gap-2">
                {[
                  ["buyer", "Adopter / buyer"],
                  ["seller", "Pet owner / breeder"],
                  ["shelter", "Shelter / rescue"],
                ].map(([value, label]) => (
                  <label
                    key={value}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm transition-colors ${
                      accountType === value
                        ? "border-primary bg-primary/5"
                        : "border-input bg-background hover:bg-muted/40"
                    }`}
                  >
                    <span>{label}</span>
                    <input
                      type="radio"
                      name="accountType"
                      value={value}
                      checked={accountType === value}
                      onChange={() => setAccountType(value as typeof accountType)}
                      className="h-4 w-4 accent-primary"
                    />
                  </label>
                ))}
              </div>
            </fieldset>

            {message ? (
              <div
                role="alert"
                className="rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                {message}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={status === "sending" || !name || !email || !password}
              data-testid="sign-up-submit"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {status === "sending" ? "Creating account..." : "Create account"}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm">
            <Link href="/auth/sign-in" className="font-medium text-primary hover:underline">
              Already have an account?
            </Link>
            <Link href="/" className="text-muted-foreground hover:text-foreground hover:underline">
              Back to landing
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}