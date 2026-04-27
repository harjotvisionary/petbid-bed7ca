import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, PawPrint } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30">
      <section className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-16">
        <div className="max-w-3xl space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-muted-foreground">
            <Sparkles className="size-4 text-primary" />
            Pets, adoption, and bidding in one trusted marketplace.
          </div>
          <div className="space-y-5">
            <h1 className="text-5xl font-semibold tracking-tight md:text-7xl">
              Find pets a safer home.
              <span className="block text-primary">Buy, bid, adopt, or foster.</span>
            </h1>
            <p className="max-w-2xl text-lg text-muted-foreground">
              PetLoop is an OLX-like platform for pets: verified listings, adoption-first discovery, auction-style bidding, and real conversations with shelters and owners.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <Link href="/app">
                Open app <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/auth/sign-in">Sign in</Link>
            </Button>
            <Button size="lg" variant="ghost" asChild>
              <Link href="/auth/sign-up">Create account</Link>
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["Adoption first", "Prioritize rescue, foster, and verified homes."],
              ["Bid when needed", "Auction-style listings for rare or high-demand pets."],
              ["Trust signals", "Verification, vaccination info, and safe chat."],
            ].map(([title, text]) => (
              <Card key={title}>
                <CardContent className="p-5">
                  <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                    <ShieldCheck className="size-4 text-primary" />
                    {title}
                  </div>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
