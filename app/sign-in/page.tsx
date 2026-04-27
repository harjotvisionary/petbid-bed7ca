"use client";

// Sign-in is auth UI — never prerender it. force-dynamic + a <Suspense>
// wrapper around the useSearchParams call site (Next 14 requires BOTH:
// force-dynamic alone still trips "useSearchParams() should be wrapped in
// a suspense boundary" at build time on some configs).
export const dynamic = "force-dynamic";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center p-6">
          <div className="w-full max-w-md rounded-xl border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
            <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">Sign in</h1>
          </div>
        </main>
      }
    >
      <SignInForm />
    </Suspense>
  );
}

function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params?.get("next") ?? "/app";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setMessage(null);
    try {
      const res = await authClient.signIn.email({ email, password });
      if (res?.error) throw new Error(res.error.message ?? "sign-in failed");
      router.push(next);
    } catch (err) {
      setStatus("error");
      setMessage((err as Error).message ?? "sign-in failed");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">Sign in</h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Welcome back. Sign in with your email and password.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
              data-testid="sign-in-email"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Password</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
              data-testid="sign-in-password"
            />
          </label>

          <button
            type="submit"
            disabled={status === "sending" || !email || !password}
            data-testid="sign-in-submit"
            className="w-full rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
          >
            {status === "sending" ? "Signing in…" : "Sign in"}
          </button>

          {message ? (
            <p className="text-sm text-red-600 dark:text-red-400" role="status">
              {message}
            </p>
          ) : null}
        </form>

        <p className="mt-4 text-xs text-neutral-500 dark:text-neutral-400">
          New here?{" "}
          <Link
            href={`/sign-up?next=${encodeURIComponent(next)}`}
            className="text-neutral-900 underline-offset-2 hover:underline dark:text-neutral-100"
          >
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
